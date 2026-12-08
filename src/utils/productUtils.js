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

export function selectProducts(products, { query = '', category = '', sort = '' } = {}) {
  const name = query.trim().toLocaleLowerCase('ru-RU');
  const matches = products.filter(product =>
    product.title.toLocaleLowerCase('ru-RU').includes(name) &&
    (!category || product.category === category),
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
