import Link from 'next/link';

// 404 global: rutas que no existen en la app.
export default function NotFound() {
  return (
    <div className="aviso">
      <p className="mono suave">ERROR 404</p>
      <h1>Señal perdida</h1>
      <p className="suave">Esta página no está en ninguna órbita conocida.</p>
      <Link href="/" className="boton">
        Volver al centro de control
      </Link>
    </div>
  );
}
