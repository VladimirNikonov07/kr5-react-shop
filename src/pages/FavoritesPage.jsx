import { Link } from 'react-router-dom';
import { DataState } from '../components/DataState.jsx';
import { ProductList } from '../components/ProductList.jsx';

export function FavoritesPage({ catalog, shopping }) {
  const saved = (catalog.data ?? []).filter(product => shopping.favoriteIds.includes(product.id));

  return (
    <section className="container page">
      <header className="page-heading"><h1>Избранное</h1></header>
      {catalog.status !== 'ready' && <DataState resource={catalog} />}
      {catalog.status === 'ready' && (saved.length > 0
        ? <ProductList products={saved} shopping={shopping} />
        : (
          <div className="state-box">
            <h2>Избранное пока пусто</h2>
            <p>Нажми на сердечко на карточке, чтобы сохранить товар.</p>
            <Link className="button" to="/catalog">Перейти в каталог</Link>
          </div>
        ))}
    </section>
  );
}
