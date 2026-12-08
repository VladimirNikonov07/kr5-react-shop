import { categories, sortOptions } from '../utils/productUtils.js';

export function CatalogControls({ filters, onChange, onReset }) {
  return (
    <div className="catalog-controls">
      <label className="control">
        <span>Поиск по названию</span>
        <input type="search" placeholder="Например, кроссовки" value={filters.query}
          onChange={event => onChange('q', event.target.value, { replace: true })} />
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
      <button className="button button--outline" type="button" onClick={onReset}
        disabled={!filters.query && !filters.category && !filters.sort}>
        Сбросить фильтры
      </button>
    </div>
  );
}
