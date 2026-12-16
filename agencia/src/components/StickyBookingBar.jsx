import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createReserva } from "../backend/supabase_client";
import "../styles/stickyBookingBar.css";

const RESERVA_INICIAL = {
  nombre: "",
  email: "",
  telefono: "",
  fecha_viaje: "",
  pasajeros: 1,
  comentarios: "",
};

const StickyBookingBar = ({ user, detalle }) => {
  const [form, setForm] = useState(RESERVA_INICIAL);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [enviada, setEnviada] = useState(false);

  useEffect(() => {
    if (user?.email) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm((prev) => ({ ...prev, email: user.email }));
    }
  }, [user?.email]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleNumberChange = (e) => {
    setForm((prev) => ({ ...prev, pasajeros: Number(e.target.value) || 1 }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setMsg("Debes iniciar sesión para enviar una solicitud.");
      return;
    }
    setLoading(true);
    setMsg(null);
    const result = await createReserva({
      user_id: user.id,
      nombre: form.nombre,
      email: form.email,
      telefono: form.telefono,
      paquete_id: detalle.id || null,
      paquete_nombre: detalle.title,
      fecha_viaje: form.fecha_viaje || null,
      pasajeros: Number(form.pasajeros) || 1,
      comentarios: form.comentarios,
    });
    setLoading(false);
    if (result) {
      setEnviada(true);
      setForm(RESERVA_INICIAL);
    } else {
      setMsg("Error al enviar la solicitud. Intenta de nuevo o escríbenos por WhatsApp.");
    }
  };

  const waText = encodeURIComponent(`Hola, quiero información sobre el paquete: ${detalle.title}`);
  const waLink = `https://wa.me/584142783669?text=${waText}`;

  return (
    <aside className="booking-bar">
      <div className="booking-bar__top">
        <span className="booking-bar__eyebrow">Reserva tu lugar</span>
        <h3 className="booking-bar__title">Solicitar información</h3>
        <p className="booking-bar__text">
          Completa tus datos y un asesor te contactará sin costo.
        </p>
        <ul className="booking-bar__trust">
          <li>Sin cargo inmediato</li>
          <li>Asesor dedicado</li>
          <li>Respuesta en 24 h</li>
        </ul>
      </div>

      {!user ? (
        <div className="booking-bar__login">
          <p className="booking-bar__login-text">
            Para enviar una solicitud de reserva debes tener una cuenta.
          </p>
          <div className="booking-bar__actions">
            <Link to="/login" className="booking-bar__btn booking-bar__btn--primary">Iniciar sesión</Link>
            <Link to="/registro" className="booking-bar__btn booking-bar__btn--secondary">Crear cuenta</Link>
          </div>
          <a href={waLink} className="booking-bar__btn booking-bar__btn--wa" target="_blank" rel="noopener noreferrer">
            💬 Escribir por WhatsApp
          </a>
        </div>
      ) : enviada ? (
        <div className="booking-bar__success" role="status" aria-live="polite">
          <span className="booking-bar__success-icon" aria-hidden="true">✓</span>
          <div>
            <strong>¡Solicitud enviada!</strong>
            <p>Nos comunicaremos contigo en las próximas horas.</p>
            <a href={waLink} className="booking-bar__whatsapp" target="_blank" rel="noopener noreferrer">
              💬 Escribir por WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <form className="booking-bar__form" onSubmit={handleSubmit}>
          <div className="booking-bar__field">
            <label htmlFor="bb-nombre">Nombre completo *</label>
            <input
              id="bb-nombre"
              type="text"
              value={form.nombre}
              onChange={handleChange("nombre")}
              placeholder="Tu nombre"
              autoComplete="name"
              required
              maxLength={100}
            />
          </div>

          <div className="booking-bar__field">
            <label htmlFor="bb-email">Correo electrónico *</label>
            <input
              id="bb-email"
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              placeholder="tu@correo.com"
              autoComplete="email"
              required
              maxLength={120}
            />
          </div>

          <div className="booking-bar__field">
            <label htmlFor="bb-telefono">Teléfono</label>
            <input
              id="bb-telefono"
              type="tel"
              value={form.telefono}
              onChange={handleChange("telefono")}
              placeholder="+58 412 000 0000"
              autoComplete="tel"
              maxLength={30}
            />
          </div>

          <div className="booking-bar__row">
            <div className="booking-bar__field">
              <label htmlFor="bb-fecha">Fecha estimada</label>
              <input
                id="bb-fecha"
                type="date"
                value={form.fecha_viaje}
                onChange={handleChange("fecha_viaje")}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="booking-bar__field booking-bar__field--narrow">
              <label htmlFor="bb-pasajeros">Pasajeros</label>
              <input
                id="bb-pasajeros"
                type="number"
                min="1"
                max="50"
                value={form.pasajeros}
                onChange={handleNumberChange}
              />
            </div>
          </div>

          <div className="booking-bar__field">
            <label htmlFor="bb-comentarios">Comentarios</label>
            <textarea
              id="bb-comentarios"
              value={form.comentarios}
              onChange={handleChange("comentarios")}
              placeholder="¿Tienes preferencias, alergias...?"
              rows={3}
              maxLength={500}
            />
          </div>

          {msg && <p className="booking-bar__error" role="alert">{msg}</p>}

          <button type="submit" className="booking-bar__btn booking-bar__btn--primary" disabled={loading}>
            {loading ? "Enviando..." : "Enviar solicitud"}
          </button>

          <a href={waLink} className="booking-bar__btn booking-bar__btn--wa" target="_blank" rel="noopener noreferrer">
            💬 WhatsApp
          </a>

          <p className="booking-bar__privacy">
            Tus datos solo se usan para gestionar esta solicitud.
          </p>
        </form>
      )}
    </aside>
  );
};

export default StickyBookingBar;
