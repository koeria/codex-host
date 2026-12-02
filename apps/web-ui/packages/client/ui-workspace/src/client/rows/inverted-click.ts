/** WebKit can dispatch a mouse release just before the matching press (bug 219670). */
export class InvertedClickGuard {
  private pressedPointer: number | undefined;
  private release: { pointerId: number; target: EventTarget; at: number } | undefined;
  private recovered = false;

  down(pointerId: number, target: EventTarget, now = performance.now()): boolean {
    const release = this.release;
    this.reset();
    // Match the arrival times on this row; native timestamps can also be out of order.
    if (release?.pointerId === pointerId && release.target === target && now - release.at <= 32) {
      this.recovered = true;
      return true;
    }
    this.pressedPointer = pointerId;
    return false;
  }

  up(pointerId: number, target: EventTarget, now = performance.now()): void {
    const matched = this.pressedPointer === pointerId;
    this.reset();
    if (!matched) this.release = { pointerId, target, at: now };
  }

  /** A late native mouse click should not open or toggle the row twice. */
  click(detail: number): boolean {
    const activate = detail === 0 || !this.recovered;
    this.reset();
    return activate;
  }

  reset(): void {
    this.pressedPointer = undefined;
    this.release = undefined;
    this.recovered = false;
  }
}
