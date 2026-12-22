import { startTransition, useOptimistic, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CatalogControls } from '../components/CatalogControls.jsx';
import { DataState } from '../components/DataState.jsx';
import { ProductList } from '../components/ProductList.jsx';
import { paginate, readFilters, selectProducts } from '../utils/productUtils.js';

export function CatalogPage({ catalog, shopping }) {
  const results = useRef(null);
  const [urlParams, setUrlParams] = useSearchParams();
  const [params, showParams] = useOptimistic(urlParams);
  const filters = readFilters(params);
  const priceError = filters.maxPrice !== '' && Number(filters.minPrice) > Number(filters.maxPrice);

  function setParams(next, options) {
    // Поля обновляются сразу, даже если переход по новому URL ещё не завершён.
    startTransition(() => {
      showParams(next);
      setUrlParams(next, options);
    });
  }

  function reset() {
    setParams(new URLSearchParams());
  }

  function updateFilter(key, value, options) {
    const next = new URLSearchParams(params);
    next.delete('page');
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, options);
  }

  function goToPage(number) {
    updateFilter('page', number === 1 ? '' : String(number));
    results.current?.focus();
  }

  const products = catalog.data ?? [];
  const visible = selectProducts(products, filters);
  const { page, pageCount, items } = paginate(visible, params.get('page'));

  return (
    <section className="container page" aria-labelledby="catalog-title">
      <header className="page-heading">
        <h1 id="catalog-title">Каталог</h1>
      </header>
      {catalog.status === 'ready' ? (
        <>
          <CatalogControls filters={filters} onChange={updateFilter} priceError={priceError}
            onReset={reset} />
          <p className="catalog-count" role="status" ref={results} tabIndex={-1}>
            {priceError ? 'Минимальная цена не может быть выше максимальной.' : (
              <>Найдено товаров: {visible.length}{pageCount > 1 && ` · Страница ${page} из ${pageCount}`}</>
            )}
          </p>
          {items.length > 0
            ? <ProductList products={items} shopping={shopping} />
            : (
              <div className="state-box">
                <h2>{products.length ? 'Ничего не найдено' : 'В каталоге пока нет товаров'}</h2>
                {products.length > 0 && <button className="button" type="button"
                  onClick={reset}>Показать все товары</button>}
              </div>
            )}
          {pageCount > 1 && (
            <nav aria-label="Страницы каталога" className="pagination">
              {Array.from({ length: pageCount }, (_, index) => (
                <button key={index} type="button" aria-label={`Страница ${index + 1}`}
                  aria-current={page === index + 1 ? 'page' : undefined}
                  onClick={() => goToPage(index + 1)}>{index + 1}</button>
              ))}
            </nav>
          )}
        </>
      ) : <DataState resource={catalog} />}
    </section>
  );
}
