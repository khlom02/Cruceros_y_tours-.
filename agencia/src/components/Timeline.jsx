import "../styles/timeline.css";

const groupByDay = (itinerarios) => {
  const map = {};
  for (const item of itinerarios) {
    if (!map[item.dia]) map[item.dia] = [];
    map[item.dia].push(item);
  }
  return map;
};

const Timeline = ({ itinerarios }) => {
  if (!itinerarios || itinerarios.length === 0) return null;

  const byDay = groupByDay(itinerarios);
  const dias = Object.keys(byDay).sort((a, b) => Number(a) - Number(b));

  return (
    <section className="detalles-section timeline-section">
      <header className="detalles-section-head">
        <span className="detalles-eyebrow">Paso a paso</span>
        <h2>Itinerario</h2>
      </header>

      <div className="timeline">
        {dias.map((dia) => {
          const items = byDay[dia];
          return (
            <div key={dia} className="timeline__day">
              <div className="timeline__day-marker" aria-hidden="true">
                <span className="timeline__day-number">{String(dia).padStart(2, "0")}</span>
                <span className="timeline__day-label">Día</span>
              </div>

              <div className="timeline__day-body">
                <h3 className="timeline__day-title">Día {dia}</h3>
                <div className="timeline__events">
                  {items.map((item, index) => {
                    const isLast = index === items.length - 1 && dia === dias[dias.length - 1];
                    return (
                      <article key={item.id} className="timeline-event">
                        <div className="timeline-event__dot-col" aria-hidden="true">
                          <span className="timeline-event__dot" />
                          {!isLast && <span className="timeline-event__connector" />}
                        </div>

                        <div className="timeline-event__content">
                          <div className="timeline-event__head">
                            <h4 className="timeline-event__title">{item.titulo}</h4>
                            {item.categoria && (
                              <span className="timeline-event__badge">{item.categoria}</span>
                            )}
                          </div>
                          {item.descripcion && (
                            <p className="timeline-event__desc">{item.descripcion}</p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Timeline;
