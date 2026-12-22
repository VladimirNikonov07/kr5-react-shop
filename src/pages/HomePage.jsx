import { Link } from 'react-router-dom';
import { DataState } from '../components/DataState.jsx';
import { Icon } from '../components/Icon.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { ProductList } from '../components/ProductList.jsx';
import { assetUrl, categories } from '../utils/productUtils.js';

const directions = [
  { id: 'run', photo: 'running-shoes.webp' },
  { id: 'train', photo: 'catalog/dumbbells.webp' },
  { id: 'outdoor', photo: 'catalog/backpack.webp' },
  { id: 'recovery', photo: 'catalog/foam-roller.webp' },
];

export function HomePage({ catalog, shopping }) {
  const popular = (catalog.data ?? []).filter(product => product.isAvailable).slice(0, 4);

  return (
    <>
      <section className="hero">
        <img className="hero__photo" alt="" src={assetUrl('images/running.webp')} fetchPriority="high" />
        <div className="container hero__layout">
          <p className="hero__label">Спортивная экипировка</p>
          <h1>Двигайся<br /><span>в своём темпе</span></h1>
          <p className="hero__description">
            Одежда, обувь и инвентарь для бега, тренировок и активного отдыха.
          </p>
          <Link className="button hero__button" to="/catalog">
            Перейти в каталог <Icon name="arrow" />
          </Link>
        </div>
      </section>

      <section className="container direction-section">
        <div className="section-heading">
          <h2>Выбери направление</h2>
          <Link className="text-link" to="/catalog">Все товары <Icon name="arrow" /></Link>
        </div>
        <div className="directions">
          {directions.map(({ id, photo }) => (
            <Link className={`direction-card direction-card--${id}`} key={id} to={`/catalog?category=${id}`}>
              <ProductImage image={`images/${photo}`} alt="" sizes="(min-width: 950px) 24vw, 46vw" />
              <h3>{categories[id]} <Icon name="diagonal" /></h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="container popular-section">
        <div className="section-heading">
          <h2>Популярные товары</h2>
          <Link className="text-link" to="/catalog">В каталог <Icon name="arrow" /></Link>
        </div>
        {catalog.status === 'ready'
          ? popular.length
            ? <ProductList products={popular} shopping={shopping} />
            : <p className="state-box">Популярные товары появятся здесь.</p>
          : <DataState resource={catalog} />}
      </section>
    </>
  );
}
