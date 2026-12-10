import { useState } from "react";

function Ej3() {
  const [mostrarRespuesta, setMostrarRespuesta] = useState<boolean>(false);

  const alternarRespuesta = () => {
    setMostrarRespuesta((prev) => !prev);
  };

  return (
    <article
      style={{
        border: "1px solid #cbd5e1",
        borderRadius: 12,
        padding: 14,
        backgroundColor: "#f8fafc",
        maxWidth: 420,
      }}
    >
      <h3>¿Qué es JSX?</h3>
      <button type="button" onClick={alternarRespuesta}>
        {mostrarRespuesta ? "Ocultar respuesta" : "Mostrar respuesta"}
      </button>
      {mostrarRespuesta && (
        <p>
          Una sintaxis que permite escribir estructura parecida a HTML dentro de
          JavaScript. Se transforma en llamadas a funciones de React.
        </p>
      )}
    </article>
  );
}

export default Ej3;