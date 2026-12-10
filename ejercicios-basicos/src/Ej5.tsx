import { useState } from "react";

interface ItemCompra {
  id: string;
  nombre: string;
}

function Ej5() {
  const [entrada, setEntrada] = useState<string>("");
  const [listaCompras, setListaCompras] = useState<ItemCompra[]>([]);

  const agregarProducto = () => {
    const nombreLimpio = entrada.trim();
    if (!nombreLimpio) return;

    const nuevoItem: ItemCompra = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nombre: nombreLimpio,
    };

    setListaCompras((prev) => [...prev, nuevoItem]);
    setEntrada("");
  };

  const manejarEnvio = (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    agregarProducto();
  };

  const quitarProducto = (idAEliminar: string) => {
    setListaCompras((prev) => prev.filter((item) => item.id !== idAEliminar));
  };

  return (
    <section>
      <form onSubmit={manejarEnvio}>
        <input
          type="text"
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          placeholder="Ej: yerba"
        />
        <button type="submit">Agregar</button>
      </form>

      {listaCompras.length === 0 ? (
        <p>No hay nada para comprar</p>
      ) : (
        <ul style={{ textAlign: "left", maxWidth: 360 }}>
          {listaCompras.map((item) => (
            <li key={item.id}>
              <span>{item.nombre} </span>
              <button type="button" onClick={() => quitarProducto(item.id)}>
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Ej5;