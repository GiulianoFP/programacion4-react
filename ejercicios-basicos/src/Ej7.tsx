interface ItemTiendaProps {
  nombre: string;
  precio: number;
  stock: number;
  oferta?: boolean;
}

function ItemTienda({ nombre, precio, stock, oferta = false }: ItemTiendaProps) {
  const etiquetaStock = stock === 0 ? "Sin stock" : `Stock: ${stock}`;

  return (
    <article
      style={{
        border: "1px solid #cbd5e1",
        borderRadius: 12,
        padding: 14,
        margin: 8,
        backgroundColor: "#f8fafc",
        minWidth: 170,
      }}
    >
      <h3>{nombre}</h3>
      {oferta && <strong>¡Oferta!</strong>}
      <p>${precio}</p>
      <p>{etiquetaStock}</p>
    </article>
  );
}

function Ej7() {
  return (
    <section style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
      <ItemTienda nombre="Silla ergonómica" precio={195000} stock={6} oferta />
      <ItemTienda nombre="Hub USB" precio={24000} stock={0} />
    </section>
  );
}

export default Ej7;