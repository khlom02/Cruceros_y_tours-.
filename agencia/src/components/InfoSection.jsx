import { useMemo } from "react";
import "../styles/infoSection.css";
import DetallesNavieras from "./detalles_navieras.jsx";

const sanitizeText = (text = "") =>
  text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const InfoSection = ({ detalle, detalleTipo, isSpecialService }) => {
  const hasHighlights = detalle.highlights && detalle.highlights.length > 0;
  const hasAmenities = detalle.amenities && detalle.amenities.length > 0;
  const hasDescription = !!detalle.description;
  const hasServiceInfo = isSpecialService && detalle.serviceInfo && detalle.serviceInfo.length > 0;

  const isEmpty = !hasHighlights && !hasAmenities && !hasDescription && !hasServiceInfo && detalleTipo !== "crucero";

  const cleanDescription = useMemo(() => sanitizeText(detalle.description), [detalle.description]);

  if (isEmpty) return null;

  return (
    <section id="seccion-info" className="info-section">
      <header className="detalles-section-head">
        <span className="detalles-eyebrow">Todo lo que incluye</span>
        <h2>Información del viaje</h2>
      </header>

      {hasDescription && (
        <div className="info-section__intro">
          <p style={{ whiteSpace: 'pre-line' }}>{cleanDescription}</p>
        </div>
      )}

      <div className="info-section__grid">
        {hasHighlights && (
          <div className="info-section__card">
            <h3 className="info-section__card-title">Destacados</h3>
            <ul className="info-section__list">
              {detalle.highlights.map((item, i) => (
                <li key={`highlight-${i}`} className="info-section__list-item">
                  <span className="info-section__mark" aria-hidden="true">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {hasAmenities && (
          <div className="info-section__card">
            <h3 className="info-section__card-title">Servicios incluidos</h3>
            <ul className="info-section__chips">
              {detalle.amenities.map((item, i) => (
                <li key={`amenity-${i}`} className="info-section__chip">
                  <span aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {hasServiceInfo && (
          <div className="info-section__card">
            <h3 className="info-section__card-title">Información del servicio</h3>
            <ul className="info-section__list">
              {detalle.serviceInfo.map((item, i) => (
                <li key={`service-${i}`} className="info-section__list-item">
                  <span className="info-section__mark" aria-hidden="true">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {detalleTipo === "crucero" && (
        <div className="info-section__naviera">
          <DetallesNavieras
            anosServicio={detalle.anosServicio}
            pasajerosMax={detalle.pasajerosMax}
            tripulantes={detalle.tripulantes}
            ratioEspacio={detalle.ratioEspacio}
            ratioServicio={detalle.ratioServicio}
            cabinaSingle={detalle.cabinaSingle}
            viajandoConNinos={detalle.viajandoConNinos}
          />
        </div>
      )}
    </section>
  );
};

export default InfoSection;
