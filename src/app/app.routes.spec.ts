import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('rutas', () => {
  const visit = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create(url);
    return harness.routeNativeElement?.textContent ?? '';
  };

  it('muestra la página de un proyecto y enlaza el siguiente', async () => {
    const text = await visit('/proyectos/zonafit');
    expect(text).toContain('ZonaFit');
    expect(text).toContain('Kura');
  });

  it('no muestra «Qué aprendí» mientras no esté escrito', async () => {
    expect(await visit('/proyectos/kura')).not.toContain('Qué aprendí');
  });

  it('avisa si el proyecto no existe', async () => {
    expect(await visit('/proyectos/inventado')).toContain('Esta página no existe');
  });
});
