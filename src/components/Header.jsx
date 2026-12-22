import { NavLink } from 'react-router-dom';
import { Icon } from './Icon.jsx';

export function Header({ quantity, favoriteCount }) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <NavLink className="brand" to="/" end aria-label="PULSE SPORT LAB — главная">
          <svg width="48" height="34" viewBox="0 0 52 36" aria-hidden="true">
            <path d="M1 21h10l6-12 5 19L32 4l5 17 4-6h10" stroke="currentColor"
              strokeWidth="4.3" strokeLinejoin="miter" fill="none" />
          </svg>
          <span className="brand__word">PULSE <small>SPORT LAB</small></span>
        </NavLink>
        <nav className="site-nav" aria-label="Основная навигация">
          <NavLink to="/" end>Главная</NavLink>
          <NavLink to="/catalog">Каталог</NavLink>
          <NavLink to="/order">Заявка</NavLink>
        </nav>
        <div className="header-actions">
          <NavLink className="header-favorites" to="/favorites"
            aria-label={`Избранное, товаров: ${favoriteCount}`}>
            <Icon name="heart" filled={favoriteCount > 0} />
            <span className="header-favorites__label">Избранное</span>
            {favoriteCount > 0 && <span className="nav-count">{favoriteCount}</span>}
          </NavLink>
          <NavLink className="button header-cart" to="/cart">
            <Icon name="bag" /> Корзина <span className="header-cart__count" aria-live="polite">{quantity}</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
