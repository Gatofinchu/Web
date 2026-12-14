'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ROLES, TURNOS } from '@/lib/tripulantes';

type Estado = { tipo: 'inactivo' } | { tipo: 'enviando' } | { tipo: 'ok' } | { tipo: 'error'; mensaje: string };

// Client Component: maneja el formulario y llama al Route Handler propio (POST /api/tripulantes).
// Tras un alta correcta, router.refresh() vuelve a pedir al servidor la lista actualizada.
export default function AltaTripulante() {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>({ tipo: 'inactivo' });

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    // Guardamos la referencia antes del await: currentTarget deja de valer tras él.
    const formulario = evento.currentTarget;
    const datos = new FormData(formulario);
    const cuerpo = {
      nombre: datos.get('nombre'),
      rol: datos.get('rol'),
      turno: datos.get('turno'),
      bio: datos.get('bio'),
    };

    setEstado({ tipo: 'enviando' });
    const respuesta = await fetch('/api/tripulantes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
    });

    if (!respuesta.ok) {
      const error: { error?: string | string[] } = await respuesta.json().catch(() => ({}));
      const mensaje = Array.isArray(error.error) ? error.error.join(' ') : (error.error ?? 'No se pudo dar de alta.');
      setEstado({ tipo: 'error', mensaje });
      return;
    }

    formulario.reset();
    setEstado({ tipo: 'ok' });
    router.refresh();
  }

  return (
    <section>
      <h2>Dar de alta un tripulante</h2>
      <form className="formulario" onSubmit={enviar}>
        <label>
          Nombre
          <input name="nombre" required minLength={2} maxLength={40} />
        </label>
        <label>
          Rol
          <select name="rol" required defaultValue={ROLES[0]}>
            {ROLES.map((rol) => (
              <option key={rol}>{rol}</option>
            ))}
          </select>
        </label>
        <label>
          Turno
          <select name="turno" required defaultValue={TURNOS[0]}>
            {TURNOS.map((turno) => (
              <option key={turno}>{turno}</option>
            ))}
          </select>
        </label>
        <label>
          Bio
          <textarea name="bio" required minLength={10} maxLength={200} rows={3} />
        </label>
        <button type="submit" disabled={estado.tipo === 'enviando'}>
          {estado.tipo === 'enviando' ? 'Enviando…' : 'Dar de alta'}
        </button>
        {estado.tipo === 'ok' && <p className="ok">Alta registrada.</p>}
        {estado.tipo === 'error' && <p className="error">{estado.mensaje}</p>}
      </form>
    </section>
  );
}
