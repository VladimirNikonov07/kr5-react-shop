import { categories, sortOptions } from '../utils/productUtils.js';
import { Icon } from './Icon.jsx';

export function CatalogControls({ filters, onChange, onReset, priceError }) {
  function changePrice(key, value) {
    onChange(key, value.replace(/\D/g, ''), { replace: true });
  }

  return (
    <div className="catalog-controls">
      <label className="control catalog-search">
        <span>Поиск по названию</span>
        <span className="search-box">
          <Icon name="search" />
          <input type="search" placeholder="Например, кроссовки" value={filters.query}
            onChange={event => onChange('q', event.target.value, { replace: true })} />
        </span>
      </label>
      <label className="control">
        <span>Категория</span>
        <select value={filters.category} onChange={event => onChange('category', event.target.value)}>
          <option value="">Все категории</option>
          {Object.entries(categories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <label className="control">
        <span>Сортировка</span>
        <select value={filters.sort} onChange={event => onChange('sort', event.target.value)}>
          {Object.entries(sortOptions).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <div className="control">
        <span>Цена, ₽</span>
        <div className="price-range">
          <input aria-label="Цена от" inputMode="numeric" placeholder="От" maxLength={8}
            aria-invalid={priceError} value={filters.minPrice}
            onChange={event => changePrice('min', event.target.value)} />
          <span aria-hidden="true">–</span>
          <input aria-label="Цена до" inputMode="numeric" placeholder="До" maxLength={8}
            aria-invalid={priceError} value={filters.maxPrice}
            onChange={event => changePrice('max', event.target.value)} />
        </div>
      </div>
      <div className="catalog-controls__bottom">
        <label className="checkbox">
          <input type="checkbox" checked={filters.inStock}
            onChange={event => onChange('stock', event.target.checked ? '1' : '')} />
          Только в наличии
        </label>
        <button className="text-button" type="button" onClick={onReset}
          disabled={!Object.values(filters).some(Boolean)}>
          Сбросить фильтры
        </button>
      </div>
    </div>
  );
}
