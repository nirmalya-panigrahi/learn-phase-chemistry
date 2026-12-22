import {solveBubblePoint} from './binaryVle';

export interface RayleighPoint {
  boilOffFraction: number; // 1 - L / L0
  remainingFraction: number; // L / L0
  xLiquid: number; // instantaneous liquid x_B
  yVapor: number; // instantaneous vapor y_B
  yDistillateAvg: number; // cumulative collected vapor composition
}

export interface RayleighResult {
  points: RayleighPoint[];
  current: RayleighPoint;
  hitAzeotrope: boolean;
}

/**
 * Integrates the Rayleigh differential distillation balance using RK4:
 *   dx / d(ln(L / L0)) = y(x) - x
 * Let s = 1 - L / L0 (boil-off fraction). Since L / L0 = 1 - s,
 *   dx / ds = -(y(x) - x) / (1 - s)
 * Works for ideal, min-azeotrope, max-azeotrope, and hetero-azeotrope pairs.
 */
export function computeRayleighPath(
  xInitial: number,
  pressureBar: number,
  omegaKJ: number,
  boilOffTarget: number,
  steps = 70
): RayleighResult {
  const safeX0 = Math.max(0.01, Math.min(0.99, xInitial));
  const safeTarget = Math.max(0, Math.min(0.95, boilOffTarget));

  const yAt = (x: number): number => {
    const xc = Math.max(0.001, Math.min(0.999, x));
    return solveBubblePoint(xc, pressureBar, omegaKJ).yB;
  };

  const points: RayleighPoint[] = [];
  let x = safeX0;
  let hitAzeotrope = false;
  const maxS = 0.95;
  const ds = maxS / steps;

  const pushPoint = (s: number, curX: number) => {
    const rem = Math.max(0.001, 1 - s);
    const yV = yAt(curX);
    const yAvg =
      s > 1e-4
        ? Math.max(0, Math.min(1, (safeX0 - rem * curX) / s))
        : yV;
    points.push({
      boilOffFraction: s,
      remainingFraction: rem,
      xLiquid: curX,
      yVapor: yV,
      yDistillateAvg: yAvg,
    });
  };

  pushPoint(0, x);

  for (let i = 0; i < steps; i++) {
    const s = i * ds;
    const rhs = (ss: number, xx: number) => -(yAt(xx) - xx) / Math.max(0.04, 1 - ss);

    const k1 = rhs(s, x);
    const k2 = rhs(s + 0.5 * ds, Math.max(0.001, Math.min(0.999, x + 0.5 * ds * k1)));
    const k3 = rhs(s + 0.5 * ds, Math.max(0.001, Math.min(0.999, x + 0.5 * ds * k2)));
    const k4 = rhs(s + ds, Math.max(0.001, Math.min(0.999, x + ds * k3)));

    const nextX = Math.max(
      0.001,
      Math.min(0.999, x + (ds / 6) * (k1 + 2 * k2 + 2 * k3 + k4))
    );

    if (Math.abs(yAt(nextX) - nextX) < 0.004) {
      hitAzeotrope = true;
    }

    x = nextX;
    pushPoint(s + ds, x);
  }

  // Pick nearest point to target boil-off fraction
  let current = points[0];
  let bestDiff = Infinity;
  for (const pt of points) {
    const diff = Math.abs(pt.boilOffFraction - safeTarget);
    if (diff < bestDiff) {
      bestDiff = diff;
      current = pt;
    }
  }

  return {points, current, hitAzeotrope};
}
