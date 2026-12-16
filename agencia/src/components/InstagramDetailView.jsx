import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { instagramToDetail } from '../utils/instagramToProduct';
import InstagramCard from './InstagramCard';
import '../styles/instagramDetailView.css';

const WHATSAPP_NUMERO = '584142783669';

const SECCIONES_CONOCIDAS = [
  'cruceros',
  'crucerosdestacados',
  'vuelos',
  'destinos',
  'destinosnacionales',
  'destinosinternacionales',
  'trenes',
  'vehiculos',
  'asistencia',
  'servicios',
];

const HASHTAGS_IGNORADOS = new Set([
  'crucerosytours',
  'viajes',
  'vacaciones',
  'oferta',
  'descuento',
  'instagram',
  'reel',
  'turismo',
  'agenciadeviajes',
  'guiadeviaje',
]);

const normalizar = (texto = '') =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const elegirSeccion = (hashtags = []) => {
  const normalizados = hashtags.map(normalizar);
  const conocida = SECCIONES_CONOCIDAS.find((seccion) => normalizados.includes(seccion));
  if (conocida) return conocida;
  return normalizados.find((tag) => tag.length > 3 && !HASHTAGS_IGNORADOS.has(tag)) || '';
};

const formatearFecha = (fechaISO) => {
  if (!fechaISO) return '';
  return new Date(fechaISO).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const sanitizeText = (text = '') =>
  text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const limpiarParrafos = (caption = '', titulo = '') => {
  if (!caption) return [];
  const bloques = caption
    .split(/\n{2,}/)
    .map((bloque) => bloque.trim())
    .filter(Boolean);
  const cuerpo = bloques.length > 1 ? bloques.slice(1) : bloques;
  const tituloNormalizado = normalizar(titulo);
  return cuerpo
    .map((bloque) => sanitizeText(bloque.replace(/#[\p{L}\p{N}_]+/gu, '').trim()))
    .filter((bloque) => {
      if (!bloque) return false;
      const normalizado = normalizar(bloque);
      return normalizado !== tituloNormalizado;
    });
};

const IconPin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconTag = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7.01" />
  </svg>
);

const IconCalendar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 11h18" />
  </svg>
);

const IconLayers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M12 3 3 8l9 5 9-5-9-5Z" />
    <path d="m3 13 9 5 9-5" />
  </svg>
);

const IconWhatsApp = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.472.099-.174.05-.369-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.378-.01-.57-.01-.184 0-.36.008-.53.01-.183.009-.52.199-.96.688-1.774 1.74-2.008 1.975-1.986 2.322-.004.163-.01.336-.01.51 0 .174.09.448.199.657.098.198.848 1.46 1.483 3.22.634 1.765 1.218 3.37 1.435 3.985.204.586.245.875.136 1.115-.09.184-.262.243-.57.198-.338-.05-1.456-.68-4.578-2.765z" />
  </svg>
);

const IconInstagram = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const IconImage = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 17" />
  </svg>
);

const HeroImage = ({ gallery, currentIndex, totalImagenes, cambiarImagen, titulo }) => (
  <div className="ig-hero__frame">
    {totalImagenes > 0 ? (
      <img
        className="ig-hero__img"
        src={gallery[currentIndex]}
        alt={`${titulo} — imagen ${currentIndex + 1} de ${totalImagenes}`}
        loading="eager"
        decoding="async"
      />
    ) : (
      <div className="ig-hero__placeholder">Sin imágenes disponibles</div>
    )}

    {totalImagenes > 1 && (
      <>
        <button
          type="button"
          className="ig-hero__nav ig-hero__nav--prev"
          aria-label="Imagen anterior"
          onClick={() => cambiarImagen(-1)}
        >
          ‹
        </button>
        <button
          type="button"
          className="ig-hero__nav ig-hero__nav--next"
          aria-label="Imagen siguiente"
          onClick={() => cambiarImagen(1)}
        >
          ›
        </button>
      </>
    )}

    {totalImagenes > 1 && (
      <span className="ig-hero__counter" aria-hidden="true">
        {currentIndex + 1} / {totalImagenes}
      </span>
    )}
  </div>
);

const MetaBadge = ({ icon: IconComponent, children, className = '' }) => { // eslint-disable-line no-unused-vars
  return (
    <span className={`ig-meta__badge ${className}`}>
      <IconComponent aria-hidden="true" />
      {children}
    </span>
  );
};

const HashtagList = ({ hashtags }) => (
  <div className="ig-meta__hashtags" aria-label="Etiquetas de la publicación">
    {hashtags.slice(0, 8).map((tag) => (
      <span key={tag} className="ig-meta__hashtag">#{tag}</span>
    ))}
  </div>
);

const WhatsAppCTA = ({ titulo, className = 'ig-cta__btn ig-cta__btn--primary', size = 'default' }) => {
  const abrirWhatsApp = useCallback(() => {
    const texto = `Hola, vi su publicación de Instagram y me interesa: ${titulo}`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`,
      '_blank',
      'noopener'
    );
  }, [titulo]);

  return (
    <button
      type="button"
      className={className}
      onClick={abrirWhatsApp}
    >
      <IconWhatsApp aria-hidden="true" />
      {size === 'mobile' ? 'WhatsApp' : 'Quiero más información'}
    </button>
  );
};

const InstagramDetailView = ({ post }) => {
  const detalle = useMemo(() => (post ? instagramToDetail(post) : null), [post]);
  const hashtags = useMemo(() => detalle?.hashtags || [], [detalle]);
  const seccionRelacionados = useMemo(() => elegirSeccion(hashtags), [hashtags]);

  const [indiceImagen, setIndiceImagen] = useState(0);
  const [postsRelacionados, setPostsRelacionados] = useState([]);
  const [cargandoRelacionados, setCargandoRelacionados] = useState(Boolean(seccionRelacionados));

  const gallery = detalle?.gallery || [];
  const totalImagenes = gallery.length;
  const titulo = detalle?.titulo || 'Experiencia Instagram';
  const categoria = detalle?.categoria || 'Experiencias';
  const fecha = formatearFecha(detalle?.postedAt);
  const mediaLabel =
    detalle?.mediaType === 'CAROUSEL_ALBUM'
      ? 'Carrusel'
      : detalle?.mediaType === 'VIDEO'
        ? 'Video'
        : 'Imagen';

  const parrafos = useMemo(
    () => limpiarParrafos(detalle?.caption || '', titulo),
    [detalle?.caption, titulo]
  );

  useEffect(() => {
    if (!detalle || !seccionRelacionados) return;
    let cancelado = false;
    fetch(`/api/instagram?seccion=${encodeURIComponent(seccionRelacionados)}`)
      .then((respuesta) => respuesta.json())
      .then((cuerpo) => {
        if (cancelado) return;
        setPostsRelacionados(
          (cuerpo.posts || [])
            .filter((item) => item.id !== post.id)
            .slice(0, 3)
        );
      })
      .catch(() => {
        if (!cancelado) setPostsRelacionados([]);
      })
      .finally(() => {
        if (!cancelado) setCargandoRelacionados(false);
      });
    return () => { cancelado = true; };
  }, [detalle, seccionRelacionados, post.id]);

  const cambiarImagen = useCallback(
    (desplazamiento) => {
      if (!totalImagenes) return;
      setIndiceImagen((previo) => (previo + desplazamiento + totalImagenes) % totalImagenes);
    },
    [totalImagenes]
  );

  useEffect(() => {
    if (!totalImagenes) return;
    const manejarTeclado = (evento) => {
      if (evento.key === 'ArrowLeft') cambiarImagen(-1);
      if (evento.key === 'ArrowRight') cambiarImagen(1);
    };
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [cambiarImagen, totalImagenes]);

  if (!detalle) {
    return (
      <div className="instagram-detail-view">
        <div className="instagram-detail__loading">Cargando experiencia...</div>
      </div>
    );
  }

  return (
    <div className="instagram-detail-view">
      <div className="ig-topbar">
        <Link to="/" className="ig-topbar__back">
          <span aria-hidden="true">←</span> Inicio
        </Link>
        <span className="ig-topbar__source">Instagram · Cruceros y Tours</span>
      </div>

      <header className="ig-hero">
        <HeroImage
          gallery={gallery}
          currentIndex={indiceImagen}
          totalImagenes={totalImagenes}
          cambiarImagen={cambiarImagen}
          titulo={titulo}
        />
      </header>

      <div className="ig-layout">
        <main className="ig-main" role="main">
          <article className="ig-story">
            <div className="ig-story__header">
              <span className="ig-story__eyebrow">{categoria} · Guía de viaje</span>
              <h1 className="ig-story__title">{titulo}</h1>
            </div>

            <div className="ig-story__body">
              {parrafos.length > 0 ? (
                <div className="ig-story__copy">
                  {parrafos.map((parrafo, indice) => (
                    <p
                      key={`${parrafo.slice(0, 24)}-${indice}`}
                      className={indice === 0 ? 'ig-story__lead' : undefined}
                    >
                      {parrafo}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="ig-story__empty">Esta publicación no incluye una descripción adicional.</p>
              )}
            </div>
          </article>

          {(cargandoRelacionados || postsRelacionados.length > 0) && (
            <section className="ig-related" aria-label="Publicaciones relacionadas">
              <header className="ig-related__head">
                <span className="ig-related__eyebrow">Sigue explorando</span>
                <h2>Más experiencias</h2>
              </header>

              {cargandoRelacionados ? (
                <div className="ig-related__loading">Cargando experiencias...</div>
              ) : (
                <div className="ig-related__grid">
                  {postsRelacionados.map((item) => (
                    <InstagramCard key={item.id} post={item} />
                  ))}
                </div>
              )}
            </section>
          )}
        </main>

        <aside className="ig-sidebar" aria-label="Información y reserva">
          <div className="ig-meta">
            <div className="ig-meta__item">
              <span className="ig-meta__label">Ubicación</span>
              {detalle.ubicacion && <MetaBadge Icon={IconPin}>{detalle.ubicacion}</MetaBadge>}
            </div>

            <div className="ig-meta__item">
              <span className="ig-meta__label">Fecha</span>
              {fecha && <MetaBadge Icon={IconCalendar}>{fecha}</MetaBadge>}
            </div>

            <div className="ig-meta__item">
              <span className="ig-meta__label">Formato</span>
              <MetaBadge Icon={IconLayers}>{mediaLabel} · {totalImagenes} {totalImagenes === 1 ? 'imagen' : 'imágenes'}</MetaBadge>
            </div>

            {hashtags.length > 0 && (
              <div className="ig-meta__item ig-meta__item--tags">
                <span className="ig-meta__label">Etiquetas</span>
                <HashtagList hashtags={hashtags} />
              </div>
            )}

            {detalle.permalink && (
              <a
                href={detalle.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="ig-meta__source"
              >
                <IconInstagram aria-hidden="true" /> Ver publicación original
              </a>
            )}
          </div>

          <div className="ig-cta">
            <span className="ig-cta__eyebrow">Tu próximo viaje</span>
            <h2 className="ig-cta__title">¿Quieres vivirlo?</h2>
            <p className="ig-cta__text">Cuéntanos tu idea y armamos un itinerario a tu medida.</p>
            <WhatsAppCTA titulo={titulo} />
            <p className="ig-cta__note">Atención personalizada por un asesor de viajes. Sin compromiso.</p>
          </div>
        </aside>
      </div>

      <div className="ig-mobile-cta">
        <WhatsAppCTA titulo={titulo} className="ig-cta__btn ig-cta__btn--primary" size="mobile" />
        {detalle.permalink && (
          <a
            href={detalle.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="ig-cta__btn ig-cta__btn--ghost"
          >
            <IconInstagram aria-hidden="true" /> Instagram
          </a>
        )}
      </div>
    </div>
  );
};

export default InstagramDetailView;