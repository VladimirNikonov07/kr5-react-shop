import { Link } from 'react-router-dom';
import { DataState } from '../components/DataState.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { ProductList } from '../components/ProductList.jsx';
import { categories } from '../utils/productUtils.js';

const directions = [
  { id: 'run', photo: 'running-shoes.webp', text: 'Обувь и одежда для пробежек' },
  { id: 'train', photo: 'dumbbells.webp', text: 'Инвентарь для зала и дома' },
  { id: 'outdoor', photo: 'backpack.webp', text: 'Экипировка для прогулок и поездок' },
  { id: 'recovery', photo: 'foam-roller.webp', text: 'Восстановление после нагрузки' },
];

export function HomePage({ catalog, shopping }) {
  const popular = (catalog.data ?? []).filter(product => product.isAvailable).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="container hero__layout">
          <div className="hero__copy">
            <p className="hero__label">Спортивная экипировка</p>
            <h1>Двигайся<br /><span>в своём темпе</span></h1>
            <p className="hero__description">
              Одежда, обувь и аксессуары для бега, тренировок и активного отдыха.
            </p>
            <Link className="button hero__button" to="/catalog">
              Перейти в каталог <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="hero__visual">
            <ProductImage image="images/running-shoes.webp" alt="Фиолетовые беговые кроссовки"
              sizes="(min-width: 850px) 48vw, 95vw" loading="eager" />
          </div>
        </div>
      </section>

      <section className="container direction-section">
        <div className="section-heading">
          <h2>Выбери направление</h2>
          <Link className="text-link" to="/catalog">Все товары <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="directions">
          {directions.map(({ id, photo, text }) => (
            <Link className="direction-card" key={id} to={`/catalog?category=${id}`}>
              <ProductImage image={`images/${photo}`} alt="" sizes="(min-width: 950px) 24vw, 46vw" />
              <div className="direction-card__body">
                <h3>{categories[id]} <span aria-hidden="true">↗</span></h3>
                <p>{text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="popular-section">
        <div className="container">
          <div className="section-heading">
            <h2>Популярные товары</h2>
            <Link className="text-link" to="/catalog">Открыть каталог <span aria-hidden="true">↗</span></Link>
          </div>
          {catalog.status === 'ready'
            ? popular.length
              ? <ProductList products={popular} shopping={shopping} />
              : <p className="state-box">Популярные товары появятся здесь.</p>
            : <DataState resource={catalog} />}
        </div>
      </section>
    </>
  );
}
