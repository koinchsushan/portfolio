import type { ResearchItem } from './types'

// Per owner instruction (spec §2), these three read as research studies, not
// dissertations , none of the display titles below uses that word, even
// though the flight price study was Sushan's dissertation.
export const research: ResearchItem[] = [
  {
    title: 'How people solve a card puzzle',
    repo: 'github.com/koinchsushan/CardsProblemAnalysis',
    year: '2025/26',
    stack: ['Python', 'Flask', 'Pandas', 'Chart.js', 'SQLite', 'Render'],
    licence: 'MIT',
    liveDemo: false,
    summary: 'I led the engineering, and co-authored the paper. Blank hint cards roughly doubled success.',
    blurb:
      "A psychology study by London Metropolitan University and the University of Sussex: 845 trials, 228 participants, four conditions. I combined five researchers' separate analyses into one web app, with trial replay, heatmaps and an eight-part dashboard, and wrote about 77% of the code. New data can be uploaded, checked and rolled back in one click, backed by 21 tests. The paper is under review.",
  },
  {
    title: 'Forecasting UK housing affordability risk',
    repo: 'github.com/koinchsushan/houseAffordabilityDSS',
    year: '2025/26',
    // Owner's own project summary, given in session on 2026-09-11. Every
    // figure is his: 3.5x earnings in 1997 to 7.7x in 2024 (England; ONS), no region back
    // below the ONS five-times benchmark since 2004 (the North East sat at
    // exactly 5.0 in 2025, so "below" is the accurate word, not "above five
    // everywhere"), five government datasets in a 29-year regional panel,
    // cross-validated R-squared 0.9805 for fixed-effects OLS against 0.9676
    // for the overfitting Random Forest, and no region forecast to reach a
    // lower risk tier by 2030.
    // Stack read from the repo's own imports (github.com/koinchsushan/
    // houseAffordabilityDSS, 2026-09-11), not its requirements.txt, which is a
    // full environment freeze listing packages the code never imports.
    stack: ['Python', 'Pandas', 'statsmodels', 'scikit-learn', 'SHAP', 'Matplotlib'],
    summary:
      'No region has returned below five times earnings since 2004, and none is forecast to reach a lower risk tier by 2030.',
    blurb:
      "In England a typical home cost 3.5 times earnings in 1997 and 7.7 times in 2024. This decision-support tool joins five government datasets into a 29-year regional panel, forecasts every region to 2030, and turns the result into policy recommendations. The interpretable model won: fixed-effects regression scored an R-squared of 0.98, against 0.97 for a Random Forest that overfitted.",
  },
  {
    title: 'Predicting flight price spikes',
    repo: 'github.com/koinchsushan/flight-price-dissertation',
    // Owner's own account of the study, given in session on 2026-09-11.
    // Every figure below is his: 1,943,082 fare records across 63,301
    // flights, ROC AUC around 0.86, three false alarms in four warnings at a
    // useful catch rate, the LSTM losing every statistical comparison, and
    // the 28x cost ratio above which it is still the right model to deploy.
    // Stack read from the repo's own imports (github.com/koinchsushan/
    // flight-price-dissertation, 2026-09-11). Polars is scripts/build_subset.py,
    // which cut the 82-million-row source file down; PyTorch is the LSTM.
    stack: ['Python', 'Polars', 'Pandas', 'statsmodels', 'XGBoost', 'PyTorch', 'scikit-learn'],
    summary:
      'The LSTM lost every statistical comparison, yet is the right model once a missed rise costs 28 times a false alarm.',
    blurb:
      "Comparison sites tell you what a fare is. This study asks whether you can tell it is about to jump. I tested three families of model on 1,943,082 fare records from 63,301 US flights. Rises are predictable better than chance, but at a useful catch rate three warnings in four are false alarms. So the right model depends on what each mistake costs you.",
  },
]
