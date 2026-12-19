export type Playlist = { order: readonly number[]; position: number };

// Fisher–Yates on a copy. Supplying the draws keeps the shuffle deterministic.
export function shuffle(source: readonly number[], draws: readonly number[]) {
  const order = [...source];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(draws[i] * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function playlist(
  count: number,
  random: boolean,
  current?: number,
): Playlist {
  const indexes = Array.from({ length: count }, (_, i) => i);
  if (!random) return { order: indexes, position: current ?? 0 };
  const rest = indexes.filter((i) => i !== current);
  const order = shuffle(
    rest,
    rest.map(() => Math.random()),
  );
  if (current !== undefined) order.unshift(current);
  return { order, position: 0 };
}

export function advance(
  list: Playlist,
  step: 1 | -1,
  random: boolean,
): Playlist {
  const { order, position } = list;
  const count = order.length;
  if (random && step === 1 && position === count - 1 && count > 1) {
    const next = playlist(count, true);
    // Rotate a repeated first page to the back.
    return next.order[0] === order[position]
      ? { order: [...next.order.slice(1), next.order[0]], position: 0 }
      : next;
  }
  return { order, position: (position + step + count) % count };
}
