import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchRelatedProducts } from "../backend/supabase_client";
import { getSupabaseImageUrl } from "../utils/imageHelper";
import "../styles/relatedExperiences.css";

const RelatedExperiences = ({ categoryId, currentId, categoriaNombre, detalleTipo }) => {
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!categoryId || !currentId) {
      setRelated([]);
      setLoading(false);
      return;
    }

    let mounted = true;

    const load = async () => {
      setLoading(true);
      const data = await fetchRelatedProducts(categoryId, currentId, 3);
      if (mounted) {
        setRelated(data);
        setLoading(false);
      }
    };

    load();

    return () => { mounted = false; };
  }, [categoryId, currentId]);

  if (loading) {
    return (
      <section className="related-experiences" aria-label="Experiencias relacionadas">
        <div className="related-experiences__loading" role="status" aria-live="polite">
          <span className="related-experiences__spinner" aria-hidden="true" />
          <p>Cargando experiencias relacionadas...</p>
        </div>
      </section>
    );
  }

  if (related.length === 0) return null;

  const detalleQuery = detalleTipo ? `&tipo=${detalleTipo}` : "";

  return (
    <section className="related-experiences" aria-labelledby="related-title">
      <header className="related-experiences__head">
        <span className="related-experiences__eyebrow">Sigue explorando</span>
        <h2 id="related-title">Experiencias relacionadas</h2>
        <p>Más opciones en {categoriaNombre || "esta categoría"}</p>
      </header>

      <div className="related-experiences__grid">
        {related.map((producto) => (
          <article key={producto.id} className="related-experiences__card">
            <Link
              to={`/detalles?id=${producto.id}${detalleQuery}`}
              className="related-experiences__link"
              aria-label={`Ver detalles de ${producto.titulo}`}
            >
              <div className="related-experiences__image-wrapper">
                <img
                  src={producto.imagen ? getSupabaseImageUrl(producto.imagen) : getSupabaseImageUrl("imagenes/default.jpg")}
                  alt={`${producto.titulo} — imagen`}
                  loading="lazy"
                  decoding="async"
                  className="related-experiences__image"
                />
              </div>
              <div className="related-experiences__content">
                {producto.ubicacion && (
                  <span className="related-experiences__location">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {producto.ubicacion}
                  </span>
                )}
                <h3 className="related-experiences__title">{producto.titulo}</h3>
                {producto.rating != null && (
                  <div className="related-experiences__rating">
                    <span aria-hidden="true">★</span>
                    <span>{producto.rating}</span>
                  </div>
                )}
                {producto.precio && (
                  <div className="related-experiences__price">
                    <span className="related-experiences__price-label">Desde</span>
                    <span className="related-experiences__price-value">€{Number(producto.precio).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
};

export default RelatedExperiences;