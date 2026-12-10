import Ej1 from "./Ej1";
import Ej2 from "./Ej2";
import Ej3 from "./Ej3";
import Ej4 from "./Ej4";
import Ej5 from "./Ej5";
import Ej6 from "./Ej6";
import Ej7 from "./Ej7";

interface EjercicioItem {
  id: string;
  titulo: string;
  componente: React.ReactNode;
}

const EJERCICIOS: EjercicioItem[] = [
  { id: "ej1", titulo: "Ejercicio 1 - Tarjetas de producto y stock", componente: <Ej1 /> },
  { id: "ej2", titulo: "Ejercicio 2 - Contador con límites", componente: <Ej2 /> },
  { id: "ej3", titulo: "Ejercicio 3 - Pregunta y respuesta desplegable", componente: <Ej3 /> },
  { id: "ej4", titulo: "Ejercicio 4 - Conversor Celsius a Fahrenheit", componente: <Ej4 /> },
  { id: "ej5", titulo: "Ejercicio 5 - Lista de compras", componente: <Ej5 /> },
  { id: "ej6", titulo: "Ejercicio 6 - Buscador de lenguajes", componente: <Ej6 /> },
  { id: "ej7", titulo: "Ejercicio 7 - Props tipadas y prop opcional", componente: <Ej7 /> },
];

function App() {
  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1>Ejercicios Básicos - React + TypeScript</h1>
      {EJERCICIOS.map((ej) => (
        <section key={ej.id} style={{ marginBottom: 32, paddingBottom: 20, borderBottom: "1px solid #e2e8f0" }}>
          <h2>{ej.titulo}</h2>
          {ej.componente}
        </section>
      ))}
    </main>
  );
}

export default App;