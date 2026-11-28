import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from './motion.service';

/**
 * 3D tilt toward the pointer, with a moving highlight via --mx / --my.
 * Fine pointers only. Writes transforms and CSS variables, nothing else.
 */
@Directive({ selector: '[appTilt]' })
export class TiltDirective {
  /** Max rotation in degrees. */
  readonly appTilt = input<number | string>(6);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (!motion.finePointer() || motion.reducedMotion()) return;
      let frame = 0;
      el.style.transition = 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
      el.style.transformStyle = 'preserve-3d';

      const onMove = (e: PointerEvent) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          const max = Number(this.appTilt()) || 6;
          el.style.setProperty('--mx', `${x * 100}%`);
          el.style.setProperty('--my', `${y * 100}%`);
          el.style.transform = `perspective(1200px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg)`;
        });
      };
      const onLeave = () => {
        cancelAnimationFrame(frame);
        el.style.transform = '';
      };
      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      });
    });
  }
}
