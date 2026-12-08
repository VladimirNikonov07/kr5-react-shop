import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="container page">
      <div className="state-box not-found">
        <p className="not-found__code">404</p>
        <h1>Страница не найдена</h1>
        <Link className="button" to="/">На главную</Link>
      </div>
    </section>
  );
}
