interface DatosProducto {
  nombre: string;
  precio: number;
  stock: number;
}

function Producto({ nombre, precio, stock }: DatosProducto) {
  const textoStock = stock === 0 ? "Sin stock" : `Stock: ${stock} unidades`;

  return (
    <article
      style={{
        border: "1px solid #cbd5e1",
        borderRadius: 12,
        padding: 14,
        margin: 8,
        backgroundColor: "#f8fafc",
        minWidth: 160,
      }}
    >
      <h3>{nombre}</h3>
      <p>${precio}</p>
      <p>{textoStock}</p>
    </article>
  );
}

function Ej1() {
  return (
    <section style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
      <Producto nombre="Auriculares" precio={52000} stock={8} />
      <Producto nombre="Webcam" precio={29000} stock={0} />
      <Producto nombre="Notebook" precio={850000} stock={4} />
    </section>
  );
}

export default Ej1;