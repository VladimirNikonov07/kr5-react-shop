import { useSearchParams } from 'react-router-dom';
import { CatalogControls } from '../components/CatalogControls.jsx';
import { DataState } from '../components/DataState.jsx';
import { ProductList } from '../components/ProductList.jsx';
import { categories, selectProducts, sortOptions } from '../utils/productUtils.js';

export function CatalogPage({ catalog, shopping }) {
  const [params, setParams] = useSearchParams();
  const category = params.get('category');
  const sort = params.get('sort');
  const filters = {
    query: params.get('q') ?? '',
    category: Object.hasOwn(categories, category) ? category : '',
    sort: Object.hasOwn(sortOptions, sort) ? sort : '',
  };

  function updateFilter(key, value, options) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, options);
  }

  const products = catalog.data ?? [];
  const visible = selectProducts(products, filters);

  return (
    <section className="container page" aria-labelledby="catalog-title">
      <header className="page-heading">
        <h1 id="catalog-title">Каталог</h1>
        <p>Экипировка для спорта, прогулок и восстановления.</p>
      </header>

      {catalog.status === 'ready' ? (
        <>
          <CatalogControls filters={filters} onChange={updateFilter} onReset={() => setParams({})} />
          <p className="catalog-count" role="status">Найдено товаров: {visible.length}</p>
          {visible.length > 0
            ? <ProductList products={visible} shopping={shopping} />
            : (
              <div className="state-box">
                <h2>{products.length ? 'Ничего не найдено' : 'В каталоге пока нет товаров'}</h2>
                {products.length > 0 && <p>Измени запрос или сбрось фильтры.</p>}
              </div>
            )}
        </>
      ) : <DataState resource={catalog} />}
    </section>
  );
}
