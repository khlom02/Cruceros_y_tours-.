import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import SEO from './SEO.jsx';
import "../styles/detalles.css";
import "../styles/card-base.css";
import { fetchProductById, fetchSpecialServiceByKey } from "../backend/supabase_client";
import { useAuth } from "../contexts/AuthContext";
import ProductHero from "./ProductHero.jsx";
import AnchorNav from "./AnchorNav.jsx";
import InfoSection from "./InfoSection.jsx";
import Timeline from "./Timeline.jsx";
import Rooms from "./rooms.jsx";
import StickyBookingBar from "./StickyBookingBar.jsx";
import MobileStickyBar from "./MobileStickyBar.jsx";
import AlojamientoCard from "./AlojamientoCard.jsx";
import AlojamientoGrid from "./AlojamientoGrid.jsx";
import InstagramDetailView from "./InstagramDetailView.jsx";
import "../styles/instagramDetailView.css";

const normalizeDetalle = (data) => {
    if (!data) return null;

    const dbGallery = Array.isArray(data.gallery) ? data.gallery : [];
    const mainImage = data.imagen || data.imagen_url;
    const gallery = mainImage
      ? [mainImage, ...dbGallery]
      : dbGallery; 

    return {
        id: data.id,
        categoriaNombre: data.categoria_nombre || "",
        title: data.titulo || data.title || "",
        location: data.ubicacion || data.location || "",
        rating: data.rating ?? null,
        reviews: data.cantidad_reviews ?? data.reviews ?? null,
        description: data.descripcion || data.description || "",
        amenities: Array.isArray(data.amenities) ? data.amenities.map(a => a.nombre || a) : [],
        highlights: Array.isArray(data.highlights) ? data.highlights : [],
        facilities: Array.isArray(data.amenities) ? data.amenities.map(a => `${a.icono_emoji || '•'} ${a.nombre || a}`) : [],
        rooms: Array.isArray(data.rooms) ? data.rooms : [],
        anosServicio: data.detalles_crucero?.anos_servicio ?? data.anos_servicio ?? null,
        pasajerosMax: data.detalles_crucero?.pasajeros_max ?? data.pasajeros_max ?? null,
        tripulantes: data.detalles_crucero?.tripulantes ?? null,
        ratioEspacio: data.detalles_crucero?.ratio_espacio ?? data.ratio_espacio ?? null,
        ratioServicio: data.detalles_crucero?.ratio_servicio ?? data.ratio_servicio ?? null,
        cabinaSingle: data.detalles_crucero?.cabina_single ?? data.cabina_single ?? false,
        viajandoConNinos: data.detalles_crucero?.viajando_con_ninos ?? data.viajando_con_ninos ?? false,
        gallery,
        itinerarios: Array.isArray(data.itinerarios) ? data.itinerarios : [],
        alojamientos: Array.isArray(data.alojamientos) ? data.alojamientos : [],
    };
};

const serviceTypes = ["tren", "auto", "asistencia"];

const normalizeServiceDetalle = (data) => {
    if (!data) return null;

    const dbGallery = Array.isArray(data.gallery) ? data.gallery : [];
    const mainImage = data.imagen_url;
    const gallery = mainImage
      ? [mainImage, ...dbGallery]
      : dbGallery;

    return {
        id: data.id,
        tipo: data.tipo || "",
        title: data.nombre || data.title || "",
        location: data.ubicacion || data.location || "",
        rating: data.rating ?? null,
        reviews: data.reviews ?? null,
        description: data.descripcion || data.description || "",
        amenities: Array.isArray(data.amenities) ? data.amenities : [],
        highlights: Array.isArray(data.highlights) ? data.highlights : [],
        facilities: Array.isArray(data.facilities) ? data.facilities : [],
        serviceInfo: Array.isArray(data.serviceInfo)
            ? data.serviceInfo
            : Array.isArray(data.service_info)
                ? data.service_info
                : [],
        gallery,
    };
};

const Detalles = () => {
    const [searchParams] = useSearchParams();
    const detalleId = searchParams.get("id");
    const detalleTipo = searchParams.get("tipo");
    const isSpecialService = serviceTypes.includes(detalleTipo);
    const isInstagramPost = detalleId?.startsWith('ig_');
    const [detalle, setDetalle] = useState(null);
    const [postInstagram, setPostInstagram] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { user } = useAuth();

    useEffect(() => {
        const header = document.querySelector(".site-header");
        if (!header) return;

        const actualizarOffset = () => {
            document.documentElement.style.setProperty(
                "--detail-header-offset",
                `${header.offsetHeight}px`
            );
        };

        actualizarOffset();

        if (typeof ResizeObserver === "undefined") {
            window.addEventListener("resize", actualizarOffset);
            return () => window.removeEventListener("resize", actualizarOffset);
        }

        const observer = new ResizeObserver(actualizarOffset);
        observer.observe(header);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        let mounted = true;

        const load = async () => {
            if (!detalleId && !isSpecialService && !isInstagramPost) {
                if (!mounted) return;
                setDetalle(null);
                setError("Selecciona una experiencia para ver sus detalles.");
                setLoading(false);
                return;
            }

            // Instagram posts se cargan via API directa
            if (isInstagramPost) {
                setLoading(true);
                setError("");
                try {
                    const igId = detalleId.replace('ig_', '');
                    const respuesta = await fetch(`/api/instagram?seccion=todos&id=${igId}`);
                    const cuerpo = await respuesta.json();
                    const post = (cuerpo.posts || []).find(p => p.id === igId);
                    if (post && mounted) {
                        setPostInstagram(post);
                        setLoading(false);
                        return;
                    }
                    if (mounted) {
                        setError("No se encontró la publicación de Instagram.");
                        setLoading(false);
                    }
                } catch {
                    if (mounted) {
                        setError("Error al cargar la publicación.");
                        setLoading(false);
                    }
                }
                return;
            }

            setLoading(true);
            setError("");

            const data = isSpecialService
                ? await fetchSpecialServiceByKey({ id: detalleId, tipo: detalleTipo })
                : await fetchProductById(detalleId);

            if (!mounted) return;

            if (!data) {
                setDetalle(null);
                setError("No se encontró el detalle solicitado en la base de datos.");
                setLoading(false);
                return;
            }

            const normalized = isSpecialService
                ? normalizeServiceDetalle(data)
                : normalizeDetalle(data);

            if (mounted) {
                setDetalle(normalized);
                setLoading(false);
            }
        };

        load();

        return () => { mounted = false; };
    }, [detalleId, detalleTipo, isSpecialService, isInstagramPost]);

    if (loading) {
        return (
            <div className="detalles-page">
                <div className="detalles-shell">
                    <div className="detalles-state detalles-state--loading" role="status" aria-live="polite">
                        <span className="detalles-state__spinner" aria-hidden="true" />
                        <p>Preparando tu experiencia...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="detalles-page">
                <div className="detalles-shell">
                    <div className="detalles-state" role="alert">
                        <span className="detalles-state__icon" aria-hidden="true">✦</span>
                        <p>{error}</p>
                        <Link to="/" className="detalles-state__link">Volver al inicio</Link>
                    </div>
                </div>
            </div>
        );
    }

    // Instagram post detail view
    if (isInstagramPost && postInstagram) {
        return (
            <>
                <SEO
                    title={postInstagram.caption?.split('\n')[0]?.split('#')[0]?.trim() || 'Experiencia Instagram'}
                    description={(postInstagram.caption || "").substring(0, 160)}
                    canonical={`/detalles?id=${detalleId}`}
                    image={postInstagram.media_urls?.[0]}
                />
                <div className="detalles-page detalles-page--instagram">
                    <InstagramDetailView key={postInstagram.id} post={postInstagram} />
                </div>
            </>
        );
    }

    if (!detalle) {
        return (
            <div className="detalles-page">
                <div className="detalles-shell">
                    <div className="detalles-state">No hay informacion disponible.</div>
                </div>
            </div>
        );
    }

    const catName = detalle.categoriaNombre?.toLowerCase() || "";
    const isDestino = catName.includes("destinos nacionales") || catName.includes("destinos internacionales");

    const hasRooms = detalle.rooms?.length > 0 || isSpecialService;
    const hasItinerarios = detalle.itinerarios?.length > 0;
    const hasFacilities = detalle.facilities?.length > 0;
    const hasAlojamientos = detalle.alojamientos?.length > 0;

    const visibleSections = {
        "seccion-info": true,
        "seccion-cabinas": hasRooms,
        "seccion-itinerario": hasItinerarios,
        "seccion-instalaciones": hasFacilities,
    };

    const heroImage = detalle.gallery?.[0];

    return (
        <>
            <SEO
                title={detalle.title}
                description={(detalle.description || "").substring(0, 160) || `Información detallada sobre ${detalle.title}.`}
                canonical={`/detalles?id=${detalleId}${detalleTipo ? `&tipo=${detalleTipo}` : ''}`}
                image={detalle?.gallery?.[0] || undefined}
            />
            <div className={`detalles-page${isDestino ? ' detalles-page--destino' : ''}`}>
                <div className="detalles-shell">

                    {isDestino ? (
                        <>
                            <nav className="detalles-breadcrumb" aria-label="Migas de pan">
                                <Link to="/">Inicio</Link>
                                <span aria-hidden="true">/</span>
                                <Link to="/destinos">Destinos</Link>
                                <span aria-hidden="true">/</span>
                                <span aria-current="page">{detalle.title}</span>
                            </nav>

                            <section className="detalles-destino-hero">
                                {heroImage && (
                                    <img
                                        className="detalles-destino-hero__img"
                                        src={heroImage}
                                        alt={`${detalle.title} — imagen principal`}
                                        loading="eager"
                                        decoding="async"
                                    />
                                )}
                                <div className="detalles-destino-hero__overlay" />
                                <div className="detalles-destino-hero__content">
                                    <span className="detalles-eyebrow">Destino</span>
                                    <h1 className="detalles-destino-titulo">{detalle.title}</h1>
                                    {detalle.description && (
                                        <p className="detalles-destino-desc">{detalle.description}</p>
                                    )}
                                    {(hasAlojamientos || detalle.location) && (
                                        <div className="detalles-destino-meta">
                                            {hasAlojamientos && (
                                                <span>
                                                    {detalle.alojamientos.length} {detalle.alojamientos.length === 1 ? "alojamiento" : "alojamientos"}
                                                </span>
                                            )}
                                            {detalle.location && <span>{detalle.location}</span>}
                                        </div>
                                    )}
                                </div>
                            </section>

                            <section className="detalles-destino-list">
                                <header className="detalles-section-head">
                                    <span className="detalles-eyebrow">Dónde dormir</span>
                                    <h2>Alojamientos disponibles</h2>
                                    <p>Opciones seleccionadas para completar tu viaje con comodidad.</p>
                                </header>

                                {hasAlojamientos ? (
                                    <AlojamientoGrid>
                                        {detalle.alojamientos.map((alo) => (
                                            <AlojamientoCard key={alo.id} alojamiento={alo} />
                                        ))}
                                    </AlojamientoGrid>
                                ) : (
                                    <div className="detalles-state">
                                        No hay opciones de alojamiento disponibles para este destino.
                                    </div>
                                )}
                            </section>
                        </>
                    ) : (
                        <>
                            <nav className="detalles-breadcrumb" aria-label="Migas de pan">
                                <Link to="/">Inicio</Link>
                                <span aria-hidden="true">/</span>
                                <span aria-current="page">{detalle.title}</span>
                            </nav>

                            <ProductHero detalle={detalle} />
                            <AnchorNav visibleSections={visibleSections} />
                            <div className="detalles-grid">
                                <div className="detalles-content">
                                    <InfoSection
                                        detalle={detalle}
                                        detalleTipo={detalleTipo}
                                        isSpecialService={isSpecialService}
                                    />

                                    {hasRooms && (
                                        <div id="seccion-cabinas" className="detalles-section">
                                            <Rooms
                                                serviceType={isSpecialService ? detalleTipo : ""}
                                                rooms={!isSpecialService ? detalle.rooms : undefined}
                                                title={
                                                    isSpecialService
                                                        ? "Nuestros socios"
                                                        : detalle.rooms?.length > 0
                                                            ? "Cabinas y opciones disponibles"
                                                            : ""
                                                }
                                                subtitle={
                                                    isSpecialService
                                                        ? "Selecciona la alternativa que mejor se ajuste a tu plan."
                                                        : detalle.rooms?.length > 0
                                                            ? "Elige la opcion que mejor se adapte a tu viaje."
                                                            : ""
                                                }
                                            />
                                        </div>
                                    )}

                                    {hasItinerarios && (
                                        <div id="seccion-itinerario">
                                            <Timeline itinerarios={detalle.itinerarios} />
                                        </div>
                                    )}

                                    {hasFacilities && (
                                        <section id="seccion-instalaciones" className="detalles-section">
                                            <header className="detalles-section-head">
                                                <span className="detalles-eyebrow">A bordo</span>
                                                <h2>Instalaciones</h2>
                                            </header>
                                            <div className="detalles-facilities">
                                                {detalle.facilities.map((facility, index) => (
                                                    <div
                                                        key={`${detalle.id}-facility-${index}`}
                                                        className="detalles-facility"
                                                    >
                                                        {facility}
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    )}
                                </div>

                                <div className="detalles-sidebar">
                                    <div id="seccion-reserva">
                                        <StickyBookingBar user={user} detalle={detalle} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                </div>
            </div>
            {!isDestino && <MobileStickyBar detalle={detalle} />}
        </>
    );
};

export default Detalles;
