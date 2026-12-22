export interface MargulesSample {
  x1: number;
  x2: number;
  lnGamma1: number;
  lnGamma2: number;
  lnRatio: number; // ln(gamma_1 / gamma_2)
  dLnGamma1: number;
  dLnGamma2: number;
}

export interface GibbsDuhemAnalysis {
  samples: MargulesSample[];
  /** Signed integral ∫₀¹ ln(γ₁/γ₂) dx₁ — identically 0 for consistent Margules model */
  signedArea: number;
  positiveArea: number;
  negativeArea: number;
  /** Consistency residual at sampled resolution */
  residual: number;
  yRange: [number, number];
}

/**
 * Computes two-parameter Margules activity coefficients:
 *   G^E / RT = x1 x2 (A21 x1 + A12 x2)
 *   ln(gamma1) = x2^2 [A12 + 2 (A21 - A12) x1]
 *   ln(gamma2) = x1^2 [A21 + 2 (A12 - A21) x2]
 * Automatically satisfies Gibbs-Duhem exactly at every composition.
 */
export function computeMargulesGibbsDuhem(
  a12: number,
  a21: number,
  steps = 120
): GibbsDuhemAnalysis {
  const safeA12 = Number.isFinite(a12) ? a12 : 0;
  const safeA21 = Number.isFinite(a21) ? a21 : 0;

  const samples: MargulesSample[] = [];
  let minY = -0.3;
  let maxY = 0.3;

  for (let i = 0; i <= steps; i++) {
    const x1 = i / steps;
    const x2 = 1 - x1;
    const lnGamma1 = x2 * x2 * (safeA12 + 2 * (safeA21 - safeA12) * x1);
    const lnGamma2 = x1 * x1 * (safeA21 + 2 * (safeA12 - safeA21) * x2);
    const lnRatio = lnGamma1 - lnGamma2;

    // Exact analytical derivatives with respect to x1
    const dLnGamma1 =
      -2 * x2 * (safeA12 + 2 * (safeA21 - safeA12) * x1) +
      2 * x2 * x2 * (safeA21 - safeA12);
    const dLnGamma2 =
      2 * x1 * (safeA21 + 2 * (safeA12 - safeA21) * x2) -
      2 * x1 * x1 * (safeA12 - safeA21);

    if (lnGamma1 < minY) minY = lnGamma1;
    if (lnGamma1 > maxY) maxY = lnGamma1;
    if (lnGamma2 < minY) minY = lnGamma2;
    if (lnGamma2 > maxY) maxY = lnGamma2;
    if (lnRatio < minY) minY = lnRatio;
    if (lnRatio > maxY) maxY = lnRatio;

    samples.push({
      x1,
      x2,
      lnGamma1,
      lnGamma2,
      lnRatio,
      dLnGamma1,
      dLnGamma2,
    });
  }

  // Trapezoidal integration of ln(gamma1 / gamma2)
  let signedArea = 0;
  let positiveArea = 0;
  let negativeArea = 0;
  const dx = 1 / steps;
  for (let i = 0; i < steps; i++) {
    const avg = 0.5 * (samples[i].lnRatio + samples[i + 1].lnRatio);
    const seg = avg * dx;
    signedArea += seg;
    if (seg >= 0) positiveArea += seg;
    else negativeArea += seg;
  }

  const pad = Math.max(0.25, (maxY - minY) * 0.14);
  return {
    samples,
    signedArea,
    positiveArea,
    negativeArea,
    residual: Math.abs(signedArea),
    yRange: [minY - pad, maxY + pad],
  };
}
