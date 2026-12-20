import { BrandLogo } from "./ui/BrandLogo";

export function Footer({
  onOpenReservations,
  onOpenGroup,
  onOpenTicketValidation,
}) {
  const handleReservationsClick = (event) => {
    event.preventDefault();
    onOpenReservations();
  };

  return (
    <footer className="site-footer" id="reservas">
      <div className="shell">
        <div className="footer-main">
          <div className="footer-brand">
            <BrandLogo footer ariaLabel="CineMax — voltar ao início" />
            <p>
              Histórias inesquecíveis merecem uma tela à altura. Encontre seu
              próximo filme e viva o cinema com a CineMax.
            </p>
          </div>
          <div>
            <h2 className="footer-heading">Navegue</h2>
            <div className="footer-links">
              <a href="#inicio">Início</a>
              <a href="#filmes">Filmes em cartaz</a>
              <a href="#reservas" onClick={handleReservationsClick}>
                Minhas reservas
              </a>
              <a
                href="#grupo"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenGroup();
                }}
              >
                Pagar parte do grupo
              </a>
              <a
                href="#portaria"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenTicketValidation();
                }}
              >
                Validar ingresso (portaria)
              </a>
            </div>
          </div>
          <div>
            <h2 className="footer-heading">Fale com a gente</h2>
            <p className="contact-note">
              Informações ilustrativas para este protótipo.
            </p>
            <div className="footer-links">
              <a href="mailto:contato@cinemax.exemplo">
                contato@cinemax.exemplo
              </a>
              <a href="tel:+551140000000">(11) 4000-0000</a>
              <span>São Paulo, SP — Brasil</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 CineMax. Protótipo demonstrativo.</span>
          <span>Feito para quem ama cinema.</span>
        </div>
      </div>
    </footer>
  );
}
