import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CartSummary } from '../components/CartSummary.jsx';
import { DataState } from '../components/DataState.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { MAX_QUANTITY, PROMO_CODE } from '../utils/cartUtils.js';
import { money } from '../utils/productUtils.js';

function PromoForm({ promo, onApplyPromo }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  function onSubmit(event) {
    event.preventDefault();
    if (code.trim().toUpperCase() === PROMO_CODE) onApplyPromo(PROMO_CODE);
    else setError('Проверь промокод. Для учебного заказа действует SPORT10.');
  }

  if (promo) {
    return (
      <div className="promo-applied">
        <p>Промокод SPORT10 применён</p>
        <button type="button" className="text-button" onClick={() => onApplyPromo('')}>Убрать</button>
      </div>
    );
  }

  return (
    <form className="promo-form" onSubmit={onSubmit}>
      <label htmlFor="promo">Промокод</label>
      <div>
        <input id="promo" value={code} placeholder="SPORT10" maxLength={24}
          aria-invalid={Boolean(error) || undefined} aria-describedby={error ? 'promo-error' : undefined}
          onChange={event => { setCode(event.target.value); setError(''); }} />
        <button className="button button--outline" type="submit">Применить</button>
      </div>
      {error && <p className="field-error" id="promo-error" role="alert">{error}</p>}
    </form>
  );
}

function CartRow({ line, onQuantity, onRemove }) {
  const { product, quantity } = line;

  return (
    <li className="cart-row">
      <Link className="cart-row__photo" to={`/catalog/${product.id}`} aria-label={product.title}>
        <ProductImage image={product.image} alt={product.alt} sizes="110px" />
      </Link>
      <div className="cart-row__info">
        <Link className="cart-row__name" to={`/catalog/${product.id}`}>{product.title}</Link>
        <p>{money(product.price)} за шт.</p>
      </div>
      <div className="cart-row__actions">
        <div className="quantity">
          <button type="button" onClick={() => onQuantity(product, -1)}
            aria-label={`Уменьшить количество — ${product.title}`}>−</button>
          <span aria-label="Количество">{quantity}</span>
          <button type="button" disabled={quantity >= MAX_QUANTITY} onClick={() => onQuantity(product, 1)}
            aria-label={`Увеличить количество — ${product.title}`}>+</button>
        </div>
        <button type="button" className="text-button" onClick={() => onRemove(product.id)}
          aria-label={`Удалить — ${product.title}`}>Удалить</button>
      </div>
      <strong className="cart-row__price">{money(product.price * quantity)}</strong>
    </li>
  );
}

export function CartPage({ catalog, totals, promo, onQuantity, onRemove, onApplyPromo }) {
  return (
    <section className="container page">
      <header className="page-heading"><h1>Корзина</h1></header>
      {catalog.status !== 'ready' && <DataState resource={catalog} />}
      {catalog.status === 'ready' && (totals.quantity > 0 ? (
        <div className="checkout-layout">
          <ul className="cart-lines" aria-label="Товары в корзине">
            {totals.lines.map(line => (
              <CartRow key={line.product.id} line={line} onQuantity={onQuantity} onRemove={onRemove} />
            ))}
          </ul>
          <aside className="summary-panel">
            <h2>Заказ</h2>
            <PromoForm key={promo} promo={promo} onApplyPromo={onApplyPromo} />
            <CartSummary totals={totals} />
            <Link className="button button--wide" to="/order?from=cart">Оформить заявку</Link>
          </aside>
        </div>
      ) : (
        <div className="state-box">
          <h2>Корзина пуста</h2>
          <p>Выбери экипировку в каталоге.</p>
          <Link className="button" to="/catalog">Перейти в каталог</Link>
        </div>
      ))}
    </section>
  );
}
