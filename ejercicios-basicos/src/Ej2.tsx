import { useState } from "react";

const MIN_CUENTA = 0;
const MAX_CUENTA = 10;

function Ej2() {
  const [cuenta, setCuenta] = useState<number>(MIN_CUENTA);

  const decrementar = () => {
    setCuenta((prev) => (prev > MIN_CUENTA ? prev - 1 : prev));
  };

  const incrementar = () => {
    setCuenta((prev) => (prev < MAX_CUENTA ? prev + 1 : prev));
  };

  const resetear = () => {
    setCuenta(MIN_CUENTA);
  };

  return (
    <main>
      <h2>{cuenta}</h2>
      <button type="button" onClick={decrementar} disabled={cuenta <= MIN_CUENTA}>
        -
      </button>
      <button type="button" onClick={incrementar} disabled={cuenta >= MAX_CUENTA}>
        +
      </button>
      <button type="button" onClick={resetear}>
        Reiniciar
      </button>
      {cuenta === MAX_CUENTA && <p>Llegaste al máximo</p>}
    </main>
  );
}

export default Ej2;