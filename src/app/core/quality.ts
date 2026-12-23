const FRAMES = 40;
const SLOW = 19;
const PAUSE = 250;
/** Fotogramas que no cuentan tras un cambio, mientras se nota el efecto. */
const SETTLING = 10;
const LEVELS = [1, 0.75, 0.5];

/** Baja la resolución de los dibujos si el dispositivo no llega, y solo si bajarla sirve de algo. */
export class Quality {
  private step = 0;
  private times: number[] = [];
  private before = Infinity;
  private settled = false;
  private skip = 0;

  get level() {
    return LEVELS[this.step];
  }

  /** Recibe los milisegundos entre un fotograma y el siguiente. */
  sample(milliseconds: number) {
    if (this.settled || milliseconds > PAUSE) return;
    if (this.skip) {
      this.skip--;
      return;
    }
    this.times.push(milliseconds);
    if (this.times.length < FRAMES) return;
    const average = this.times.reduce((sum, time) => sum + time, 0) / FRAMES;
    this.times = [];
    if (average <= SLOW) return;

    // Si va igual que antes, el límite lo pone el sistema: se recupera el detalle.
    if (average > this.before * 0.92) {
      this.step--;
      this.settled = true;
      return;
    }
    if (this.step === LEVELS.length - 1) return;
    this.before = average;
    this.step++;
    this.skip = SETTLING;
  }
}
