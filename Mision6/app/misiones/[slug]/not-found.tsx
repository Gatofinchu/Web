import Link from 'next/link';

// Se muestra cuando la ficha llama a notFound(): la misión no existe (o se eliminó).
export default function MisionNoEncontrada() {
  return (
    <div className="aviso">
      <p className="mono suave">MISIÓN NO ENCONTRADA</p>
      <h1>Esa misión no figura en el catálogo</h1>
      <p className="suave">Puede que se haya eliminado o que la dirección esté mal escrita.</p>
      <Link href="/misiones" className="boton">
        Ver todas las misiones
      </Link>
    </div>
  );
}
