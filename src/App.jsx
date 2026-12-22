import { useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { getProducts } from './api/productsApi.js';
import { Header } from './components/Header.jsx';
import { useApiResource } from './hooks/useApiResource.js';
import { CartPage } from './pages/CartPage.jsx';
import { CatalogPage } from './pages/CatalogPage.jsx';
import { FavoritesPage } from './pages/FavoritesPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { OrderPage } from './pages/OrderPage.jsx';
import { ProductPage } from './pages/ProductPage.jsx';
import {
  CART_KEY, changeQuantity, getTotals, normalizeCart, removeItem, removeOrderedItems,
} from './utils/cartUtils.js';
import { readStorage, writeStorage } from './utils/storage.js';

const FAVORITES_KEY = 'pulse-kr5-favorites-v1';

function readFavorites() {
  const saved = readStorage(FAVORITES_KEY);
  return Array.isArray(saved)
    ? [...new Set(saved.filter(id => Number.isSafeInteger(id) && id > 0))]
    : [];
}

export default function App() {
  const [cart, setCart] = useState(() => normalizeCart(readStorage(CART_KEY)));
  const [savedIds, setSavedIds] = useState(readFavorites);
  const catalog = useApiResource(getProducts);
  const favoriteIds = savedIds.filter(id => catalog.data?.some(item => item.id === id));
  const totals = getTotals(cart, catalog.data ?? []);
  const { pathname } = useLocation();

  useEffect(() => writeStorage(CART_KEY, cart), [cart]);
  useEffect(() => writeStorage(FAVORITES_KEY, savedIds), [savedIds]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  function onQuantity(product, delta) {
    if (product.isAvailable) setCart(current => changeQuantity(current, product.id, delta));
  }

  function onFavorite(id) {
    setSavedIds(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id]);
  }

  function onApplyPromo(promo) {
    setCart(current => ({ ...current, promo }));
  }

  const shopping = {
    quantities: Object.fromEntries(totals.lines.map(line => [line.product.id, line.quantity])),
    favoriteIds,
    onAdd: product => onQuantity(product, 1),
    onFavorite,
  };

  return (
    <>
      <a className="skip-link" href="#main-content">Перейти к содержимому</a>
      <Header quantity={totals.quantity} favoriteCount={favoriteIds.length} />

      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage catalog={catalog} shopping={shopping} />} />
          <Route path="/catalog" element={<CatalogPage catalog={catalog} shopping={shopping} />} />
          <Route path="/catalog/:productId" element={<ProductPage catalog={catalog} shopping={shopping} />} />
          <Route path="/favorites" element={<FavoritesPage catalog={catalog} shopping={shopping} />} />
          <Route path="/cart" element={(
            <CartPage catalog={catalog} totals={totals} promo={cart.promo}
              onQuantity={onQuantity} onRemove={id => setCart(current => removeItem(current, id))}
              onApplyPromo={onApplyPromo} />
          )} />
          <Route path="/order" element={(
            <OrderPage catalog={catalog} totals={totals}
              onOrderComplete={items => setCart(current => removeOrderedItems(current, items))} />
          )} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <Link className="footer-brand" to="/">PULSE SPORT LAB</Link>
          <Link to="/catalog">Каталог</Link>
          <Link to="/order">Форма заявки</Link>
        </div>
      </footer>
    </>
  );
}
