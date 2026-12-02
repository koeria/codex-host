import { expect, it } from "vitest";
import { InvertedClickGuard } from "../src/client/rows/inverted-click.ts";

const title = new EventTarget();

it("opens the row once for each inverted press, including consecutive presses", () => {
  const guard = new InvertedClickGuard();
  for (const time of [100, 116, 400]) {
    guard.up(1, title, time);
    expect(guard.down(1, title, time + 2)).toBe(true);
  }
  expect(guard.click(1)).toBe(false);
  expect(guard.click(0)).toBe(true);
});

it("leaves normal presses, including a press following a recovery, to native click", () => {
  const guard = new InvertedClickGuard();
  guard.up(1, title, 0);
  expect(guard.down(1, title, 2)).toBe(true);
  for (const time of [20, 50]) {
    expect(guard.down(1, title, time)).toBe(false);
    guard.up(1, title, time + 4);
    expect(guard.click(1)).toBe(true);
  }
});

it("keeps a keyboard activation even immediately after a recovered press", () => {
  const guard = new InvertedClickGuard();
  guard.up(1, title, 0);
  expect(guard.down(1, title, 2)).toBe(true);
  expect(guard.click(0)).toBe(true);
});

it("requires a recent release on the same target and pointer", () => {
  const guard = new InvertedClickGuard();
  guard.up(1, title, 0);
  expect(guard.down(1, new EventTarget(), 2)).toBe(false);
  guard.reset();
  guard.up(1, title, 10);
  expect(guard.down(2, title, 12)).toBe(false);
  guard.up(1, title, 20);
  expect(guard.down(1, title, 120)).toBe(false);
});

it("discards a release after leaving the row, cancelling the gesture or receiving a click", () => {
  const guard = new InvertedClickGuard();
  guard.up(1, title, 0);
  guard.reset();
  expect(guard.down(1, title, 2)).toBe(false);
  guard.reset();
  guard.up(1, title, 10);
  expect(guard.click(1)).toBe(true);
  expect(guard.down(1, title, 12)).toBe(false);
});
