import { useState, useEffect, useMemo } from "react";
import "../styles/productHero.css";

const ProductHero = ({ detalle }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const gallery = useMemo(() => detalle.gallery || [], [detalle.gallery]);
  const showAsFeatured = gallery.length >= 3;
  const visibleImages = gallery.slice(0, 5);
  const remaining = gallery.length - 5;

  const open = (index) => {
    setCurrentIndex(index);
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);
  const next = () => setCurrentIndex((p) => (p + 1) % gallery.length);
  const prev = () => setCurrentIndex((p) => (p - 1 + gallery.length) % gallery.length);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") setIsOpen(false);
      if (e.key === "ArrowRight") setCurrentIndex((p) => (p + 1) % gallery.length);
      if (e.key === "ArrowLeft") setCurrentIndex((p) => (p - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, gallery.length]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const galleryClass = useMemo(() => {
    if (gallery.length === 0) return "";
    if (showAsFeatured) return "product-hero__gallery product-hero__gallery--featured";
    if (gallery.length === 1) return "product-hero__gallery product-hero__gallery--single";
    return "product-hero__gallery product-hero__gallery--duo";
  }, [showAsFeatured, gallery.length]);

  if (gallery.length === 0) return null;

  return (
    <>
      <section className="product-hero" aria-labelledby="hero-title">
        <div className={galleryClass} role="list" aria-label="Galería de imágenes del viaje">
          {visibleImages.map((img, i) => (
            <button
              key={img + i}
              className={`product-hero__thumb ${i === 0 && showAsFeatured ? "product-hero__thumb--featured" : ""}`}
              onClick={() => open(i)}
              type="button"
              aria-label={`Ver imagen ${i + 1} de ${gallery.length}`}
              role="listitem"
            >
              <img
                src={img}
                alt={`${detalle.title} — imagen ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
              />
              {i === visibleImages.length - 1 && remaining > 0 && (
                <span className="product-hero__badge" aria-hidden="true">+{remaining} fotos</span>
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="product-hero__open"
          onClick={() => open(0)}
          aria-label={`Abrir galería completa de ${gallery.length} imágenes`}
        >
          <span aria-hidden="true">⌕</span> Ver galería
        </button>

        <div className="product-hero__info">
          <div className="product-hero__info-main">
            {detalle.categoriaNombre && (
              <span className="product-hero__eyebrow">{detalle.categoriaNombre}</span>
            )}
            <h1 id="hero-title" className="product-hero__title">{detalle.title}</h1>
            <div className="product-hero__meta">
              {detalle.location && (
                <span className="product-hero__meta-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {detalle.location}
                </span>
              )}
              {detalle.rating != null && (
                <span className="product-hero__meta-item product-hero__meta-item--rating">
                  <span aria-hidden="true">★</span>
                  {detalle.rating}
                  {detalle.reviews ? <small>({detalle.reviews} reseñas)</small> : null}
                </span>
              )}
            </div>
          </div>

          <div className="product-hero__info-side">
            <span className="product-hero__count" aria-hidden="true">
              {gallery.length} {gallery.length === 1 ? "imagen" : "imágenes"}
            </span>
            <button type="button" className="product-hero__cta" onClick={() => open(0)}>
              Abrir galería
            </button>
          </div>
        </div>
      </section>

      {isOpen && (
        <div className="lightbox" onClick={close} role="dialog" aria-modal="true" aria-label="Galería de imágenes">
          <div className="lightbox__content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox__close" onClick={close} aria-label="Cerrar galería">×</button>
            {gallery.length > 1 && (
              <>
                <button className="lightbox__nav lightbox__nav--prev" onClick={prev} aria-label="Imagen anterior">‹</button>
                <button className="lightbox__nav lightbox__nav--next" onClick={next} aria-label="Imagen siguiente">›</button>
              </>
            )}
            <img
              className="lightbox__image"
              src={gallery[currentIndex]}
              alt={`${detalle.title} — imagen ${currentIndex + 1} de ${gallery.length}`}
            />
            <div className="lightbox__counter" aria-hidden="true">{currentIndex + 1} / {gallery.length}</div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductHero;
