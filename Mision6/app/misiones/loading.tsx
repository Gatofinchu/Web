// Se muestra mientras el servidor resuelve los datos (streaming con Suspense).
export default function Cargando() {
  return (
    <div aria-busy="true" aria-label="Cargando misiones">
      <h1>Misiones</h1>
      <div className="rejilla" style={{ marginTop: '2rem' }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="esqueleto" />
        ))}
      </div>
    </div>
  );
}
