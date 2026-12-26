import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it} from 'vitest';
import App from '../App';

describe('IChO Phase Atlas integration flows', () => {
  it('renders Hero Overview with Gibbs differential fundamentals and 6-chapter progression', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('navigation', {name: 'Chapters'})).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', {name: 'Primary sections'})
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /See every phase diagram as a Gibbs surface/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Gibbs Free Energy and Exact Differentials/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Study Progression \(Chapters 01–06\)/i,
      })
    ).toBeInTheDocument();

    // Primary hero CTA launches Chapter 01 (Phase Rule & Pure Phases)
    await user.click(screen.getByRole('button', {name: /Start Chapter 01/i}));
    expect(
      screen.getByRole('heading', {
        name: /Phase Rule, Pure Phases, and Clapeyron Equilibria/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Gibbs Phase Rule Explorer/i)).toBeInTheDocument();
  });

  it('reveals verification drill answers and toggles manual tangent ruler on Chapter 03', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', {name: /03\s*Convex Hulls/i}));

    const rulerToggle = screen.getByRole('checkbox', {
      name: /Manual tangent ruler/i,
    });
    await user.click(rulerToggle);
    expect(screen.getByLabelText(/Ruler xα/i)).toBeInTheDocument();

    const showButtons = screen.getAllByRole('button', {
      name: /Show expected check/i,
    });
    await user.click(showButtons[0]);
    expect(screen.getAllByText(/x_α ≈ 0.145/i).length).toBeGreaterThanOrEqual(1);
  });

  it('navigates across all six chapters via sidebar links and switches sub-modes and labs', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 01 Phase Rule & Pure
    await user.click(screen.getByRole('button', {name: /01\s*Phase Rule & Pure/i}));
    await user.click(screen.getByRole('button', {name: /H₂O Triple Point/i}));
    const phaseRuleRegion = screen.getByRole('region', {
      name: /Interactive Gibbs phase rule calculator/i,
    });
    expect(within(phaseRuleRegion).getByText(/F = 0/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', {name: /Water Anomaly/i}));
    expect(screen.getByText(/-13\d\.\d bar\/K/i)).toBeInTheDocument();

    // 02 Solutions & Laws + new lab sub-tabs
    await user.click(screen.getByRole('button', {name: /02\s*Solutions & Laws/i}));
    expect(
      screen.getByRole('heading', {
        name: /Solutions, Gas Solubility, Colligative & Distribution Laws/i,
      })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', {name: 'Gas Solubility'}));
    expect(screen.getByText(/Gas Solubility Controls/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', {name: 'Colligative Lab'}));
    expect(
      screen.getByText(/Molar Mass, Dissociation & Association Simulator/i)
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', {name: 'Distribution & Extraction'}));
    expect(screen.getByText(/Extraction Controls/i)).toBeInTheDocument();

    // 04 Binary VLE + McCabe-Thiele plates
    await user.click(screen.getByRole('button', {name: /04\s*Binary VLE/i}));
    expect(
      screen.getByRole('heading', {
        name: /Binary Projections and Non-Ideal Extremes/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Fractional Distillation: McCabe–Thiele Theoretical Plates/i)
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', {name: 'Hetero-Azeotrope'}));
    expect(screen.getByText(/L₁ \+ L₂ immiscible gap/i)).toBeInTheDocument();

    // 05 Solid-Liquid + side-by-side Cooling Curve
    await user.click(screen.getByRole('button', {name: /05\s*Solid–Liquid/i}));
    expect(
      screen.getByRole('heading', {
        name: /Solid–Liquid Topologies and Compounds/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Cooling Curve T\(t\)/i)).toBeInTheDocument();
    await user.click(
      screen.getByRole('checkbox', {name: /Overlay Schröder–van Laar/i})
    );
    expect(screen.getByText(/Ideal eutectic:/i)).toBeInTheDocument();

    // 06 Ternary
    await user.click(screen.getByRole('button', {name: /06\s*Ternary/i}));
    expect(
      screen.getByRole('heading', {
        name: /Ternary Gibbs Triangles and Tie-Simplices/i,
      })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', {name: 'Alkemade Tie-Triangles'}));
    expect(
      screen.getAllByText(/Active tie-triangle/i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('resets shared state back to defaults using Reset State button', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', {name: /03\s*Convex Hulls/i}));

    const checkbox = screen.getByRole('checkbox', {
      name: /Show spinodal region/i,
    });
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();

    const resetBtns = screen.getAllByRole('button', {name: /Reset State/i});
    await user.click(resetBtns[0]);
    expect(checkbox).toBeChecked();
  });

  it('provides 2 shuffled interactive questions (38 total) for all 19 lemmas and grades correctly', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', {name: /03\s*Convex Hulls/i}));

    const {ICHO_SPEC, SECTION_ORDER} = await import('../data/ichoSpec');
    const {LEMMA_BONUS_QUESTIONS, LEMMA_QUESTIONS} = await import(
      '../data/lemmaQuestions'
    );
    let totalLemmas = 0;
    for (const secId of SECTION_ORDER) {
      for (const lemma of ICHO_SPEC[secId].lemmas) {
        totalLemmas++;
        const q = LEMMA_QUESTIONS[lemma.id];
        const b = LEMMA_BONUS_QUESTIONS[lemma.id];
        expect(q, `Missing Q1 for ${lemma.id}`).toBeDefined();
        expect(b, `Missing Q2 for ${lemma.id}`).toBeDefined();
        expect(q.options.length).toBe(4);
        expect(b.options.length).toBe(4);
      }
    }
    expect(totalLemmas).toBe(19);

    // Find the shuffled radio option whose text matches the true correct option
    const q1 = LEMMA_QUESTIONS.common_tangent_equality;
    const correctText = q1.options[q1.correctIndex];
    const firstFourRadios = screen.getAllByRole('radio').slice(0, 4);
    const matchingRadio = firstFourRadios.find((r) =>
      (r.textContent ?? '').includes(correctText.replace(/\$/g, '').slice(0, 12))
    );
    // Fallback check by exact rendered math content via accessible label/textContent
    const targetRadio =
      matchingRadio ??
      firstFourRadios.find((r) => r.getAttribute('aria-checked') === 'false' && r.textContent?.includes('equal slopes'));
    expect(targetRadio).toBeDefined();
    await user.click(targetRadio!);
    expect(screen.getByText(/● Correct\./i)).toBeInTheDocument();

    // Switch to Q2 bonus question
    const q2Tabs = screen.getAllByRole('tab', {name: /^Q2/i});
    await user.click(q2Tabs[0]);
    expect(screen.queryByText(/● Correct\./i)).not.toBeInTheDocument();
  });

  it('provides deep guides for all 19 lemmas and toggles intuition & derivation', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', {name: /01\s*Phase Rule & Pure/i}));

    const {ICHO_SPEC, SECTION_ORDER} = await import('../data/ichoSpec');
    const {LEMMA_DEEP_GUIDES} = await import('../data/lemmaDeepGuides');
    for (const secId of SECTION_ORDER) {
      for (const lemma of ICHO_SPEC[secId].lemmas) {
        const g = LEMMA_DEEP_GUIDES[lemma.id];
        expect(g, `Missing deep guide for ${lemma.id}`).toBeDefined();
        expect(g.intuition.length).toBeGreaterThan(20);
        expect(g.derivationSteps.length).toBeGreaterThanOrEqual(2);
        expect(g.diagramReading.length).toBeGreaterThan(20);
      }
    }

    const guideBtns = screen.getAllByRole('button', {
      name: /Intuition & step-by-step derivation/i,
    });
    await user.click(guideBtns[0]);
    expect(screen.getByText(/Physical Intuition/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {name: /Hide intuition & derivation/i})
    );
    expect(screen.queryByText(/Physical Intuition/i)).not.toBeInTheDocument();
  });

  it('provides 26 solved Olympiad problems across 6 chapters and toggles solutions', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', {name: /03\s*Convex Hulls/i}));

    const {SECTION_ORDER} = await import('../data/ichoSpec');
    const {SOLVED_PROBLEMS} = await import('../data/solvedProblems');
    expect(SECTION_ORDER.length).toBe(6);
    let totalProblems = 0;
    for (const secId of SECTION_ORDER) {
      const list = SOLVED_PROBLEMS[secId];
      expect(list.length, `Expected at least 3 problems for ${secId}`).toBeGreaterThanOrEqual(3);
      totalProblems += list.length;
      for (const prob of list) {
        expect(prob.solutionSteps.length).toBe(prob.parts.length);
        expect(prob.examinerNote.length).toBeGreaterThan(15);
      }
    }
    expect(totalProblems).toBe(26);

    const showBtns = screen.getAllByRole('button', {
      name: /Show worked solution/i,
    });
    await user.click(showBtns[0]);
    expect(screen.getByText(/6\.975 kJ\/mol/i)).toBeInTheDocument();
    expect(screen.getByText(/419\.5 K/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {name: /Hide worked solution/i})
    );
    expect(screen.queryByText(/6\.975 kJ\/mol/i)).not.toBeInTheDocument();
  });
});
