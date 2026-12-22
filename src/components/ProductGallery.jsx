import { useState } from 'react';
import { ProductImage } from './ProductImage.jsx';

export function ProductGallery({ product }) {
  const [selected, setSelected] = useState(0);
  const pictures = [product.image, product.detailImage].filter(Boolean);

  return (
    <div className="product-gallery">
      <div className="product-detail__media">
        <ProductImage image={pictures[selected]} alt={product.alt} loading="eager"
          sizes="(min-width: 850px) 46vw, 90vw" />
      </div>
      {pictures.length > 1 && (
        <div className="gallery-thumbs" role="group" aria-label="Изображения товара">
          {pictures.map((src, index) => (
            <button type="button" key={src} aria-pressed={selected === index}
              aria-label={index === 0 ? 'Вид товара' : 'Исходная фотография'}
              onClick={() => setSelected(index)}>
              <ProductImage image={src} alt="" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
