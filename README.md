# IChO Phase Atlas

![React](https://img.shields.io/badge/React-19-1D4ED8?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![KaTeX](https://img.shields.io/badge/Math-KaTeX-0F766E?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest-B45309?style=flat-square)

An interactive physical-chemistry studio for mastering phase equilibria, Gibbs free-energy landscapes, and separation processes from first principles. Organized with a left-rail chapter sidebar (no top navigation bar), it couples shared thermodynamic state variables ($T$, $P$, composition $\mathbf{x}$, interaction energy $\Omega$, and model modes) directly to live plots, **19 lemmas**, **38 randomized quick-check questions**, and **26 original worked Olympiad-style problems**.

## Chapters

1. **01 Phase Rule & Pure (`pure_phase_boundaries`)** — Interactive Gibbs phase rule calculator ($F = C - P + 2$, $C = N - R - S$), single-component $P$–$T$ coexistence maps with supercritical fluid (SCF) shading above $(T_c, P_c)$, normal vs. water-anomaly Clapeyron slopes, and $\mu(T)$ plane crossings.
2. **02 Solutions & Laws (`solutions_activity`)** — Four focused sub-tabs:
   - *Activity & Excess $G^E$*: Raoult vs. Henry standard states, real vapor pressure deviations, and excess Gibbs/enthalpy/entropy curves.
   - *Gas Solubility*: Pressure/temperature Henry’s law curves ($\text{CO}_2$, $\text{O}_2$, $\text{N}_2$ from NIST/Sander data) and supercritical behavior.
   - *Colligative Lab*: Apparent molar mass determination, dissociation ($i > 1$), and association ($i < 1$).
   - *Distribution & Extraction*: Nernst partition law, repeated multi-stage washes vs. single-batch limit, and weak-acid pH dependence.
3. **03 Gibbs & Hulls (`gibbs_convex_hulls`)** — Regular solution $G_m(x, T)$ double wells, interactive tangent ruler with live $|\mu_i^\alpha - \mu_i^\beta|$ residuals, binodal vs. spinodal domes, and two-parameter Margules Gibbs–Duhem area test.
4. **04 Binary Projections (`binary_projections`)** — Ideal, minimum/maximum azeotrope, and hetero-azeotrope $T$–$x$–$y$ diagrams, molar lever rule, pressure-swing shift, RK4 Rayleigh differential distillation, and interactive **McCabe–Thiele theoretical plate stepping** with Fenske $N_{\min}$.
5. **05 Solid-Liquid (`solid_liquid_topologies`)** — Convex-hull eutectic, congruent compound, and peritectic phase maps paired side-by-side with live **cooling curves $T(t)$**, Schröder–van Laar ideal liquidus overlays, and Tammann thermal-arrest triangles.
6. **06 Ternary Triangles (`ternary_triangles`)** — Barycentric coordinates with Viviani projections, Type-I binodal tie-lines and plait point, Alkemade compatibility sub-triangles, distillation boundary residue curves, and isothermal evaporation rays.

## Architecture

```mermaid
flowchart LR
  Sidebar[Editorial Left Sidebar\nChapters · Shared State] --> App[App.tsx]
  State[useThermoState\nShared T, P, x, Ω, Modes] --> App

  App --> P0[OverviewPage]
  App --> P1[PurePhasesPage\n+ PhaseRuleLab]
  App --> P2[SolutionsActivityPage\n+ Gas / Colligative / Extraction]
  App --> P3[GibbsConvexHullsPage]
  App --> P4[BinaryProjectionsPage\n+ McCabeThielePanel]
  App --> P5[SolidLiquidPage\n+ CoolingCurvePanel]
  App --> P6[TernaryTrianglesPage]

  Spec[ichoSpec.ts · lemmaDeepGuides.ts\nlemmaQuestions.ts · solvedProblems.ts] --> LS[LemmaSection + Shuffled LemmaQuiz]
  P1 & P2 & P3 & P4 & P5 & P6 --> LS

  subgraph MathEngine [Pure Thermodynamic Math Engine]
    PR[phaseRule.ts]
    PP[purePhases.ts]
    SA[solutionsActivity.ts]
    GS[gasSolubility.ts]
    EX[extraction.ts]
    CH[convexHull.ts]
    GL[gibbsLandscape.ts]
    GD[gibbsDuhem.ts]
    BV[binaryVle.ts]
    RY[rayleigh.ts]
    DP[distillationPlates.ts]
    SL[solidLiquid.ts]
    SV[schroderVanLaar.ts]
    CC[coolingCurve.ts]
    TN[ternary.ts]
  end

  P1 --> PR & PP
  P2 --> SA & GS & EX
  P3 --> CH & GL & GD
  P4 --> BV & RY & DP
  P5 --> SL & SV & CC
  P6 --> TN
```

## Scripts

```bash
npm install   # Install dependencies
npm run dev   # Start Vite dev server on port 3000
npm run lint  # TypeScript check (tsc --noEmit)
npm test      # Run Vitest unit & integration suite
npm run build # Build static bundle for GitHub Pages
```
