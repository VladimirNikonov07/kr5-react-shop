import { useState } from 'react';
import { assetUrl } from '../utils/productUtils.js';

export function ProductImage({
  image, alt, className, loading = 'lazy', sizes = '(min-width: 760px) 32vw, 90vw',
}) {
  const [failedImage, setFailedImage] = useState(null);
  const fallback = failedImage === image;
  const src = assetUrl(fallback ? 'images/image-fallback.svg' : image);
  const srcSet = !fallback && image === 'images/running-shoes.webp'
    ? `${assetUrl('images/running-shoes-360.webp')} 360w, ${src} 750w`
    : undefined;

  return (
    <img className={className} src={src} srcSet={srcSet} sizes={srcSet ? sizes : undefined}
      alt={alt} loading={loading} decoding="async" onError={() => setFailedImage(image)} />
  );
}
