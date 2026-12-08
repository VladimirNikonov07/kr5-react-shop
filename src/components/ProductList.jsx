import { ProductCard } from './ProductCard.jsx';

export function ProductList({ products, shopping }) {
  return (
    <ul className="product-list">
      {products.map(product => (
        <li key={product.id}>
          <ProductCard product={product} shopping={shopping} />
        </li>
      ))}
    </ul>
  );
}
