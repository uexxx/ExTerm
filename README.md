<div align="center">
  <img src="assets/exterm-readme-hero.svg" alt="EXTERM LABS — ExTerm Workstation, multi-asset quantitative trading terminal" width="100%" />
</div>

<div align="center">

# ExTerm v18.9.0

### The $0, local-first trading workstation for Stocks, Crypto, On-Chain DEX tokens and Prediction Markets — with 250 autonomous 24/7 bots that learn from every closed trade.

**Your money never leaves your broker, exchange or wallet.** ExTerm holds no funds and no keys, starts in PAPER TRADING, and
runs entirely on your own computer.

<p>
  <a href="https://github.com/uexxx/ExTerm/releases/download/v18.9.0/ExTerm-v18.9.0-Runtime.zip"><img src="https://img.shields.io/badge/download-ExTerm--v18.9.0--Runtime.zip-F5C84B?style=for-the-badge" alt="Download ExTerm-v18.9.0-Runtime.zip"></a>
  <img src="https://img.shields.io/badge/price-%240-2fd08a?style=for-the-badge" alt="$0">
  <img src="https://img.shields.io/badge/quant%20engines-70-F5C84B?style=for-the-badge" alt="70 quant engines">
  <img src="https://img.shields.io/badge/indicators-137-F5C84B?style=for-the-badge" alt="137 indicators">
  <img src="https://img.shields.io/badge/backtestable%20strategies-134-CBD5E1?style=for-the-badge" alt="134 backtestable strategies">
  <img src="https://img.shields.io/badge/custody-zero-2fd08a?style=for-the-badge" alt="zero custody">
  <img src="https://img.shields.io/badge/license-proprietary-07080B?style=for-the-badge" alt="Proprietary license">
</p>
<p>
  <a href="https://www.instagram.com/exterm.labs"><img src="https://img.shields.io/badge/Instagram-@exterm.labs-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram @exterm.labs"></a>
  <a href="https://x.com/ExTermLabs"><img src="https://img.shields.io/badge/X%20(Twitter)-@ExTermLabs-000000?style=for-the-badge&logo=x&logoColor=white" alt="X / Twitter @ExTermLabs"></a>
</p>

**⬇ [Download ExTerm-v18.9.0-Runtime.zip](https://github.com/uexxx/ExTerm/releases/download/v18.9.0/ExTerm-v18.9.0-Runtime.zip)** — unzip, double-click **`Start-ExTerm.bat`**, done.

<img src="docs/screenshots/01-hero-overview.png" alt="ExTerm overview at 1440×900: the 48px command bar with the four markets, a live BTC chart with the order ticket, Alpha signals and autonomous paper bots" width="100%">

</div>

---

## 🏗 Architecture

ExTerm is one hardened browser bundle plus a small launcher that runs three local processes. Nothing is hosted by ExTerm Labs.

| Process | Port | Role |
|---|---|---|
| Launcher & UI server | `127.0.0.1:8765` | Serves the page, market-data allow-list proxy, SQLite WAL candle and trade vaults, the 24/7 bot scheduler |
| Sniper daemon | `127.0.0.1:8767` | Isolated On-Chain DEX scanner and sniper worker |
| Predictions daemon | `127.0.0.1:8768` | Isolated Kalshi / Polymarket odds, arbitrage, grading and paper fills |

- **`bot_brain` — < 5 ms decisions, 250-bot fan-out.** Every autonomous bot is scored by Soft Log-Odds Bayesian Pooling of
  edge, order-book imbalance and HMM regime probabilities, then sized on a smooth convex Kelly ramp — no hard binary vetoes.
- **`evolution_engine` — 70 quant systems** in five pillars: Signal (Hawkes, Kalman, wavelets, transfer entropy, fractional
  differencing, Kyle λ, OU half-life), Execution & Sizing (Almgren-Chriss slicing, Snell-envelope trailing, skew-aware Kelly,
  icebergs), Darwinian / RL (CMA-ES, MAP-Elites, differential evolution, block bootstrap, Shapley attribution, quantile critics,
  world-model rollouts, PPO clipping, islands, lexicase), Predictions (hierarchical shrinkage, LMSR flow, basket arbitrage,
  Brownian-bridge odds, CVaR caps, Free-Roll hedges, self-pruning Alpha alerts) and Microstructure (ghost-wall and vacuum
  detection, Vickrey routing, ΔOBI acceleration, fee / funding carry, CFR, latency governor, DNA Health 0–100).
- **Local custody, verified.** Secrets are AES-256-GCM encrypted at rest; the page is pinned by SHA-256 CSP hashes and every
  runtime file is listed in `dist/SHA256SUMS.txt`.
- **$0 fees.** No subscription, no account, no per-trade cut.
- **Never a blank chart.** Candles persist in a SQLite WAL cache across restarts. If GeckoTerminal answers HTTP 429, ExTerm
  falls back in < 100 ms to DexScreener, the local cache or a live-tick synthesizer, with a subtle **Cached / Live Tick Feed** badge.

---

## 📈 Stocks

Five desks per market: **01 Chart & Trade · 02 Screener & Momentum · 03 Alpha Recs · 04 Positions · 05 Top Traders**, switched
with `1`–`5` and `Alt+1` (Stocks).

<img src="docs/screenshots/02-stocks-desk.png" alt="01 Chart & Trade on NVDA: candles with plotted levels, the order ticket with bracket, stop and take-profit, and the live tape" width="100%">

- Pro chart with 137 indicators, plotted morning levels, gamma walls and 6-timeframe confluence.
- One-click bracket, stop and ATR-trail orders, every one passing the pre-trade risk firewall.

<img src="docs/screenshots/03-stocks-screener.png" alt="03 Alpha Recs for stocks: graded A+ to C signals with Evolution score, Kelly size, consensus and catalyst columns" width="100%">

- Alpha Recs graded A+ → C, re-scored by the evolution engine (entropy consensus, archetype multiplier, Kelly fraction).
- Gap continuation vs fade, opening-range, Form 4 insider decay, PEAD and RVOL tiers learned per sector.

---

## ₿ Crypto & On-Chain DEX

`Alt+2` Crypto and `Alt+3` On-Chain DEX share the same five desks, plus the Sniper and the Momentum Matrix.

<img src="docs/screenshots/04-crypto-desk.png" alt="Crypto 01 Chart & Trade on ETH: candles, order-book depth, order ticket and the live tape" width="100%">

- Spot and perpetual data with order-book imbalance, VPIN toxicity and funding carry in every signal.

<img src="docs/screenshots/05-onchain-dex-sniper.png" alt="On-Chain DEX 01 Chart & Trade on a pool: candles with the Cached / Live Tick Feed badge, pool stats, safety scan and swap ticket" width="100%">

- Pool charts that never fail to load, token safety scans, liquidity-vacuum and ghost-wall detection, a take-profit ladder learned
  from post-exit excursions.

<img src="docs/screenshots/06-momentum-matrix.png" alt="02 Screener radar: the split-screen Momentum Matrix with the Live Catalyst Flow cards and Trade Now / Bracket buttons" width="100%">

- The Momentum Matrix ranks surges across timeframes; Live Catalyst Flow puts Trade Now and Bracket one click away.

---

## 🎲 Prediction Markets

`Alt+4` opens Predictions with its own six desks: Odds, Radar & Arb, Alpha Recs, 1M-path Simulator, Forecasters and Bots.

<img src="docs/screenshots/07-predictions-odds.png" alt="Predictions 01 Odds: Kalshi and Polymarket market cards with YES / NO prices, volume and expiry" width="100%">

- Venue-consensus odds with Platt / isotonic calibration and per-category +EV floors.

<img src="docs/screenshots/08-predictions-radar-arb.png" alt="Predictions 02 Radar & Arb: cross-venue spreads and multi-outcome basket arbitrage" width="100%">

- Cross-venue and multi-outcome basket arbitrage (Σ YES < $1) with LMSR informed-flow flags.

<img src="docs/screenshots/09-predictions-alpha-recs.png" alt="Predictions 03 Alpha Recs: graded event contracts with fair value, edge, Kelly stake and Free-Roll hedge" width="100%">

- Graded recs with Free-Roll hedges once a position is ≥ +12 %, and alerts that self-prune from their own 15 m / 1 h / 4 h results.

<img src="docs/screenshots/10-predictions-1m-sim.png" alt="Predictions 04 Simulator: one-million-path dual-side backtest with YES and NO legs, fair value and out-of-sample Brier" width="100%">

- One-million-path QMC jump-diffusion simulation of both legs, with a 70 / 30 out-of-sample Brier score.

<img src="docs/screenshots/11-predictions-forecasters.png" alt="Predictions 05 Forecasters: ranked forecasters with Brier, ROI and copy controls" width="100%">

- Forecasters ranked by Brier and ROI; copy-mirroring runs 24/7 under your own limits.

---

## 🧭 Global Command Centers

**06 Bots · 🏆 Top 100 · 07 Portfolio · 08 Settings** and **Ctrl+K** Spotlight work across all four markets.

<img src="docs/screenshots/12-autonomous-bots.png" alt="06 Sniper & 24/7 Bots: autonomous paper bots with strategy, symbol, PnL, generation and status" width="100%">

- Launch up to 250 autonomous 24/7 bots in PAPER; each learns from its own closed trades.

<img src="docs/screenshots/13-evolution-lab.png" alt="The 3-column Why & Learned lab: evolution changelog, Brier reliability curve with generation fitness, and genome cards with DNA Health" width="100%">

- The Why & Learned lab shows every mutation, rollback and distilled rule, the reliability curve, and each genome's DNA Health.

<img src="docs/screenshots/14-top-100-drawer.png" alt="The Top 100 Most Profitable Bots drawer over 01 Chart & Trade: This Market | All 4 Markets, ranked bots with Clone and Deploy" width="100%">

- 🏆 Top 100 ranks bots by realised PnL, profit factor and Brier; Clone or Deploy in two clicks.

<img src="docs/screenshots/15-portfolio-ledger.png" alt="07 Portfolio & Ledger: equity curve, KPIs and the trade ledger with quick-sell buttons" width="100%">

- One ledger for every market: equity curve, 7 KPIs, quick-sells at 10 / 20 / 40 / 50 / 100 %.

<img src="docs/screenshots/16-settings-vault.png" alt="08 Settings: risk, evolution mode and the encrypted key vault with all secret fields empty" width="100%">

- Risk limits, Evolution Mode, Max Drift Cap and the encrypted key vault (shown empty).

---

## 🛡 Security Audits, Legal & 1-Click Local Launch

**Security.** Zero custody, `127.0.0.1`-only processes, SHA-256-pinned CSP, magic-byte image parsing, SSRF-proof link
handling, and a source-free runtime with a full `dist/SHA256SUMS.txt` manifest. See [`SECURITY.md`](SECURITY.md) and the
sanitized [`SECURITY-AUDIT.md`](SECURITY-AUDIT.md) (0 findings).

**Legal.** ExTerm is proprietary software, distributed as a compiled runtime only: All Rights Reserved; reverse engineering,
decompilation and source redistribution are prohibited. See [`LICENSE`](LICENSE) and [`TERMS_OF_USE.md`](TERMS_OF_USE.md).
ExTerm is not financial advice.

**1-Click Local Launch**

1. Install [Python 3.11](https://www.python.org/downloads/) (tick *Add python.exe to PATH*).
2. Download **[ExTerm-v18.9.0-Runtime.zip](https://github.com/uexxx/ExTerm/releases/download/v18.9.0/ExTerm-v18.9.0-Runtime.zip)**
   and check its SHA-256 against the release notes.
3. Unzip it and double-click **`Start-ExTerm.bat`** (or run `python launch.py`). ExTerm opens at `http://127.0.0.1:8765`.

---

## 🗒 Recent Updates

### v18.9.0

- **70 zero-bloat quant engines** in `evolution_engine` and `bot_brain`, surfaced only through the existing Alpha Recs grades,
  the Why & Learned lab and the 🏆 Top 100 drawer.
- **Soft gating everywhere:** hard binary blocks replaced by Log-Odds Bayesian Pooling, HMM soft regime probabilities and a
  smooth convex Kelly ramp; prediction trades between 60 % and 100 % of Min Edge now take a reduced stake.
- **Stronger promotion gates:** block-bootstrap P(edge) and world-model rollouts before any mutation goes live; distilled
  human-readable rules; DNA Health 0–100 on every genome.
- **GeckoTerminal 429 fix:** persistent SQLite WAL candle cache, < 100 ms fallback chain and a Cached / Live Tick Feed badge
  instead of an error.
- **Source-free runtime:** a single ZIP with the hardened bundle, compiled launcher modules and a full SHA-256 manifest.
- Copy-Trade wallet and forecaster mirroring is unchanged.

### v18.8.0

- Auto-evolution engine: contextual bandits, Expected-Improvement mutations, crossover, Pareto species niches, held-out and
  flash-crash promotion gates, drift detection and automatic rollbacks.
- 🏆 Top 100 Bots drawer and the 3-column Why & Learned lab; Evolution Mode and Max Drift Cap in 08 Settings.
- Immediate exit grading for Predictions, and screenshot / link hardening on all three local ports.
