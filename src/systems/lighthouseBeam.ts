import { BEAM } from '../data/cutscenes/effects';

export interface BeamPoint {
  x: number;
  y: number;
}

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** How far apart two headings are (degrees, 0-180), whichever way round is shorter. */
export function headingGap(a: number, b: number): number {
  const gap = Math.abs(a - b) % 360;
  return gap > 180 ? 360 - gap : gap;
}

/** The far corners of one of the beam's cones, seen from the lamp (px). */
export function beamCone(
  heading: number,
  { length, halfAngle }: { length: number; halfAngle: number },
): [BeamPoint, BeamPoint] {
  const corner = (degrees: number) => ({
    x: Math.cos(radians(degrees)) * length,
    y: Math.sin(radians(degrees)) * length * BEAM.squash,
  });
  return [corner(heading - halfAngle), corner(heading + halfAngle)];
}

/** How bright the beam is at a heading (0-1) once Pip has turned it away from Morty's tower. */
export function beamPastTower(heading: number): number {
  const { heading: tower, dark, fade } = BEAM.tower;
  return Math.min(1, Math.max(0, (headingGap(heading, tower) - dark) / fade));
}
