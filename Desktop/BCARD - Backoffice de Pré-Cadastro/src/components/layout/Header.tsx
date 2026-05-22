const LOGO_SRC = '/favicon.png';

export function Header() {
  return (
    <header className="header">
      <div className="header__brand">
        <div className="header__logo">
          <img
            src={LOGO_SRC}
            alt="BCARD"
            className="header__logo-img"
            width={44}
            height={44}
            decoding="async"
            fetchPriority="high"
          />
        </div>
        <div>
          <h1 className="header__title">BCARD</h1>
          <p className="header__subtitle">Backoffice de Pré-Cadastro</p>
        </div>
      </div>
    </header>
  );
}
