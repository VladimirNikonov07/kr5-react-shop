import { Link, useLocation } from 'react-router-dom';
import { categories, money } from '../utils/productUtils.js';
import { AddToCartButton, FavoriteButton } from './ProductActions.jsx';
import { ProductImage } from './ProductImage.jsx';

export function ProductCard({ product, shopping }) {
  const { pathname, search } = useLocation();
  const linkState = pathname === '/catalog' ? { catalogSearch: search } : null;
  const productUrl = `/catalog/${product.id}`;

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link to={productUrl} state={linkState} className="product-card__image-link"
          aria-label={`Подробнее — ${product.title}`}>
          <ProductImage image={product.image} alt={product.alt} />
        </Link>
        <FavoriteButton product={product} selected={shopping.favoriteIds.includes(product.id)}
          onFavorite={shopping.onFavorite} />
      </div>
      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{categories[product.category]}</span>
          <span className={product.isAvailable ? 'stock' : 'stock stock--out'}>
            {product.isAvailable ? 'В наличии' : 'Нет в наличии'}
          </span>
        </div>
        <h3><Link to={productUrl} state={linkState}>{product.title}</Link></h3>
        <p className="product-card__description">{product.description}</p>
        <strong className="product-card__price">{money(product.price)}</strong>
        <div className="product-card__actions">
          <Link className="button button--outline" to={productUrl} state={linkState}>Подробнее</Link>
          {product.isAvailable
            ? <AddToCartButton product={product} quantity={shopping.quantities[product.id] ?? 0}
                onAdd={shopping.onAdd} />
            : <Link className="button button--quiet" to={`/order?product=${product.id}`}>Уточнить</Link>}
        </div>
      </div>
    </article>
  );
}
