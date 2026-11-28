import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { finePointer, reducedMotion } from '../../lib/media';

/** Gently pulls an interactive element toward the cursor (mouse devices, motion allowed). */
@Directive({ selector: '[appMagnetic]', host: { class: 'will-change-transform' } })
export class Magnetic {
  readonly strength = input(0.32, { alias: 'appMagnetic', transform: (v: number | string) => (v === '' ? 0.32 : Number(v)) });
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;

  constructor() {
    const fine = finePointer();
    const reduced = reducedMotion();
    let cleanup = () => {};
    afterNextRender(() => {
      if (!fine() || reduced()) return;
      const el = this.el;
      let raf = 0;
      let tx = 0;
      let ty = 0;
      let x = 0;
      let y = 0;
      const tick = () => {
        x += (tx - x) * 0.18;
        y += (ty - y) * 0.18;
        el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
        raf = Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05 ? requestAnimationFrame(tick) : 0;
      };
      const kick = () => {
        if (!raf) raf = requestAnimationFrame(tick);
      };
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        tx = (e.clientX - (r.left + r.width / 2)) * this.strength();
        ty = (e.clientY - (r.top + r.height / 2)) * this.strength();
        kick();
      };
      const onLeave = () => {
        tx = 0;
        ty = 0;
        kick();
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      cleanup = () => {
        cancelAnimationFrame(raf);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        el.style.translate = '';
      };
    });
    inject(DestroyRef).onDestroy(() => cleanup());
  }
}
