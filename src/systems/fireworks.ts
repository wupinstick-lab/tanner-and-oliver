import {
  BURST_COOLS,
  BURST_OPEN,
  BURST_TWINKLE_FROM,
  PICTURE_SPARK_SIZE,
  ROCKET_COLORS,
  ROCKET_MS,
  ROCKET_TAIL,
  ROCKET_WOBBLE,
  ROCKET_SIZE,
  SPARK_SIZES,
  TRAIL_STEP_MS,
  TWINKLE_MS,
  type FireworkBurst,
  type FireworkDef,
  type FireworkPicture,
} from '../data/fireworks';

/**
 * Where every spark of a firework is, worked out from its age alone, so nothing has to be
 * remembered between frames and it can be tested without drawing anything.
 */

export interface Point {
  x: number;
  y: number;
}

/** A square of colour; x and y are whole pixels, its middle measured from the burst's. */
export interface Spark extends Point {
  size: number;
  color: number;
}

/** Golden angle: neighbours never line up, so a ball looks even but not ruled. */
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** The same "random" number (0-1) for the same spark every time. */
export function chance(seed: number): number {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** How long a firework lasts from leaving the ground (ms). */
export function fireworkMs(def: FireworkDef): number {
  return ROCKET_MS + def.ms;
}

/** How far a burst has opened at `age` (0-1): fast at first, then hanging. */
function opened(def: FireworkDef, age: number): number {
  const p = Math.min(1, Math.max(0, age / (def.ms * BURST_OPEN)));
  return 1 - (1 - p) ** 3;
}

/** How far a burst has cooled: an index into its colours and sizes. */
function stageAt(life: number): 0 | 1 | 2 | 3 {
  return BURST_COOLS.filter((from) => life >= from).length as 0 | 1 | 2 | 3;
}

/** Near the end sparks blink out, more and more of them. */
function isOut(i: number, age: number, life: number): boolean {
  if (life < BURST_TWINKLE_FROM) return false;
  const gone = (life - BURST_TWINKLE_FROM) / (1 - BURST_TWINKLE_FROM);
  return chance(i + Math.floor(age / TWINKLE_MS) * 61) < gone;
}

/** Where a burst's spark ends up, before it sinks. */
function burstSpot(def: FireworkBurst, i: number): Point {
  const ring = def.shape === 'ring';
  const angle = ring ? (i / def.sparks) * Math.PI * 2 : i * GOLDEN_ANGLE;
  // A ball seen from outside: most of its sparks are near the rim.
  const reach = ring ? 1 : Math.sqrt(1 - ((i + 0.5) / def.sparks) ** 2);
  return { x: Math.cos(angle) * reach * def.radius, y: Math.sin(angle) * reach * def.radius };
}

function burstSparks(def: FireworkBurst, age: number): Spark[] {
  const sparks: Spark[] = [];
  const life = age / def.ms;
  const stage = stageAt(life);
  const size = def.far ? 1 : SPARK_SIZES[stage];
  for (let i = 0; i < def.sparks; i++) {
    if (isOut(i, age, life)) continue;
    const spot = burstSpot(def, i);
    // The tail first, so the spark itself is drawn over it.
    for (let back = def.trail; back >= 0; back--) {
      const then = age - back * TRAIL_STEP_MS;
      if (then < 0) continue;
      const out = opened(def, then);
      sparks.push({
        x: Math.round(spot.x * out),
        y: Math.round(spot.y * out + def.fall * (then / def.ms) ** 2),
        size: Math.max(1, size - back),
        color: back === 0 ? def.colors[stage] : def.colors[back === 1 ? 2 : 3],
      });
    }
  }
  return sparks;
}

function pictureSparks(def: FireworkPicture, age: number): Spark[] {
  const sparks: Spark[] = [];
  const life = age / def.ms;
  const out = opened(def, age);
  // It hangs still so everybody can see what it is, and only then sinks.
  const sinking = Math.max(0, life - BURST_TWINKLE_FROM) / (1 - BURST_TWINKLE_FROM);
  const height = def.rows.length;
  def.rows.forEach((row, r) => {
    [...row].forEach((letter, c) => {
      const colors = def.palette[letter];
      if (!colors || isOut(r * row.length + c, age, life)) return;
      sparks.push({
        x: Math.round((c - (row.length - 1) / 2) * def.spacing * out),
        y: Math.round((r - (height - 1) / 2) * def.spacing * out + def.fall * sinking ** 2),
        size: PICTURE_SPARK_SIZE,
        color: colors[stageAt(life)],
      });
    });
  });
  return sparks;
}

/** A burst's sparks `age` ms after it goes off, around its middle. */
export function sparksAt(def: FireworkDef, age: number): Spark[] {
  if (age < 0 || age >= def.ms) return [];
  return def.shape === 'picture' ? pictureSparks(def, age) : burstSparks(def, age);
}

/** Where a rocket is on its way up, `age` ms after it left: quick at first, slowing down. */
export function rocketAt(from: Point, to: Point, age: number): Point {
  const p = Math.min(1, Math.max(0, age / ROCKET_MS));
  const up = 1 - (1 - p) ** 2;
  // The wobble dies away, so it bursts just where it should.
  const wobble = Math.sin(p * Math.PI * 5) * ROCKET_WOBBLE * (1 - p);
  return {
    x: Math.round(from.x + (to.x - from.x) * up + wobble),
    y: Math.round(from.y + (to.y - from.y) * up),
  };
}

/** The rocket and the sparks under it, in the same places as `from` and `to`. */
export function rocketSparks(from: Point, to: Point, age: number, far = false): Spark[] {
  if (age < 0 || age >= ROCKET_MS) return [];
  const sparks: Spark[] = [];
  for (let i = ROCKET_TAIL.sparks; i >= 1; i--) {
    const then = age - i * ROCKET_TAIL.everyMs;
    if (then < 0) continue;
    const color = ROCKET_COLORS[i > ROCKET_TAIL.sparks / 2 ? 3 : 2];
    sparks.push({ ...rocketAt(from, to, then), size: 1, color });
  }
  sparks.push({ ...rocketAt(from, to, age), size: far ? 1 : ROCKET_SIZE, color: ROCKET_COLORS[0] });
  return sparks;
}

/** How brightly a burst lights the ground (0-1): at once, then fading with it. */
export function burstLight(def: FireworkDef, age: number): number {
  if (!def.lit || age < 0 || age >= def.ms) return 0;
  return 1 - age / def.ms;
}
