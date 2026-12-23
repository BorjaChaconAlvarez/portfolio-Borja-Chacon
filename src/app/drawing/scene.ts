import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { ProjectId } from '../core/content';
import { Ambient } from '../core/ambient';
import { Theme } from '../core/theme';
import { Inks, SCENES } from './scenes';

@Component({
  selector: 'app-scene',
  template: '<canvas #canvas aria-hidden="true"></canvas>',
  styles: `
    :host {
      display: block;
      position: relative;
      overflow: hidden;
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Scene {
  readonly project = input.required<ProjectId>();
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly ambient = inject(Ambient);
  private readonly theme = inject(Theme);
  private drawn = '';
  private inksOf = '';
  private inks: Inks = { fg: '', bg: '', accent: '' };

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(this.ambient.onFrame(() => this.draw())));
  }

  private draw() {
    const canvas = this.canvas().nativeElement;
    const area = canvas.getBoundingClientRect();
    const hidden =
      area.bottom < 0 || area.top > innerHeight || area.right < 0 || area.left > innerWidth;
    if (hidden || !area.width) return;

    const density = Math.min(devicePixelRatio || 1, 2) * this.ambient.quality.level;
    const width = Math.round(area.width * density);
    const height = Math.round(area.height * density);
    const key = [width, height, this.theme.current(), this.project()].join();
    if (this.ambient.reduced && this.drawn === key) return;
    this.drawn = key;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (this.inksOf !== this.theme.current()) {
      this.inksOf = this.theme.current();
      const style = getComputedStyle(canvas);
      const ink = (name: string) => style.getPropertyValue(name).trim();
      this.inks = { fg: ink('--fg'), bg: ink('--bg'), accent: ink('--accent') };
    }
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, area.width, area.height);
    ctx.lineJoin = 'round';
    SCENES[this.project()]({
      ctx,
      width: area.width,
      height: area.height,
      time: this.ambient.reduced ? 2 : this.ambient.seconds,
      pointer: this.ambient.pointer,
      inks: this.inks,
    });
  }
}
