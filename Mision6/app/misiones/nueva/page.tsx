import type { Metadata } from 'next';
import FormularioMision from '@/components/FormularioMision';

export const metadata: Metadata = { title: 'Nueva misión' };

// La página es Server Component y solo el formulario (que necesita eventos) es cliente.
// Es una ruta fija: tiene prioridad sobre /misiones/[slug].
export default function NuevaMisionPage() {
  return (
    <>
      <h1>Nueva misión</h1>
      <p className="suave" style={{ margin: '1rem 0 2rem' }}>
        Registra una misión en el catálogo. Los datos se guardan en memoria mientras el servidor esté encendido.
      </p>
      <FormularioMision />
    </>
  );
}
