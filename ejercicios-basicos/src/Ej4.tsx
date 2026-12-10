import { useState } from "react";

function Ej4() {
  const [gradosCelsius, setGradosCelsius] = useState<string>("");

  const actualizarCelsius = (evento: React.ChangeEvent<HTMLInputElement>) => {
    setGradosCelsius(evento.target.value);
  };

  const temperaturaNumerica = gradosCelsius === "" ? 0 : Number(gradosCelsius);
  const fahrenheit = temperaturaNumerica * (9 / 5) + 32;
  const superaLimiteCalor = temperaturaNumerica > 30;

  return (
    <section>
      <input
        type="number"
        value={gradosCelsius}
        onChange={actualizarCelsius}
        placeholder="Grados Celsius"
      />
      <h2>{fahrenheit.toFixed(1)} °F</h2>
      {superaLimiteCalor && <p>Hace calor</p>}
    </section>
  );
}

export default Ej4;