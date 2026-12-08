import { money } from '../utils/productUtils.js';

export function CartSummary({ totals }) {
  return (
    <dl className="price-summary">
      <div><dt>Товары ({totals.quantity} шт.)</dt><dd>{money(totals.subtotal)}</dd></div>
      {totals.discount > 0 && (
        <div><dt>Скидка</dt><dd>−{money(totals.discount)}</dd></div>
      )}
      <div className="price-summary__total">
        <dt>Итого</dt><dd>{money(totals.total)}</dd>
      </div>
    </dl>
  );
}
