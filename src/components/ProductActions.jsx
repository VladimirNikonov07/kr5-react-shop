import { MAX_QUANTITY } from '../utils/cartUtils.js';

export function FavoriteButton({ product, selected, onFavorite }) {
  return (
    <button className="favorite-button" type="button" aria-pressed={selected}
      aria-label={`Избранное — ${product.title}`} onClick={() => onFavorite(product.id)}>
      <span aria-hidden="true">{selected ? '♥' : '♡'}</span>
    </button>
  );
}

export function AddToCartButton({ product, quantity, onAdd }) {
  return (
    <button className="button" type="button" disabled={quantity >= MAX_QUANTITY}
      onClick={() => onAdd(product)}
      aria-label={`В корзину — ${product.title}`}>
      {quantity ? `В корзину (${quantity})` : 'В корзину'}
    </button>
  );
}
