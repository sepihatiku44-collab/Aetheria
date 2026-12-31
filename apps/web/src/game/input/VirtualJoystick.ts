import { normalize, type Point } from '../world';
export class VirtualJoystick {
  private value: Point = { x: 0, y: 0 };
  private pointer: number | null = null;
  private readonly reset = () => {
    this.pointer = null;
    this.value = { x: 0, y: 0 };
    this.knob.style.transform = 'translate(0, 0)';
  };
  private readonly onVisibility = () => { if (document.hidden) this.reset(); };
  private readonly onDown = (event: PointerEvent) => {
    if (this.pointer !== null) return;
    this.pointer = event.pointerId;
    this.pad.setPointerCapture(event.pointerId);
    this.onMove(event);
  };
  private readonly onMove = (event: PointerEvent) => {
    if (event.pointerId !== this.pointer) return;
    const rect = this.pad.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / (rect.width * .34);
    const y = (event.clientY - rect.top - rect.height / 2) / (rect.height * .34);
    const v = normalize(x, y);
    this.value = Math.hypot(v.x, v.y) < .15 ? { x: 0, y: 0 } : v;
    this.knob.style.transform = `translate(${this.value.x * 36}px, ${this.value.y * 36}px)`;
  };
  private readonly onUp = (event: PointerEvent) => {
    if (event.pointerId !== this.pointer) return;
    this.reset();
  };
  constructor(private readonly pad: HTMLElement, private readonly knob: HTMLElement) {
    pad.addEventListener('pointerdown', this.onDown);
    pad.addEventListener('pointermove', this.onMove);
    pad.addEventListener('pointerup', this.onUp);
    pad.addEventListener('pointercancel', this.onUp);
    pad.addEventListener('lostpointercapture', this.onUp);
    window.addEventListener('blur', this.reset);
    window.addEventListener('resize', this.reset);
    window.addEventListener('orientationchange', this.reset);
    document.addEventListener('visibilitychange', this.onVisibility);
  }
  read(): Point { return { ...this.value }; }
  destroy(): void {
    this.pad.removeEventListener('pointerdown', this.onDown);
    this.pad.removeEventListener('pointermove', this.onMove);
    this.pad.removeEventListener('pointerup', this.onUp);
    this.pad.removeEventListener('pointercancel', this.onUp);
    this.pad.removeEventListener('lostpointercapture', this.onUp);
    window.removeEventListener('blur', this.reset);
    window.removeEventListener('resize', this.reset);
    window.removeEventListener('orientationchange', this.reset);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.reset();
  }
}
