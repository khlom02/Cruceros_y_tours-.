import React from "react";
import "../styles/detalles_navieras.css";

const IconClock = () => (
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const IconUsers = () => (
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <circle cx="8" cy="10" r="3" />
    <circle cx="16" cy="10" r="3" />
    <path d="M3 20c1-3 4-4 5-4" />
    <path d="M21 20c-1-3-4-4-5-4" />
  </svg>
);

const IconCrew = () => (
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <circle cx="12" cy="9" r="3" />
    <path d="M5 20c1.5-3.5 4.5-5 7-5s5.5 1.5 7 5" />
  </svg>
);

const IconRatio = () => (
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <path d="M4 12h16" />
    <path d="M4 6h16" />
    <path d="M4 18h16" />
  </svg>
);

const IconStar = () => (
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <path d="M12 4l2.5 5 5.5.8-4 3.9.9 5.5L12 16l-4.9 2.2.9-5.5-4-3.9 5.5-.8z" />
  </svg>
);

const IconCheck = () => (
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12l2.5 2.5L16 9" />
  </svg>
);

const DetallesNavieras = ({
    anosServicio,
    pasajerosMax,
    tripulantes,
    ratioEspacio,
    ratioServicio,
    cabinaSingle,
    viajandoConNinos,
}) => {
    const tieneValor = (valor) => valor !== null && valor !== undefined && valor !== "";

    const datos = [
        { valor: anosServicio, etiqueta: "años en servicio", Icono: IconClock },
        { valor: pasajerosMax, etiqueta: "pasajeros máx.", Icono: IconUsers },
        { valor: tripulantes, etiqueta: "tripulantes", Icono: IconCrew },
        { valor: ratioEspacio, etiqueta: "ratio espacio", Icono: IconRatio },
        { valor: ratioServicio, etiqueta: "ratio servicio", Icono: IconStar },
    ].filter((dato) => tieneValor(dato.valor));

    const comodidades = [
        { activo: cabinaSingle, etiqueta: "Cabina single" },
        { activo: viajandoConNinos, etiqueta: "Viajando con niños" },
    ].filter((comodidad) => comodidad.activo);

    if (datos.length === 0 && comodidades.length === 0) return null;

    return (
        <section className="detalles-navieras" aria-label="Datos de la naviera">
            <div className="detalles-navieras__row">
                {datos.map(({ valor, etiqueta, Icono }) => (
                    <div key={etiqueta} className="detalles-navieras__item">
                        <span className="detalles-navieras__icon" aria-hidden="true">
                            {React.createElement(Icono)}
                        </span>
                        <span className="detalles-navieras__text">
                            <span className="detalles-navieras__value">{valor}</span>
                            <span className="detalles-navieras__label">{etiqueta}</span>
                        </span>
                    </div>
                ))}
            </div>

            {comodidades.length > 0 && (
                <div className="detalles-navieras__row detalles-navieras__row--flags">
                    {comodidades.map(({ etiqueta }) => (
                        <div key={etiqueta} className="detalles-navieras__item detalles-navieras__item--flag">
                            <span className="detalles-navieras__icon detalles-navieras__icon--ok" aria-hidden="true">
                                <IconCheck />
                            </span>
                            <span className="detalles-navieras__text">
                                <span className="detalles-navieras__label">{etiqueta}</span>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

export default DetallesNavieras;
