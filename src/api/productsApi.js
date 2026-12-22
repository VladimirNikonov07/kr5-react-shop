import { assetUrl, categories } from '../utils/productUtils.js';

let productsRequest;

function isImagePath(path) {
  return typeof path === 'string' && /^images\/(?:[\w-]+\/)*[\w-]+\.(webp|png|jpe?g)$/.test(path);
}

function isProduct(product) {
  return Number.isSafeInteger(product?.id) && product.id > 0 &&
    typeof product.title === 'string' && product.title.trim().length > 0 &&
    typeof product.category === 'string' && Object.hasOwn(categories, product.category) &&
    Number.isSafeInteger(product.price) && product.price >= 0 &&
    typeof product.isAvailable === 'boolean' &&
    isImagePath(product.image) && (!Object.hasOwn(product, 'detailImage') || isImagePath(product.detailImage)) &&
    typeof product.alt === 'string' &&
    typeof product.description === 'string' && product.description.trim().length > 0 &&
    product.specs && typeof product.specs === 'object' && !Array.isArray(product.specs) &&
    Object.values(product.specs).length > 0 &&
    Object.values(product.specs).every(value => typeof value === 'string');
}

async function fetchProducts() {
  const response = await fetch(assetUrl('products.json'), {
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error('Каталог временно недоступен.');

  const rows = await response.json();
  if (!Array.isArray(rows) || !rows.every(isProduct) ||
      new Set(rows.map(product => product.id)).size !== rows.length) {
    throw new Error('Получены некорректные данные каталога.');
  }
  return rows;
}

export function getProducts() {
  if (!productsRequest) {
    productsRequest = fetchProducts().catch(error => {
      productsRequest = undefined;
      throw error;
    });
  }
  return productsRequest;
}

export async function getProductById(productId) {
  const products = await getProducts();
  return products.find(product => String(product.id) === String(productId)) ?? null;
}
