export const categories = {
  run: 'Бег',
  train: 'Тренировки',
  outdoor: 'Активный отдых',
  recovery: 'Восстановление',
};

export const sortOptions = {
  '': 'По умолчанию',
  'price-asc': 'Сначала дешевле',
  'price-desc': 'Сначала дороже',
  title: 'По названию',
};

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

export function money(value) {
  return rubles.format(value);
}

export function assetUrl(path) {
  return (import.meta.env?.BASE_URL ?? '/') + path;
}

function searchText(value) {
  return value.trim().toLocaleLowerCase('ru-RU').replaceAll('ё', 'е');
}

export function selectProducts(products, filters = {}) {
  const { query = '', category, sort, inStock, minPrice, maxPrice } = filters;
  const name = searchText(query);
  const matches = products.filter(product =>
    searchText(product.title).includes(name) &&
    (!category || product.category === category) &&
    (!inStock || product.isAvailable) &&
    (!minPrice || product.price >= Number(minPrice)) &&
    (!maxPrice || product.price <= Number(maxPrice)),
  );

  switch (sort) {
    case 'price-asc':
      return matches.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return matches.sort((a, b) => b.price - a.price);
    case 'title':
      return matches.sort((a, b) => a.title.localeCompare(b.title, 'ru-RU'));
    default:
      return matches;
  }
}

function priceParam(value) {
  return /^\d{1,8}$/.test(value) ? value : '';
}

export function readFilters(params) {
  const category = params.get('category');
  const sort = params.get('sort');
  return {
    query: params.get('q') ?? '',
    category: Object.hasOwn(categories, category) ? category : '',
    sort: Object.hasOwn(sortOptions, sort) ? sort : '',
    inStock: params.get('stock') === '1',
    minPrice: priceParam(params.get('min')),
    maxPrice: priceParam(params.get('max')),
  };
}

export function paginate(products, requestedPage, pageSize = 6) {
  const pageCount = Math.ceil(products.length / pageSize);
  const number = Number(requestedPage);
  const page = Number.isSafeInteger(number) && number > 0 && number <= pageCount ? number : 1;
  const start = (page - 1) * pageSize;
  return { page, pageCount, items: products.slice(start, start + pageSize) };
}
