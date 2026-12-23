import { lastUpdates } from './github';

describe('lastUpdates', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('devuelve la fecha de cada repositorio', async () => {
    const body = [{ name: 'CowMap', pushed_at: '2025-01-02T00:00:00Z' }];
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(body)));
    expect(await lastUpdates()).toEqual({ CowMap: '2025-01-02T00:00:00Z' });
  });

  it('no rompe la página si GitHub limita las peticiones', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 403 }));
    expect(await lastUpdates()).toEqual({});
  });

  it('no rompe la página si no hay conexión', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('sin red');
    });
    expect(await lastUpdates()).toEqual({});
  });
});
