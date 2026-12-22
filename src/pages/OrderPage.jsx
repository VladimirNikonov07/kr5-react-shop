import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { prepareOrder } from '../api/ordersApi.js';
import { CartSummary } from '../components/CartSummary.jsx';
import { DataState } from '../components/DataState.jsx';
import { FormField } from '../components/FormField.jsx';
import { emptyOrder, validateOrder } from '../utils/formValidation.js';
import { money } from '../utils/productUtils.js';
import { readStorage, writeStorage } from '../utils/storage.js';

const draftFields = ['name', 'email', 'phone', 'productId', 'comment'];

function readDraft(key, defaultProduct, allowedProducts) {
  const saved = readStorage(key);
  const fields = Object.fromEntries(draftFields.map(name => [
    name, typeof saved?.[name] === 'string' ? saved[name] : '',
  ]));
  const savedSelection = fields.productId;
  return {
    ...emptyOrder,
    ...fields,
    productId: savedSelection === 'question' || allowedProducts.has(savedSelection)
      ? savedSelection
      : defaultProduct,
  };
}

function OrderForm({ products, totals, fromCart, defaultProduct, onOrderComplete }) {
  const draftKey = `pulse-kr5-order-${fromCart ? 'cart' : defaultProduct || 'form'}-v1`;
  const allowedProducts = new Set(products.map(product => String(product.id)));
  const [values, setValues] = useState(() => readDraft(draftKey, defaultProduct, allowedProducts));
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState('');
  const [sendError, setSendError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const request = useRef(null);
  const resultElement = useRef(null);
  const selectedProduct = products.find(product => String(product.id) === values.productId);
  const emptyCart = fromCart && totals.quantity === 0;

  useEffect(() => {
    const draft = Object.fromEntries(draftFields.map(name => [name, values[name]]));
    const hasDraft = draftFields.some(name => draft[name] !== (
      name === 'productId' ? defaultProduct : emptyOrder[name]
    ));
    writeStorage(draftKey, hasDraft ? draft : null);
  }, [defaultProduct, draftKey, values]);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (result) resultElement.current?.focus();
  }, [result]);

  function clearDraft() {
    setValues({ ...emptyOrder, productId: defaultProduct });
    setErrors({});
    setResult('');
    setSendError('');
  }

  function updateField(event) {
    const { name, type, value, checked } = event.target;
    const updated = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(updated);
    if (errors[name]) {
      const updatedErrors = validateOrder(updated, { allowedProducts, fromCart });
      setErrors(current => ({ ...current, [name]: updatedErrors[name] }));
    }
    setResult('');
    setSendError('');
  }

  function fieldProps(name) {
    return {
      id: `order-${name}`,
      name,
      value: values[name],
      onChange: updateField,
      'aria-invalid': Boolean(errors[name]) || undefined,
      'aria-describedby': errors[name] ? `order-${name}-error` : undefined,
    };
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (request.current || emptyCart) return;

    const invalid = validateOrder(values, { allowedProducts, fromCart });
    setErrors(invalid);
    setResult('');
    setSendError('');

    const firstError = Object.keys(invalid)[0];
    if (firstError) {
      event.currentTarget.elements.namedItem(firstError)?.focus();
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setSubmitting(true);

    const items = fromCart
      ? totals.lines.map(({ product, quantity }) => ({ id: product.id, quantity }))
      : [];
    const order = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      subject: fromCart ? 'Заказ из корзины' : selectedProduct?.title ?? 'Общий вопрос',
      comment: values.comment.trim(),
      consent: values.consent,
      items,
      total: fromCart ? totals.total : 0,
    };

    try {
      const receipt = await prepareOrder(order, controller.signal);
      const summary = fromCart
        ? ` Товаров: ${receipt.quantity}. Итого ${money(receipt.total)}.`
        : ` Тема — ${receipt.subject}.`;
      setValues({ ...emptyOrder, productId: defaultProduct });
      setResult(`${receipt.name}, учебная заявка подготовлена.${summary}`);
      if (fromCart) onOrderComplete(items);
    } catch {
      if (!controller.signal.aborted) setSendError('Не удалось подготовить заявку. Попробуй ещё раз.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setSubmitting(false);
    }
  }

  return (
    <>
      {result && <p className="notice" role="status" tabIndex={-1} ref={resultElement}>{result}</p>}
      {emptyCart ? (
        <div className="state-box">
          <h2>{result ? 'Выбрать новые товары' : 'Корзина пуста'}</h2>
          <Link className="button" to="/catalog">Перейти в каталог</Link>
        </div>
      ) : (
        <div className={fromCart ? 'checkout-layout' : 'order-layout'}>
          <form className="order-form" noValidate onSubmit={onSubmit} aria-busy={submitting}>
            <fieldset disabled={submitting}>
              <legend>Контактные данные</legend>
              <div className="form-grid">
                <FormField name="name" label="Имя" error={errors.name} fullWidth>
                  <input {...fieldProps('name')} autoComplete="name" maxLength={80} required />
                </FormField>
                <FormField name="email" label="E-mail" error={errors.email}>
                  <input {...fieldProps('email')} type="email" autoComplete="email" maxLength={254} required />
                </FormField>
                <FormField name="phone" label="Телефон" error={errors.phone}>
                  <input {...fieldProps('phone')} type="tel" autoComplete="tel"
                    placeholder="+7 999 123-45-67" maxLength={32} required />
                </FormField>
                {!fromCart && (
                  <FormField name="productId" label="Товар или тема заявки" error={errors.productId} fullWidth>
                    <select {...fieldProps('productId')} required>
                      <option value="">Выбери товар или тему</option>
                      <option value="question">Общий вопрос</option>
                      {products.map(product => (
                        <option key={product.id} value={product.id}>{product.title}</option>
                      ))}
                    </select>
                  </FormField>
                )}
                <FormField name="comment" label="Комментарий (необязательно)" error={errors.comment} fullWidth>
                  <textarea {...fieldProps('comment')} rows={4} maxLength={500} />
                </FormField>
              </div>

              <label className="checkbox" htmlFor="order-consent">
                <input id="order-consent" name="consent" type="checkbox" checked={values.consent}
                  onChange={updateField} aria-invalid={Boolean(errors.consent) || undefined}
                  aria-describedby={errors.consent ? 'order-consent-error' : undefined} required />
                <span>Согласен на обработку данных в рамках учебной заявки</span>
              </label>
              {errors.consent && <p className="field-error" id="order-consent-error">{errors.consent}</p>}
              {sendError && <p className="field-error" role="alert">{sendError}</p>}
              <div className="form-actions">
                <button className="button" type="submit">
                  {submitting ? 'Подготавливаем…' : 'Отправить заявку'}
                </button>
                <button className="text-button" type="button" onClick={clearDraft}>Очистить форму</button>
              </div>
            </fieldset>
          </form>

          {fromCart && (
            <aside className="summary-panel">
              <h2>Состав заказа</h2>
              <ul className="order-items">
                {totals.lines.map(({ product, quantity }) => (
                  <li key={product.id}>{product.title} × {quantity}</li>
                ))}
              </ul>
              <CartSummary totals={totals} />
              <Link className="text-link" to="/cart">Вернуться в корзину</Link>
            </aside>
          )}
        </div>
      )}
    </>
  );
}

export function OrderPage({ catalog, totals, onOrderComplete }) {
  const [params] = useSearchParams();
  const products = catalog.data ?? [];
  const fromCart = params.get('from') === 'cart';
  const requested = params.get('product');
  const defaultProduct = !fromCart && products.some(product => String(product.id) === requested)
    ? requested
    : '';

  return (
    <section className="container page">
      <header className="page-heading">
        <h1>Заявка</h1>
        <p>Черновик хранится в этом браузере. Учебная заявка не отправляется на сервер.</p>
      </header>
      {catalog.status === 'ready'
        ? <OrderForm key={fromCart ? 'cart' : defaultProduct} products={products} totals={totals}
            fromCart={fromCart} defaultProduct={defaultProduct} onOrderComplete={onOrderComplete} />
        : <DataState resource={catalog} />}
    </section>
  );
}
