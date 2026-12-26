export interface PlateStepSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: 'vertical' | 'horizontal';
  stage: number;
}

export interface McCabeThieleResult {
  segments: PlateStepSegment[];
  theoreticalStages: number;
  wholeStages: number;
  reachedTarget: boolean;
  pinchReason: 'none' | 'azeotrope' | 'operating_line' | 'max_stages';
}

/**
 * Exact Fenske equation for minimum theoretical stages (including reboiler)
 * at total reflux for an ideal binary mixture with constant relative volatility alpha:
 *   N_min = ln[ (x_D / (1 - x_D)) * ((1 - x_B) / x_B) ] / ln(alpha)
 */
export function computeFenskeMinPlates(
  xBottom: number,
  xDistillate: number,
  alpha: number
): number {
  if (
    !Number.isFinite(xBottom) ||
    !Number.isFinite(xDistillate) ||
    !Number.isFinite(alpha) ||
    alpha <= 1.001
  ) {
    return Infinity;
  }
  const xb = Math.max(1e-4, Math.min(0.9999, xBottom));
  const xd = Math.max(1e-4, Math.min(0.9999, xDistillate));
  if (xd <= xb) return 0;
  return Math.log((xd / (1 - xd)) * ((1 - xb) / xb)) / Math.log(alpha);
}

/**
 * Steps off theoretical equilibrium stages on a y-x diagram from bottom
 * composition xBottom upward toward distillate xDistillate using a rectifying
 * operating line of reflux ratio R (pass Infinity for total reflux y = x).
 */
export function computeMcCabeThiele(
  xBottom: number,
  xDistillate: number,
  yEquilAtX: (x: number) => number,
  refluxRatio: number = Infinity,
  maxStages = 14
): McCabeThieleResult {
  const xb = Math.max(0.02, Math.min(0.96, xBottom));
  const xd = Math.max(xb + 0.02, Math.min(0.98, xDistillate));
  const isTotalReflux = !Number.isFinite(refluxRatio) || refluxRatio >= 500;
  const R = Math.max(0.2, refluxRatio);

  // Inverse of operating line y = (R/(R+1))*x + xd/(R+1) => x = ((R+1)*y - xd)/R
  const xOpAtY = (y: number) =>
    isTotalReflux ? y : ((R + 1) * y - xd) / R;

  const segments: PlateStepSegment[] = [];
  let x = xb;
  let stages = 0;
  let pinchReason: McCabeThieleResult['pinchReason'] = 'none';
  let reachedTarget = false;

  for (let s = 1; s <= maxStages; s++) {
    const yEq = Math.max(0, Math.min(1, yEquilAtX(x)));

    if (yEq <= x + 1e-3) {
      pinchReason = 'azeotrope';
      break;
    }

    // Check if this stage already achieves or crosses target distillate x_D
    if (yEq >= xd - 1e-4) {
      const yPrev = x;
      const frac = Math.max(0, Math.min(1, (xd - yPrev) / Math.max(1e-6, yEq - yPrev)));
      segments.push({x1: x, y1: x, x2: x, y2: xd, kind: 'vertical', stage: s});
      segments.push({x1: x, y1: xd, x2: xd, y2: xd, kind: 'horizontal', stage: s});
      stages += frac > 0.99 ? 1 : frac;
      reachedTarget = true;
      break;
    }

    // Vertical step to equilibrium curve y_eq(x)
    const yStart = isTotalReflux ? x : (R / (R + 1)) * x + xd / (R + 1);
    if (yEq <= yStart + 1e-3) {
      pinchReason = 'operating_line';
      break;
    }

    segments.push({x1: x, y1: yStart, x2: x, y2: yEq, kind: 'vertical', stage: s});

    // Horizontal step back to operating line
    const xNext = Math.max(x, Math.min(xd, xOpAtY(yEq)));
    segments.push({x1: x, y1: yEq, x2: xNext, y2: yEq, kind: 'horizontal', stage: s});

    stages += 1;
    if (xNext - x < 1e-3) {
      pinchReason = isTotalReflux ? 'azeotrope' : 'operating_line';
      break;
    }
    x = xNext;
  }

  if (!reachedTarget && pinchReason === 'none') {
    pinchReason = 'max_stages';
  }

  return {
    segments,
    theoreticalStages: stages,
    wholeStages: Math.ceil(stages - 1e-6),
    reachedTarget,
    pinchReason,
  };
}
