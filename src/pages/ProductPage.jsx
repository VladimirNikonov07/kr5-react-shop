import { Link, useLocation, useParams } from 'react-router-dom';
import { getProductById } from '../api/productsApi.js';
import { DataState } from '../components/DataState.jsx';
import { AddToCartButton, FavoriteButton } from '../components/ProductActions.jsx';
import { ProductGallery } from '../components/ProductGallery.jsx';
import { useApiResource } from '../hooks/useApiResource.js';
import { categories, money } from '../utils/productUtils.js';

function ProductDetails({ productId, shopping }) {
  const resource = useApiResource(getProductById, productId);
  if (resource.status !== 'ready') return <DataState resource={resource} />;

  const product = resource.data;
  if (!product) {
    return (
      <div className="state-box">
        <h1>Товар не найден</h1>
        <p>Открой каталог, чтобы выбрать другой товар.</p>
      </div>
    );
  }

  return (
    <article className="product-detail">
      <ProductGallery key={product.id} product={product} />
      <div className="product-detail__info">
        <p className="product-detail__category">
          <Link to={`/catalog?category=${product.category}`}>{categories[product.category]}</Link>
          <span className={product.isAvailable ? 'stock' : 'stock stock--out'}>
            {product.isAvailable ? 'В наличии' : 'Нет в наличии'}
          </span>
        </p>
        <h1>{product.title}</h1>
        <p className="product-detail__description">{product.description}</p>
        <strong className="product-detail__price">{money(product.price)}</strong>
        <div className="detail-actions">
          {product.isAvailable && (
            <AddToCartButton product={product} quantity={shopping.quantities[product.id] ?? 0}
              onAdd={shopping.onAdd} />
          )}
          <Link className="button button--outline" to={`/order?product=${product.id}`}>
            {product.isAvailable ? 'Оставить заявку' : 'Уточнить наличие'}
          </Link>
          <FavoriteButton product={product} selected={shopping.favoriteIds.includes(product.id)}
            onFavorite={shopping.onFavorite} />
        </div>
        <div className="specs">
          <h2>Характеристики</h2>
          <dl>
            {Object.entries(product.specs).map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </article>
  );
}

export function ProductPage({ catalog, shopping }) {
  const { productId } = useParams();
  const { state } = useLocation();
  const catalogUrl = { pathname: '/catalog', search: state?.catalogSearch ?? '' };

  return (
    <section className="container page">
      <Link to={catalogUrl} className="back-link">← Назад в каталог</Link>
      {catalog.status === 'ready'
        ? <ProductDetails productId={productId} shopping={shopping} />
        : <DataState resource={catalog} />}
    </section>
  );
}
