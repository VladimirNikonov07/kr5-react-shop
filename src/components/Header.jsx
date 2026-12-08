import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Главная' },
  { to: '/catalog', label: 'Каталог' },
  { to: '/favorites', label: 'Избранное' },
  { to: '/order', label: 'Заявка' },
];

export function Header({ quantity, favoriteCount }) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <NavLink className="brand" to="/" end aria-label="PULSE SPORT LAB — главная">
          <span className="brand__mark" aria-hidden="true">P</span>
          <span className="brand__word">PULSE <small>SPORT LAB</small></span>
        </NavLink>
        <nav className="site-nav" aria-label="Основная навигация">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === '/'}>
              {label}
              {to === '/favorites' && favoriteCount > 0 && (
                <span className="nav-count" aria-label={`Товаров: ${favoriteCount}`}>{favoriteCount}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <NavLink className="button header-cart" to="/cart">
          Корзина <span className="header-cart__count" aria-live="polite">{quantity}</span>
        </NavLink>
      </div>
    </header>
  );
}
