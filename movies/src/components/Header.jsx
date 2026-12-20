import { useState } from "react";
import { MenuIcon } from "./Icons";
import { BrandLogo } from "./ui/BrandLogo";

export function Header({
  currentUser,
  onOpenAuth,
  onOpenAccount,
  onOpenReservations,
  onOpenGroup,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleReservationsClick = (event) => {
    event.preventDefault();
    setMenuOpen(false);
    onOpenReservations();
  };

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <BrandLogo ariaLabel="CineMax — início" />

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <MenuIcon />
        </button>

        <nav
          className={`main-nav${menuOpen ? " open" : ""}`}
          aria-label="Navegação principal"
        >
          <a
            className="active"
            href="#inicio"
            onClick={() => setMenuOpen(false)}
          >
            Início
          </a>
          <a href="#filmes" onClick={() => setMenuOpen(false)}>
            Filmes
          </a>
          <a href="#reservas" onClick={handleReservationsClick}>
            Minhas Reservas
          </a>
          <a
            href="#grupo"
            onClick={(event) => {
              event.preventDefault();
              setMenuOpen(false);
              onOpenGroup();
            }}
          >
            Pagar parte do grupo
          </a>
        </nav>

        <div className="header-actions">
          <button
            className="button button-outline"
            type="button"
            onClick={() => (currentUser ? onOpenAccount() : onOpenAuth("entrar"))}
          >
            {currentUser ? "Minha conta" : "Entrar"}
          </button>
          <button
            className="button button-gold"
            type="button"
            onClick={() => onOpenAuth("cadastrar")}
          >
            Cadastrar
          </button>
        </div>
      </div>
    </header>
  );
}
