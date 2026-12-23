import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Palette } from './palette';

describe('Palette', () => {
  const create = async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Palette);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const dialog = root.querySelector('dialog')!;
    dialog.showModal ??= () => dialog.setAttribute('open', '');
    dialog.close ??= () => dialog.removeAttribute('open');
    const input = root.querySelector('input')!;
    const write = async (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const press = (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      input.dispatchEvent(event);
      return event;
    };
    return { fixture, navigate, root, write, press };
  };

  it('abre el proyecto buscado con Enter', async () => {
    const { fixture, navigate, write, press } = await create();
    fixture.componentInstance.open();
    await write('cow');
    press('Enter');
    expect(navigate).toHaveBeenCalledWith(['/proyectos', 'cowmap']);
  });

  it('consume el Enter para que no vuelva a pulsar el botón que abrió el buscador', async () => {
    const { fixture, write, press } = await create();
    fixture.componentInstance.open();
    await write('cow');
    expect(press('Enter').defaultPrevented).toBe(true);
  });

  it('avisa si no hay resultados', async () => {
    const { fixture, root, write } = await create();
    fixture.componentInstance.open();
    await write('zzz');
    expect(root.textContent).toContain('No hay nada con ese nombre');
  });
});
