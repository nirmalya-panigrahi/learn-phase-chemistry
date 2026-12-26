export interface ExtractionStageRow {
  stages: number;
  portionVolumeML: number;
  fractionRemaining: number;
  fractionExtracted: number;
  massRemainingG: number;
}

export interface ExtractionSummary {
  rows: ExtractionStageRow[];
  singleBatchExtracted: number;
  selectedExtracted: number;
  selectedRemaining: number;
  infiniteStageLimitExtracted: number;
}

/**
 * Computes solute fraction remaining after n equal sequential extractions
 * using total organic volume vOrgTotal split into n portions of vOrgTotal/n:
 *   f_n = (V_aq / (V_aq + K_D * V_org_total / n))^n
 * where K_D = c_org / c_aq.
 */
export function fractionRemainingAfterN(
  kd: number,
  vAqML: number,
  vOrgTotalML: number,
  stages: number
): number {
  const safeKd = Math.max(0, kd);
  const safeV1 = Math.max(1e-6, vAqML);
  const safeV2 = Math.max(0, vOrgTotalML);
  const n = Math.max(1, Math.round(stages));
  const perStage = safeV2 / n;
  const ratio = safeV1 / (safeV1 + safeKd * perStage);
  return Math.pow(ratio, n);
}

export function computeExtractionSummary(
  initialMassG: number,
  kd: number,
  vAqML: number,
  vOrgTotalML: number,
  maxStages = 6,
  selectedStages = 3
): ExtractionSummary {
  const safeMass = Math.max(0, initialMassG);
  const safeKd = Math.max(0, kd);
  const safeV1 = Math.max(1e-6, vAqML);
  const safeV2 = Math.max(0, vOrgTotalML);
  const safeMax = Math.max(1, Math.min(12, Math.round(maxStages)));
  const safeSel = Math.max(1, Math.min(safeMax, Math.round(selectedStages)));

  const rows: ExtractionStageRow[] = [];
  for (let n = 1; n <= safeMax; n++) {
    const fRem = fractionRemainingAfterN(safeKd, safeV1, safeV2, n);
    rows.push({
      stages: n,
      portionVolumeML: safeV2 / n,
      fractionRemaining: fRem,
      fractionExtracted: 1 - fRem,
      massRemainingG: safeMass * fRem,
    });
  }

  const singleBatchExtracted = rows[0].fractionExtracted;
  const selectedRow = rows[safeSel - 1];
  const infiniteStageLimitExtracted =
    1 - Math.exp(-(safeKd * safeV2) / safeV1);

  return {
    rows,
    singleBatchExtracted,
    selectedExtracted: selectedRow.fractionExtracted,
    selectedRemaining: selectedRow.fractionRemaining,
    infiniteStageLimitExtracted,
  };
}

/**
 * Effective distribution ratio D for a weak monoprotic acid HA (only neutral HA extracts):
 *   D = K_D / (1 + K_a / [H+])
 */
export function acidDistributionRatio(
  kd: number,
  pKa: number,
  pH: number
): number {
  const safeKd = Math.max(0, kd);
  return safeKd / (1 + Math.pow(10, pH - pKa));
}

/**
 * Effective distribution ratio D when solute dimerizes in the organic phase (2A_org <-> A2_org):
 *   D = K_D * (1 + 2 * K_dim * K_D * c_aq)
 */
export function dimerizingDistributionRatio(
  kd: number,
  kDim: number,
  cAq: number
): number {
  const safeKd = Math.max(0, kd);
  const safeKDim = Math.max(0, kDim);
  const safeC = Math.max(0, cAq);
  return safeKd * (1 + 2 * safeKDim * safeKd * safeC);
}
