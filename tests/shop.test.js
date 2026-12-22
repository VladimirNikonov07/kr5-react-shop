import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { paginate, readFilters, selectProducts } from '../src/utils/productUtils.js';
import {
  changeQuantity, getTotals, MAX_QUANTITY, normalizeCart, removeItem, removeOrderedItems,
} from '../src/utils/cartUtils.js';
import { emptyOrder, validateOrder } from '../src/utils/formValidation.js';
import { getProductById, getProducts } from '../src/api/productsApi.js';
import { prepareOrder } from '../src/api/ordersApi.js';

const products = JSON.parse(await readFile(new URL('../public/products.json', import.meta.url), 'utf8'));
const ids = items => items.map(item => item.id);

test('У каждого товара есть локальное изображение', async () => {
  for (const product of products) {
    for (const file of [product.image, product.detailImage].filter(Boolean)) {
      await access(new URL('../public/' + file, import.meta.url));
    }
  }
});

test('Поиск учитывает пробелы, регистр и варианты написания е/ё', () => {
  assert.deepEqual(ids(selectProducts(products, { query: '  БОКСЕРские ' })), [5]);
  assert.deepEqual(selectProducts(products, { query: 'теннис' }), []);
});

test('Сортировка применяется к результату поиска и не изменяет каталог', () => {
  const original = ids(products);
  const filters = { category: 'train', query: 'набор', sort: 'price-asc' };
  assert.deepEqual(ids(selectProducts(products, filters)), [4, 3]);
  assert.deepEqual(ids(selectProducts(products, { ...filters, sort: 'price-desc' })), [3, 4]);
  assert.deepEqual(ids(selectProducts(products, { ...filters, category: 'recovery' })), []);
  assert.deepEqual(ids(products), original);
});

test('Обе границы цены включаются, отсутствующий товар скрывается по запросу', () => {
  const params = new URLSearchParams('category=train&stock=1&min=890&max=2990&sort=price-asc');
  assert.deepEqual(ids(selectProducts(products, readFilters(params))), [4, 6]);
  assert.deepEqual(selectProducts(products, { minPrice: '500', maxPrice: '0' }), []);
});

test('Неизвестные значения в адресе не ломают выдачу', () => {
  const filters = readFilters(new URLSearchParams('category=__proto__&min=-1&sort=wrong&max=abc'));
  assert.deepEqual(selectProducts(products, filters), products);
  assert.equal(paginate(products, 99).page, 1);
  assert.deepEqual(paginate([], 1).items, []);
});

test('Страницы каталога идут без пропусков и повторов', () => {
  const first = paginate(products, 1);
  const second = paginate(products, '2');
  assert.equal(first.pageCount, 2);
  assert.equal(first.items.length, 6);
  assert.deepEqual([...first.items, ...second.items], products);
});

test('Количество, сумма и SPORT10 рассчитываются по текущим ценам', () => {
  let cart = normalizeCart(null);
  for (const id of [4, 3, 4]) cart = changeQuantity(cart, id, 1);
  const totals = getTotals({ ...cart, promo: 'SPORT10' }, products);
  assert.equal(totals.lines.length, 2);
  assert.equal(totals.quantity, 3);
  assert.equal(totals.subtotal, 6770);
  assert.equal(totals.discount, 677);
  assert.equal(totals.total, 6093);
  assert.equal(getTotals(cart, products).discount, 0);
});

test('Повреждённые записи корзины и недоступные позиции не попадают в итог', () => {
  const cart = normalizeCart({ items: [
    null, { id: 1, quantity: -1 }, { id: 4, quantity: 1, price: 1 },
    { id: 4, quantity: 1 }, { id: 5, quantity: 1 }, { id: 999, quantity: 3 },
  ], promo: 'INVALID' });
  assert.equal(cart.promo, '');
  assert.equal(getTotals(cart, products).total, 890);
});

test('Количество ограничено, при удалении последнего товара скидка сбрасывается', () => {
  const cart = normalizeCart({ items: [{ id: 1, quantity: MAX_QUANTITY }], promo: 'SPORT10' });
  assert.deepEqual(changeQuantity(cart, 1, 1), cart);
  assert.deepEqual(removeItem(cart, 1), { items: [], promo: '' });
  assert.deepEqual(changeQuantity(changeQuantity(normalizeCart(null), 1, 1), 1, -1).items, []);
});

test('Из корзины удаляется только оформленное количество', () => {
  const cart = normalizeCart({ items: [{ id: 3, quantity: 3 }, { id: 4, quantity: 1 }] });
  const result = removeOrderedItems(cart, [{ id: 3, quantity: 2 }]);
  assert.deepEqual(result.items, [{ id: 3, quantity: 1 }, { id: 4, quantity: 1 }]);
});

const options = { allowedProducts: new Set(products.map(product => String(product.id))), fromCart: false };
const valid = { ...emptyOrder, name: 'Иван', email: 'ivan@example.com', phone: '+7 (999) 123-45-67',
  productId: '1', consent: true };

test('Пустая форма показывает пять ошибок, корректная проходит', () => {
  assert.deepEqual(Object.keys(validateOrder(emptyOrder, options)),
    ['name', 'email', 'phone', 'productId', 'consent']);
  assert.deepEqual(validateOrder(valid, options), {});
  assert.deepEqual(validateOrder({ ...valid, productId: '' }, { ...options, fromCart: true }), {});
});

test('Обработка ошибочных контактов и неизвестного товара', () => {
  for (const email of ['user@domain', 'a@b..ru', 'a.@mail.ru', '@test.ru']) {
    assert.ok(validateOrder({ ...valid, email }, options).email);
  }
  for (const phone of ['123', '+7 999) 123-45-67', '1234567890--', '9988776655a']) {
    assert.ok(validateOrder({ ...valid, phone }, options).phone);
  }
  assert.ok(validateOrder({ ...valid, productId: '999' }, options).productId);
  assert.ok(validateOrder({ ...valid, name: '123' }, options).name);
});

test('API допускает повтор после ошибок и использует один ответ для каталога и товара', async t => {
  const responses = [
    new Response(null, { status: 503 }), new Response('{'),
    Response.json([products[0], products[0]]), Response.json(products),
  ];
  const fetchMock = t.mock.method(globalThis, 'fetch', () => Promise.resolve(responses.shift()));
  await assert.rejects(getProducts(), /недоступен/);
  await assert.rejects(getProducts(), SyntaxError);
  await assert.rejects(getProducts(), /некорректные данные/);
  const [all, product, missing] = await Promise.all([getProducts(), getProductById('1'), getProductById(999)]);
  assert.deepEqual(all, products);
  assert.equal(product.id, 1);
  assert.equal(missing, null);
  assert.equal(fetchMock.mock.callCount(), 4);
});

test('Имитация отправки возвращает итог, отменённый запрос не подтверждается', async () => {
  const order = { name: 'Иван', subject: 'Заказ', items: [{ id: 4, quantity: 2 }], total: 1780 };
  const controller = new AbortController();
  const success = prepareOrder(order, controller.signal);
  const cancelled = prepareOrder(order, AbortSignal.abort());
  await Promise.all([
    assert.rejects(cancelled, { name: 'AbortError' }),
    success.then(receipt => {
      assert.equal(receipt.total, 1780);
      assert.equal(receipt.quantity, 2);
    }),
  ]);
});
