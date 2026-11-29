import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import useTitle from "../useTitle";

const VOLUNTEER_STEPS = [
  {
    to: "/perfil-voluntario",
    title: "Completa tu perfil",
    text: "Tu código postal, tus habilidades y la distancia máxima que puedes desplazarte.",
  },
  {
    to: "/disponibilidad",
    title: "Indica tu disponibilidad",
    text: "Las franjas de fecha y hora en las que puedes colaborar.",
  },
  {
    to: "/necesidades-compatibles",
    title: "Mira dónde ayudar",
    text: "Necesidades abiertas que encajan contigo, con el motivo de la compatibilidad. Tú decides si te apuntas.",
  },
  {
    to: "/mis-participaciones",
    title: "Consulta tus participaciones",
    text: "Estado de tus participaciones y la información para acudir.",
  },
];

const ORGANIZATION_STEPS = [
  {
    to: "/perfil-organizacion",
    title: "Datos de tu organización",
    text: "Nombre, ubicación y teléfono de contacto que verán los voluntarios que acepten.",
  },
  {
    to: "/necesidades",
    title: "Mis necesidades",
    text: "Publica nuevas necesidades, edítalas, consulta cuántos voluntarios compatibles hay y quiénes han aceptado.",
  },
];

function Steps({ steps }) {
  return (
    <div className="home-grid">
      {steps.map((s, i) => (
        <Link key={s.to} to={s.to} className="tile">
          <span className="tile-number">{i + 1}</span>
          <strong>{s.title}</strong>
          <span className="muted">{s.text}</span>
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  useTitle("Inicio");
  const { user } = useAuth();

  if (user.role === "volunteer") {
    return (
      <>
        <h1>Hola, {user.username}</h1>
        <p className="hint">
          Estos son los pasos para colaborar. Tus datos de contacto solo se muestran a una
          organización si tú aceptas participar en una de sus necesidades.
        </p>
        <Steps steps={VOLUNTEER_STEPS} />
      </>
    );
  }

  if (user.role === "organization") {
    return (
      <>
        <h1>Hola, {user.username}</h1>
        <p className="hint">
          Publica las necesidades de voluntariado de tu organización. Los voluntarios deciden si
          se apuntan: tú ves cuántos son compatibles y, de los que aceptan, su identidad y su
          contacto. Para publicar necesidades, un administrador debe haber verificado tu
          organización.
        </p>
        <Steps steps={ORGANIZATION_STEPS} />
      </>
    );
  }

  return (
    <>
      <h1>Administración</h1>
      <p>
        La gestión de usuarios, necesidades, participaciones y del catálogo de habilidades se
        realiza en el <a href="http://localhost:8000/admin/">panel de administración</a>.
      </p>
    </>
  );
}