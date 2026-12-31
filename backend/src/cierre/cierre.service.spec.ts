import { BadRequestException } from '@nestjs/common';
import { limpiarRespuestas, CierreService } from './cierre.service';

describe('limpiarRespuestas', () => {
  it('conserva texto y listas, y descarta lo vacío o de otro tipo', () => {
    const r = limpiarRespuestas({
      anio: ' bueno ',
      emocion: ['calma', '', 3, ' ilusion '],
      cuerpo: '4',
      peso: '   ',
      raro: { a: 1 },
      numero: 7,
    });
    expect(r).toEqual({ anio: 'bueno', emocion: ['calma', 'ilusion'], cuerpo: '4' });
  });

  it('corta los textos largos y las claves inválidas', () => {
    const r = limpiarRespuestas({ peso: 'x'.repeat(5000), 'mala clave!': 'hola' });
    expect((r.peso as string).length).toBe(3000);
    expect(r['mala clave!']).toBeUndefined();
  });

  it('rechaza lo que no es un objeto', () => {
    expect(() => limpiarRespuestas(null)).toThrow(BadRequestException);
    expect(() => limpiarRespuestas([])).toThrow(BadRequestException);
    expect(() => limpiarRespuestas('hola')).toThrow(BadRequestException);
  });
});

describe('CierreService.guardar', () => {
  const montar = (previo: { completo: boolean } | null, error: unknown = null) => {
    const upsert = jest.fn().mockResolvedValue({ error });
    const db = {
      getClient: () => ({
        from: () => ({
          select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: previo }) }) }),
          upsert,
        }),
      }),
    };
    return { servicio: new CierreService(db as never), upsert };
  };
  const ID = '3f2b8c1e-5d4a-4e6b-9c7d-1a2b3c4d5e6f';

  it('hace upsert por id y no «des-completa» una fila ya completa', async () => {
    const { servicio, upsert } = montar({ completo: true });
    await servicio.guardar(ID, { anio: 'bueno' }, false, 'es');
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ id: ID, completo: true }), { onConflict: 'id' });
  });

  it('guarda el contacto recortado y con tope de 300 caracteres; vacío = null', async () => {
    const { servicio, upsert } = montar(null);
    await servicio.guardar(ID, {}, false, 'es', '  @maria  ');
    expect(upsert).toHaveBeenLastCalledWith(expect.objectContaining({ contacto: '@maria' }), { onConflict: 'id' });
    await servicio.guardar(ID, {}, false, 'es', 'x'.repeat(500));
    expect((upsert.mock.calls[1][0].contacto as string).length).toBe(300);
    await servicio.guardar(ID, {}, false, 'es', '   ');
    expect(upsert.mock.calls[2][0].contacto).toBeNull();
  });

  it('si la columna contacto aún no existe, guarda las respuestas sin ella (no se pierden)', async () => {
    const upsert = jest
      .fn()
      .mockResolvedValueOnce({ error: { message: 'column "contacto" does not exist' } })
      .mockResolvedValueOnce({ error: null });
    const db = {
      getClient: () => ({
        from: () => ({
          select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }),
          upsert,
        }),
      }),
    };
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await new CierreService(db as never).guardar(ID, { q1: 'a' }, false, 'es', '@maria');
    expect(upsert).toHaveBeenCalledTimes(2);
    expect(upsert.mock.calls[1][0]).not.toHaveProperty('contacto');
    expect(upsert.mock.calls[1][0].respuestas).toEqual({ q1: 'a' });
  });

  it('rechaza un id que no es uuid', async () => {
    const { servicio } = montar(null);
    await expect(servicio.guardar('no-es-uuid', {}, false, 'es')).rejects.toThrow(BadRequestException);
  });

  it('si la base falla, avisa (la web reintenta)', async () => {
    const { servicio } = montar(null, { message: 'caída' });
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(servicio.guardar(ID, { anio: 'bueno' }, true, 'es')).rejects.toThrow('no guardado');
  });
});
