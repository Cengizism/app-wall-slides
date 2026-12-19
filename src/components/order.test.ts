import { expect, test, vi } from "vitest";
import { advance, playlist, shuffle } from "./order";

test("shuffle is deterministic for the same draws and leaves the input intact", () => {
  const indexes = Object.freeze([0, 1, 2]);
  expect(shuffle(indexes, [0, 0, 0])).toEqual([1, 2, 0]);
  expect(shuffle(indexes, [0, 0, 0])).toEqual([1, 2, 0]);
});

test.each([1, 2, 3, 34])("each shuffled round visits all %i pages", (count) => {
  let list = playlist(count, true, count - 1);
  expect(list.order[list.position]).toBe(count - 1);
  for (let cycle = 0; cycle < 20; cycle++) {
    const seen = new Set<number>();
    for (let i = 0; i < count; i++) {
      const current = list.order[list.position];
      seen.add(current);
      list = advance(list, 1, true);
      if (count > 1) expect(list.order[list.position]).not.toBe(current);
    }
    expect(seen.size).toBe(count);
  }
});

test.each([true, false])(
  "navigation uses one playlist in random mode %s",
  (random) => {
    const list = playlist(6, random);
    const next = advance(list, 1, random);
    expect(next.order).toBe(list.order);
    expect(advance(next, -1, random)).toEqual(list);
    expect(advance(list, -1, random).position).toBe(5);
  },
);

test("a boundary repeat can move to any later slot", () => {
  const list = { order: [1, 2, 3, 0], position: 3 };
  const rng = vi.spyOn(Math, "random");
  try {
    for (const slot of [1, 2, 3]) {
      // Keep the new shuffle in index order, then select the swap position.
      for (let i = 0; i < 4; i++) rng.mockReturnValueOnce(0.99);
      rng.mockReturnValueOnce((slot - 0.5) / 3);
      const next = advance(list, 1, true);
      expect(next.order[slot]).toBe(0);
      expect(next.order[0]).toBe(slot);
    }
  } finally {
    rng.mockRestore();
  }
});
