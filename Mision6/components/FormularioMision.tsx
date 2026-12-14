'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { DESTINOS, ESTADOS, ETIQUETA_ESTADO, type Mision } from '@/lib/misiones';

// Client Component: formulario controlado por el navegador que hace POST a la API propia.
export default function FormularioMision() {
  const router = useRouter();
  const [errores, setErrores] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    setErrores([]);
    setEnviando(true);

    try {
      const respuesta = await fetch('/api/misiones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(datos)),
      });

      if (respuesta.status === 201) {
        const creada: Mision = await respuesta.json();
        router.push(`/misiones/${creada.slug}`);
        router.refresh();
        return;
      }

      const cuerpo: { error?: string[] } = await respuesta.json().catch(() => ({}));
      setErrores(cuerpo.error ?? ['No se pudo crear la misión.']);
    } catch {
      setErrores(['No hay conexión con el servidor.']);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <label className="campo">
        <span>Nombre</span>
        <input name="nombre" required minLength={2} maxLength={60} />
      </label>
      <label className="campo">
        <span>Agencia</span>
        <input name="agencia" required minLength={2} maxLength={40} />
      </label>
      <div className="fila">
        <label className="campo">
          <span>Destino</span>
          <select name="destino" defaultValue="Marte" required>
            {DESTINOS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Estado</span>
          <select name="estado" defaultValue="activa" required>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {ETIQUETA_ESTADO[e]}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          <span>Lanzamiento</span>
          <input name="lanzamiento" type="date" required />
        </label>
      </div>
      <label className="campo">
        <span>Resumen (20–300 caracteres)</span>
        <textarea name="resumen" required minLength={20} maxLength={300} rows={4} />
      </label>

      {errores.length > 0 && (
        <ul className="error lista-errores" role="alert">
          {errores.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <button type="submit" className="boton" disabled={enviando}>
        {enviando ? 'Registrando…' : 'Registrar misión'}
      </button>
    </form>
  );
}
