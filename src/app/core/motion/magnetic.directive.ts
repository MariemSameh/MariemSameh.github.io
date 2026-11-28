import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from './motion.service';

/**
 * Magnetic hover: the element leans toward the pointer and springs back on leave.
 * Fine pointers only; no effect on touch or with reduced motion.
 */
@Directive({ selector: '[appMagnetic]' })
export class MagneticDirective {
  /** Fraction of the pointer offset the element follows. */
  readonly appMagnetic = input<number | string>(0.35);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (!motion.finePointer() || motion.reducedMotion()) return;
      let frame = 0;
      el.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';

      const onMove = (e: PointerEvent) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const k = Number(this.appMagnetic()) || 0.35;
          const x = (e.clientX - (r.left + r.width / 2)) * k;
          const y = (e.clientY - (r.top + r.height / 2)) * k;
          el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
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
