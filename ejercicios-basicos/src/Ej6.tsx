import { useState } from "react";

const CATALOGO_LENGUAJES: string[] = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C#",
  "PHP",
  "Go",
  "Rust",
];

function Ej6() {
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");

  const actualizarBusqueda = (evento: React.ChangeEvent<HTMLInputElement>) => {
    setTerminoBusqueda(evento.target.value);
  };

  const terminoNormalizado = terminoBusqueda.trim().toLowerCase();
  const coincidencias = CATALOGO_LENGUAJES.filter((lenguaje) =>
    lenguaje.toLowerCase().includes(terminoNormalizado)
  );

  return (
    <section>
      <input
        type="search"
        value={terminoBusqueda}
        onChange={actualizarBusqueda}
        placeholder="Buscar..."
      />
      <p>{coincidencias.length} resultados</p>
      <ul style={{ textAlign: "left", maxWidth: 320 }}>
        {coincidencias.map((lenguaje) => (
          <li key={lenguaje}>{lenguaje}</li>
        ))}
      </ul>
    </section>
  );
}

export default Ej6;