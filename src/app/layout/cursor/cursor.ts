import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { MotionService } from '../../core/motion/motion.service';

/**
 * Contextual cursor for mouse/trackpad users. The native cursor stays visible;
 * a soft ring follows it and grows into a label over elements with [data-cursor].
 * Not rendered on touch devices or with reduced motion.
 */
@Component({
  selector: 'app-cursor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', class: 'pointer-events-none fixed inset-0 z-[90] hidden [@media(hover:hover)_and_(pointer:fine)]:block' },
  template: `
    <div #ring class="ring-c">
      <span #label class="label-c"></span>
    </div>
  `,
  styles: `
    .ring-c {
      position: fixed;
      left: 0;
      top: 0;
      width: 2.25rem;
      height: 2.25rem;
      margin: -1.125rem 0 0 -1.125rem;
      border-radius: 999px;
      border: 1px solid rgb(243 241 236 / 0.45);
      display: grid;
      place-items: center;
      opacity: 0;
      transition:
        width 0.5s cubic-bezier(0.16, 1, 0.3, 1),
        height 0.5s cubic-bezier(0.16, 1, 0.3, 1),
        margin 0.5s cubic-bezier(0.16, 1, 0.3, 1),
        background-color 0.4s,
        border-color 0.4s,
        opacity 0.3s;
      will-change: transform;
      mix-blend-mode: difference;
    }
    .ring-c.on {
      opacity: 1;
    }
    .ring-c.big {
      width: 6.5rem;
      height: 6.5rem;
      margin: -3.25rem 0 0 -3.25rem;
      background: #f3f1ec;
      border-color: transparent;
      mix-blend-mode: normal;
    }
    .label-c {
      font: 500 0.72rem/1 'Geist Mono Variable', monospace;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #07080c;
      opacity: 0;
      transform: scale(0.6);
      transition:
        opacity 0.3s,
        transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .big .label-c {
      opacity: 1;
      transform: none;
    }
  `,
})
export class Cursor {
  private readonly ring = viewChild.required<ElementRef<HTMLElement>>('ring');
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');

  constructor() {
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (!motion.finePointer() || motion.reducedMotion()) return;
      const ring = this.ring().nativeElement;
      const label = this.label().nativeElement;
      let tx = -100,
        ty = -100,
        x = -100,
        y = -100,
        frame = 0;

      const loop = () => {
        x += (tx - x) * 0.2;
        y += (ty - y) * 0.2;
        ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        frame = requestAnimationFrame(loop);
      };
      const onMove = (e: PointerEvent) => {
        tx = e.clientX;
        ty = e.clientY;
        ring.classList.add('on');
        const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]');
        if (target) {
          label.textContent = target.dataset['cursor'] ?? '';
          ring.classList.add('big');
        } else {
          ring.classList.remove('big');
        }
      };
      const onLeave = () => ring.classList.remove('on');

      frame = requestAnimationFrame(loop);
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
      });
    });
  }
}
