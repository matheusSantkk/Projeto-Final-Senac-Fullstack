import unittest

from app import create_app


class DiferenciaisTests(unittest.TestCase):
    """QR Code/check-in, compra em grupo, fidelidade e avaliações verificadas."""

    def setUp(self):
        self.app = create_app({"TESTING": True, "CORS_ORIGINS": ["http://localhost:5173"]})
        self.client = self.app.test_client()
        self.store = self.app.config["STORE"]

    def tearDown(self):
        self.store.close()

    def register(self, email, name="Ana Silva"):
        response = self.client.post(
            "/api/auth/register",
            json={"name": name, "email": email, "password": "senha123"},
        )
        self.assertEqual(response.status_code, 201, response.get_json())
        return {"Authorization": f"Bearer {response.get_json()['access_token']}"}

    def session_id(self, movie_id="duna-parte-dois"):
        return self.client.get(f"/api/sessions?movie_id={movie_id}").get_json()[0]["id"]

    def order(self, headers, seats, **extra):
        payload = {
            "session_id": extra.pop("session_id", None) or self.session_id(),
            "tickets": {"full": len(seats), "half": 0},
            "seats": seats,
            "snacks": {},
            "payment_method": "pix",
        }
        payload.update(extra)
        return self.client.post("/api/orders", json=payload, headers=headers)

    def loyalty(self, headers):
        return self.client.get("/api/me/fidelidade", headers=headers).get_json()

    # QR Code e check-in -----------------------------------------------------

    def test_order_has_qr_payload_and_ticket_can_be_used_once(self):
        headers = self.register("ana@example.com")
        order = self.order(headers, ["A1"]).get_json()
        reference = order["order"]["reference"]
        self.assertEqual(order["ticket_qr"], f"CINEMAX:{reference}")

        first = self.client.post(
            "/api/ingressos/validar", json={"code": order["ticket_qr"]}, headers=headers
        )
        self.assertEqual(first.status_code, 200, first.get_json())
        self.assertEqual(first.get_json()["ticket"]["seats"], ["A1"])

        second = self.client.post(
            "/api/ingressos/validar", json={"code": reference}, headers=headers
        )
        self.assertEqual(second.status_code, 409)
        self.assertEqual(second.get_json()["error"]["code"], "ticket_already_used")

        self.assertEqual(
            self.client.post(
                "/api/ingressos/validar", json={"code": "qualquer"}, headers=headers
            ).status_code,
            400,
        )
        self.assertEqual(
            self.client.post(
                "/api/ingressos/validar", json={"code": "CM-00000000"}, headers=headers
            ).status_code,
            404,
        )

    # Fidelidade -------------------------------------------------------------

    def test_points_are_earned_and_redeemed_as_discount(self):
        headers = self.register("ana@example.com")
        self.assertEqual(self.loyalty(headers)["balance"], 0)
        self.assertEqual(self.loyalty(headers)["level"]["id"], "bronze")

        # 3 inteiras = R$ 96,00 → 96 pontos.
        order = self.order(headers, ["A1", "A2", "A4"]).get_json()
        self.assertEqual(order["loyalty"]["points_earned"], 96)
        self.assertEqual(self.loyalty(headers)["balance"], 96)

        too_many = self.order(headers, ["B1"], points_to_use=500)
        self.assertEqual(too_many.status_code, 400)
        self.assertEqual(too_many.get_json()["error"]["code"], "insufficient_points")

        # 96 pontos × R$ 0,05 = R$ 4,80 de desconto em R$ 32,00.
        discounted = self.order(headers, ["B1"], points_to_use=96).get_json()
        self.assertEqual(discounted["totals"]["discount_cents"], 480)
        self.assertEqual(discounted["totals"]["amount_due_cents"], 2720)
        self.assertEqual(discounted["payment"]["amount_cents"], 2720)
        self.assertEqual(discounted["loyalty"]["points_used"], 96)
        summary = self.loyalty(headers)
        self.assertEqual(summary["balance"], 27)
        self.assertEqual(summary["points_earned"], 96 + 27)
        self.assertEqual(summary["history"][0]["kind"], "earn")

    def test_points_cannot_exceed_order_value_and_level_bonus_applies(self):
        headers = self.register("ana@example.com")
        user_id = self.store.user_for_email("ana@example.com")["id"]
        self.store.add_points(user_id, 900, "earn", "Bônus de teste")
        summary = self.loyalty(headers)
        self.assertEqual(summary["level"]["id"], "ouro")
        self.assertIsNone(summary["next_level"])

        order = self.order(headers, ["C1"], points_to_use=900).get_json()
        # R$ 32,00 = 640 pontos no máximo; o pedido sai de graça.
        self.assertEqual(order["loyalty"]["points_used"], 640)
        self.assertEqual(order["totals"]["amount_due_cents"], 0)
        self.assertEqual(self.loyalty(headers)["balance"], 260)

        paid = self.order(headers, ["C3"]).get_json()
        # Nível Ouro: 32 pontos + 25% de bônus.
        self.assertEqual(paid["loyalty"]["points_earned"], 40)

    # Compra em grupo --------------------------------------------------------

    def test_group_purchase_is_confirmed_when_every_share_is_paid(self):
        organizer = self.register("ana@example.com")
        friend = self.register("bia@example.com", "Bia Souza")
        other = self.register("caio@example.com", "Caio Lima")

        response = self.order(
            organizer,
            ["D1", "D2", "D3"],
            snacks={"agua": 1},
            split_participants=3,
        )
        self.assertEqual(response.status_code, 201, response.get_json())
        order = response.get_json()
        group = order["group"]
        self.assertEqual(order["order"]["status"], "awaiting_group")
        # R$ 106,00 em 3 partes: 35,34 + 35,33 + 35,33.
        self.assertEqual(
            [share["amount_cents"] for share in group["shares"]], [3534, 3533, 3533]
        )
        self.assertEqual(order["payment"]["amount_cents"], 3534)

        blocked = self.client.post(
            "/api/ingressos/validar", json={"code": order["ticket_qr"]}, headers=organizer
        )
        self.assertEqual(blocked.get_json()["error"]["code"], "payment_pending")

        view = self.client.get(f"/api/grupos/{group['code']}", headers=friend).get_json()
        self.assertTrue(view["can_pay"])
        self.assertEqual(view["next_share_cents"], 3533)
        self.assertEqual(view["seats"], ["D1", "D2", "D3"])

        organizer_pays = self.client.post(
            f"/api/grupos/{group['code']}/pagar", json={}, headers=organizer
        )
        self.assertEqual(organizer_pays.get_json()["error"]["code"], "already_paid")

        paid = self.client.post(
            f"/api/grupos/{group['code']}/pagar",
            json={"payment_method": "card"},
            headers=friend,
        ).get_json()
        self.assertEqual(paid["paid_count"], 2)
        self.assertEqual(paid["points_earned"], 35)
        self.assertEqual(
            self.client.post(
                f"/api/grupos/{group['code']}/pagar", json={}, headers=friend
            ).status_code,
            409,
        )

        final = self.client.post(
            f"/api/grupos/{group['code']}/pagar", json={}, headers=other
        ).get_json()
        self.assertEqual(final["status"], "complete")
        self.assertEqual(final["order"]["status"], "confirmed")

        friend_orders = self.client.get("/api/me/orders", headers=friend).get_json()
        self.assertEqual(friend_orders[0]["order"]["reference"], order["order"]["reference"])
        self.assertEqual(
            self.client.post(
                "/api/ingressos/validar", json={"code": order["ticket_qr"]}, headers=other
            ).status_code,
            200,
        )

    def test_group_split_validation_and_refused_share(self):
        organizer = self.register("ana@example.com")
        friend = self.register("bia@example.com", "Bia Souza")
        too_many = self.order(organizer, ["E1", "E2"], split_participants=3)
        self.assertEqual(too_many.get_json()["error"]["code"], "invalid_split")

        group = self.order(organizer, ["E1", "E2"], split_participants=2).get_json()["group"]
        refused = self.client.post(
            f"/api/grupos/{group['code']}/pagar",
            json={"payment_simulation": "refused"},
            headers=friend,
        )
        self.assertEqual(refused.status_code, 402)
        view = self.client.get(f"/api/grupos/{group['code']}", headers=friend).get_json()
        self.assertEqual(view["paid_count"], 1)
        self.assertEqual(
            self.client.get("/api/grupos/GR-000000", headers=friend).status_code, 404
        )
        self.assertEqual(
            self.client.get("/api/grupos/invalido", headers=friend).status_code, 400
        )

    def test_expired_group_releases_seats_and_reverses_points(self):
        organizer = self.register("ana@example.com")
        friend = self.register("bia@example.com", "Bia Souza")
        user_id = self.store.user_for_email("ana@example.com")["id"]
        self.store.add_points(user_id, 100, "earn", "Bônus de teste")
        session_id = self.session_id()

        order = self.order(
            organizer,
            ["F1", "F2"],
            session_id=session_id,
            split_participants=2,
            points_to_use=100,
        ).get_json()
        self.assertEqual(self.loyalty(organizer)["balance"], 29)
        seats = self.client.get(f"/api/sessions/{session_id}/seats").get_json()["seats"]
        self.assertEqual(
            {seat["label"]: seat["status"] for seat in seats}["F1"], "occupied"
        )

        self.store.connection.execute(
            "UPDATE order_groups SET deadline = '2000-01-01T00:00:00+00:00'"
        )
        seats = self.client.get(f"/api/sessions/{session_id}/seats").get_json()["seats"]
        self.assertEqual(
            {seat["label"]: seat["status"] for seat in seats}["F1"], "available"
        )
        self.assertEqual(self.loyalty(organizer)["balance"], 100)

        history = self.client.get("/api/me/orders", headers=organizer).get_json()
        self.assertEqual(history[0]["order"]["status"], "expired")
        self.assertEqual(history[0]["group"]["shares"][0]["status"], "refunded")
        late = self.client.post(
            f"/api/grupos/{order['group']['code']}/pagar", json={}, headers=friend
        )
        self.assertEqual(late.get_json()["error"]["code"], "group_expired")

    # Avaliações verificadas -------------------------------------------------

    def test_only_ticket_holders_can_review(self):
        buyer = self.register("ana@example.com")
        visitor = self.register("bia@example.com", "Bia Souza")
        url = "/api/filmes/duna-parte-dois/avaliacoes"

        public = self.client.get(url).get_json()
        self.assertEqual(public["count"], 0)
        self.assertIsNone(public["viewer"])
        self.assertEqual(len(public["demo_reviews"]), 2)

        self.assertFalse(self.client.get(url, headers=visitor).get_json()["viewer"]["can_review"])
        denied = self.client.post(url, json={"rating": 5, "text": "Ótimo"}, headers=visitor)
        self.assertEqual(denied.status_code, 403)

        self.order(buyer, ["G1"])
        self.assertTrue(self.client.get(url, headers=buyer).get_json()["viewer"]["can_review"])
        invalid = self.client.post(url, json={"rating": 6, "text": "Ótimo"}, headers=buyer)
        self.assertEqual(invalid.status_code, 400)

        created = self.client.post(
            url, json={"rating": 4, "text": "  Muito   bom!  "}, headers=buyer
        )
        self.assertEqual(created.status_code, 201, created.get_json())
        result = created.get_json()
        self.assertEqual(result["count"], 1)
        self.assertEqual(result["average"], 4.0)
        self.assertEqual(result["reviews"][0]["author"], "Ana S.")
        self.assertEqual(result["reviews"][0]["text"], "Muito bom!")
        self.assertTrue(result["reviews"][0]["verified"])

        updated = self.client.post(url, json={"rating": 5, "text": "Revi e amei."}, headers=buyer)
        self.assertEqual(updated.get_json()["count"], 1)
        self.assertEqual(updated.get_json()["viewer"]["my_review"]["rating"], 5)

        other_movie = self.client.post(
            "/api/filmes/oppenheimer/avaliacoes",
            json={"rating": 5, "text": "Não vi ainda"},
            headers=buyer,
        )
        self.assertEqual(other_movie.status_code, 403)


if __name__ == "__main__":
    unittest.main()
