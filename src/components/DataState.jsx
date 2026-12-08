export function DataState({ resource }) {
  if (resource.status === 'loading') {
    return (
      <div className="state-box" role="status">
        <span className="spinner" aria-hidden="true" />
        Загружаем товары…
      </div>
    );
  }

  if (resource.status === 'error') {
    return (
      <div className="state-box state-box--error" role="alert">
        <p>Не удалось загрузить товары.</p>
        <button type="button" className="button button--outline" onClick={resource.retry}>
          Повторить загрузку
        </button>
      </div>
    );
  }

  return null;
}
