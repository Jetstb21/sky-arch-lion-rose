import { PRIME_STATIONS } from "./keys";

/** The improvement island. Any writing that arrives is seated here. */
export const ISLAND = "Mandalay Bay Memorial";

export type GrecoLineal = {
  seats: number[];
  address: number;
  letters: number;
  trimmed: number;
  tags: string[];
  freshAt: number;
};

/**
 * A=1 … X=24, Y=25 sits on the pin (0), Z=26 falls on 1 with A.
 * The alphabet is one longer than the ring. That collision is the tag, not a fix.
 */
export function letterSeat(ch: string): number | null {
  const code = ch.toLowerCase().charCodeAt(0);
  if (code < 97 || code > 122) return null;
  return (code - 96) % 25;
}

export function grecoLineal(body: string, freshAt = Date.now()): GrecoLineal {
  const seats: number[] = [];
  let trimmed = 0;
  let hasA = false;
  let hasZ = false;
  let hasY = false;
  for (const ch of body) {
    const seat = letterSeat(ch);
    if (seat == null) {
      if (ch.trim() !== "") trimmed += 1;
      continue;
    }
    const lower = ch.toLowerCase();
    if (lower === "a") hasA = true;
    if (lower === "z") hasZ = true;
    if (lower === "y") hasY = true;
    seats.push(seat);
  }
  const address = seats.reduce((sum, seat) => sum + seat, 0) % 25;
  const stations = PRIME_STATIONS.filter((prime) => seats.includes(prime));
  const tags = [`seat ${address}`];
  if (hasY) tags.push("Y on the pin");
  if (hasA && hasZ) tags.push("A and Z share 1");
  if (stations.length) tags.push(stations.join(" "));
  tags.push("fresh");
  return { seats, address, letters: seats.length, trimmed, tags, freshAt };
}

export function linealLabel(lineal: GrecoLineal | undefined): string {
  if (!lineal) return `${ISLAND} · waiting`;
  const head = lineal.seats.slice(0, 16).join(" ");
  const more = lineal.seats.length > 16 ? " …" : "";
  return `${ISLAND} · ${head}${more} · ${lineal.tags.join(" · ")}`;
}
