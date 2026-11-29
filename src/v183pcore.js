/* Copyright (c) 2026 ExTerm Labs. All Rights Reserved. Free for personal, non-commercial use. Copying, modifying, reverse-engineering, cloning, or redistributing source or derivative works without express written permission from ExTerm Labs is strictly prohibited. */
/* ExTerm v18.3 core, part 2 (pure, no DOM): Stocks · Crypto · On-Chain DEX only.
   · tfs        ONE monotonic tfSeq++ store for every timeframe surface (Co-Pilot 1s–1M, Pulse 1m–24h + Density, Tape 10s–1h,
                PnL Wallets 24h–30d, Bot Radar 1h–7d, Backtest Lab 1s–1M): a token is live only while it is the surface's newest
   · pulse      Market Bubbles & Surge Pulse: ONE frame per (timeframe, filter, Safe Only, density) feeds all 4 views (Bubbles · Tiles ·
                Radar · Table) + Buy Pressure + ⚡ Velocity Surge Ratio + Smart-Money / Insider halos at once; adjacent timeframes are
                pre-computed into a RAM cache so a click is a lookup
   · rug        Rug Shield v2 (Lanes 3 & 23): honeypot · < $25K liquidity · > 4σ wash-volume spike
   · pine       a Pine Script v5 subset compiler + bar-by-bar evaluator (strategy / indicator, ta.*, input.*, strategy.entry/exit/close)
   · bt         backtest engine (next-bar fills, slippage bp, commission % or DEX gas $, % equity or $ risk sizing, stop / limit exits),
                metrics (win rate, profit factor, Sharpe, Sortino, max DD, EV), 1,000-path Monte Carlo, walk-forward OOS split
   · prop       prop-firm challenges ($25K–$200K · Phase 1 / Phase 2 / Funded / custom): target, daily loss (flatten + lock before the
                breach), trailing / static drawdown, consistency ≤ 30 %, min trading days, shared risk caps
   · risk       Lane 18 pre-trade firewall, Lane 26 PAPER / LIVE book isolation, open-positions console maths, SHA-256 hash-chain audit,
                autonomous bot + copy-bot order selection, ticket side labels, asset classes, screener, session briefing */
const V183P = (() => {
  const P = {};
  P.VERSION = '18.3'; P.GOLD = '#F5C84B'; P.RED = '#EF4444';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const num = (x, d) => (Number.isFinite(+x) ? +x : d == null ? 0 : d);

  /* ══ 0. asset classes (Options, Futures and Academy are permanently out of scope) ══ */
  P.CLASSES = [['all', 'All'], ['stocks', 'Stocks'], ['crypto', 'Crypto'], ['onchain', 'On-Chain DEX']];
  /* v18.3.1: every spelling of the on-chain bucket (dex · onchain · on-chain · On-Chain DEX · oc:<chain>:) is ONE class */
  P.normCls = (c) => { const s = String(c == null ? '' : c).trim().toLowerCase().replace(/[\s_]+/g, '-'); if (!s || s === 'all') return 'all'; if (/^(dex|onchain|on-chain|on-chain-dex|oc|defi)$/.test(s)) return 'onchain'; if (/^(stock|stocks|equity|equities|0dte|stocks-\/-0dte)$/.test(s)) return 'stocks'; if (/^(crypto|perps?|crypto-\/-perps|spot)$/.test(s)) return 'crypto'; return s; };
  P.classOf = (sym, mkt) => { const m = mkt ? P.normCls(mkt) : ''; if (m === 'onchain' || m === 'stocks' || m === 'crypto') return m; const s = String(sym || ''); if (/^(oc|dex):/i.test(s)) return 'onchain'; if (/-(USD|USDT|USDC|PERP)$/i.test(s) || /^(BTC|ETH|SOL|XRP|DOGE|AVAX|LINK|SUI|HYPE)$/i.test(s)) return 'crypto'; return 'stocks'; };
  P.inClass = (sym, cls, mkt) => { const c = P.normCls(cls); return c === 'all' || P.classOf(sym, mkt) === c; };
  /* the order ticket header: BUY | SELL for Stocks & Crypto, SWAP BUY | SWAP SELL for On-Chain DEX */
  P.ticketSides = (sym) => (P.classOf(sym) === 'onchain' ? ['SWAP BUY', 'SWAP SELL'] : ['BUY', 'SELL']);

  /* ══ 1. ONE monotonic tfSeq store ══ */
  P.TFS = {
    copilot: ['1s', '5s', '15s', '1m', '5m', '15m', '1h', '4h', '1d', '1w', '1M'],
    pulse: ['1m', '5m', '15m', '1h', '4h', '24h'],
    density: ['1', '2', '3'],
    tape: ['10s', '60s', '5m', '15m', '1h'],
    wallets: ['24h', '7d', '30d'],
    radar: ['1h', '4h', '1d', '7d'],
    lab: ['1s', '5s', '15s', '1m', '5m', '15m', '1h', '4h', '1d', '1w', '1M'],
  };
  P.TF_SEC = { '1s': 1, '5s': 5, '10s': 10, '15s': 15, '60s': 60, '1m': 60, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400, '24h': 86400, '7d': 604800, '1w': 604800, '30d': 2592000, '1M': 2592000 };
  P.tfStore = (init) => {
    const S = { seq: 0, cur: {}, last: {}, log: [] };
    for (const k of Object.keys(P.TFS)) S.cur[k] = (init && init[k]) || P.TFS[k][Math.min(3, P.TFS[k].length - 1)];
    /* set → a token {s, v, seq}; null when the value is not legal on that surface */
    S.set = (s, v) => { v = String(v); if (!P.TFS[s] || !P.TFS[s].includes(v)) return null; const seq = ++S.seq; S.cur[s] = v; S.last[s] = seq; S.log.push(seq); if (S.log.length > 64) S.log.shift(); return { s, v, seq }; };
    S.live = (tok) => !!tok && S.last[tok.s] === tok.seq;
    S.get = (s) => S.cur[s];
    /* commit an async answer only if its token is still the newest for the surface (zero stale overwrites) */
    S.commit = (tok, f) => { if (!S.live(tok)) { S.stale = (S.stale || 0) + 1; return false; } f(); return true; };
    return S;
  };
  P.adjacent = (s, v) => { const L = P.TFS[s] || [], i = L.indexOf(String(v)); return [L[i - 1], L[i + 1]].filter(Boolean); };

  /* ══ 2. Rug Shield v2 (Lanes 3 & 23) ══ */
  P.RUG = { minLiq: 25000, washSigma: 4 };
  P.zscore = (x, hist) => { const h = (hist || []).filter(Number.isFinite); if (h.length < 5) return 0; const m = h.reduce((a, b) => a + b, 0) / h.length, sd = Math.sqrt(h.reduce((a, b) => a + (b - m) * (b - m), 0) / h.length); return sd > 0 ? (x - m) / sd : 0; };
  P.rugShield = (r) => {
    const why = [], onchain = P.classOf(r.sym) === 'onchain';
    if (r.honeypot || num(r.sellTax) >= 50) why.push('honeypot');
    if (onchain && r.liq != null && num(r.liq) < P.RUG.minLiq) why.push('illiquid < $25K');
    const z = r.volZ != null ? num(r.volZ) : P.zscore(num(r.vol), r.volHist);
    if (z > P.RUG.washSigma) why.push('wash volume ' + z.toFixed(1) + 'σ');
    return { safe: !why.length, why, z };
  };

  /* ══ 3. Smart-Money & Insider halo, ⚡ Velocity Surge Ratio, buy pressure ══ */
  /* events inside the selected window: 30d-PnL whale accumulations (Lane 5) + SEC Form 4 cluster buys (Lane 6) */
  P.halo = (r, tf, now) => {
    const win = (P.TF_SEC[tf] || 3600) * 1000, t = now || Date.now(), inW = (a) => (a || []).filter((e) => t - num(typeof e === 'object' ? e.t : e) <= win).length;
    const whales = inW(r.whales) + (r.whale30d && !r.whales ? num(r.whale30d) : 0), insiders = inW(r.form4) + (r.form4n && !r.form4 ? num(r.form4n) : 0);
    return { on: whales + insiders > 0, whales, insiders, count: whales + insiders, rings: whales + insiders > 0 ? 2 : 0, text: whales + insiders > 0 ? whales + ' whale' + (whales === 1 ? '' : 's') + ' · ' + insiders + ' insider' + (insiders === 1 ? '' : 's') : '' };
  };
  /* volume acceleration × buy-pressure acceleration over the window vs the window before it */
  P.surge = (s) => { const v = num(s.vol), vp = num(s.volPrev), b = num(s.bp, 0.5), bpp = num(s.bpPrev, 0.5); const va = vp > 0 ? v / vp : v > 0 ? 2 : 1, ba = bpp > 0 ? b / bpp : 1; const x = clamp(va * ba, 0, 99); return { x, label: '⚡ ' + x.toFixed(1) + '×', hot: x >= 2 }; };

  /* ══ 4. ONE pulse frame → all 4 views ══ */
  P.VIEWS = ['bubbles', 'tiles', 'radar', 'table'];
  P.DENSITY_N = 24;
  const GA = Math.PI * (3 - Math.sqrt(5));
  /* universe rows: {sym, liq, honeypot, whales[], form4[], tf: {'1h': {ret, bp, vol, volPrev, bpPrev, volHist}}} */
  P.frame = (uni, tf, o) => {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now(), opt = Object.assign({ cls: 'all', safe: true, density: 1, now: Date.now() }, o || {}); opt.cls = P.normCls(opt.cls);
    const rows = [], blocked = [];
    for (const u of uni || []) {
      const s = (u.tf && u.tf[tf]) || null; if (!s || !Number.isFinite(+s.ret)) continue; if (!P.inClass(u.sym, opt.cls, u.mkt)) continue;
      const rs = P.rugShield({ sym: u.sym, liq: u.liq, honeypot: u.honeypot, sellTax: u.sellTax, vol: s.vol, volHist: s.volHist, volZ: s.volZ });
      const sg = P.surge(s), h = P.halo(u, tf, opt.now), bp = clamp(num(s.bp, 0.5), 0, 1);
      const r = { sym: u.sym, name: u.name, cls: P.classOf(u.sym, u.mkt), ret: +s.ret, bp, bpTxt: Math.round(bp * 100) + '% buys', surge: sg.x, surgeTxt: sg.label, hot: sg.hot, halo: h, safe: rs.safe, trap: rs.why, px: num(s.px || u.px), liq: u.liq, up: +s.ret >= 0 };
      if (!rs.safe) { blocked.push(r); if (opt.safe) continue; }
      rows.push(r);
    }
    const n = P.DENSITY_N * clamp(Math.round(num(opt.density, 1)), 1, 3);
    rows.sort((a, b) => Math.abs(b.ret) * (1 + b.surge) - Math.abs(a.ret) * (1 + a.surge)); const top = rows.slice(0, n);
    const mx = Math.max(1e-9, ...top.map((r) => Math.abs(r.ret))), dens = clamp(num(opt.density, 1), 1, 3);
    /* Bubbles: area ∝ |return|, golden-angle spiral (deterministic, no physics needed for frame 0) */
    const bubbles = top.map((r, i) => ({ sym: r.sym, x: Math.cos(i * GA) * Math.sqrt(i + 0.5) * 0.12, y: Math.sin(i * GA) * Math.sqrt(i + 0.5) * 0.12, r: Math.max(6, (46 / Math.sqrt(dens)) * Math.sqrt(Math.abs(r.ret) / mx)), up: r.up, halo: r.halo.rings, dashed: !r.safe }));
    /* Tiles: rows of weight-proportional cells (weight = |return| × (1 + surge)) */
    const tw = top.map((r) => Math.abs(r.ret) * (1 + r.surge) + 1e-6), per = Math.max(1, Math.ceil(Math.sqrt(top.length))), tiles = [];
    for (let i = 0, row = 0; i < top.length; i += per, row++) { const seg = top.slice(i, i + per), ws = tw.slice(i, i + per), tot = ws.reduce((a, b) => a + b, 0); let x = 0; seg.forEach((r, j) => { const w = ws[j] / tot; tiles.push({ sym: r.sym, x, y: row / Math.ceil(top.length / per), w, h: 1 / Math.ceil(top.length / per), up: r.up, halo: r.halo.rings, dashed: !r.safe }); x += w; }); }
    /* Radar: angle = asset-class sector, radius = 1 − surge share (the hottest surge sits nearest the centre) */
    const SEC = { stocks: 0, crypto: 1, onchain: 2 }, smx = Math.max(1e-9, ...top.map((r) => r.surge)), cnt = { stocks: 0, crypto: 0, onchain: 0 };
    const radar = top.map((r) => { const k = cnt[r.cls]++, a = (SEC[r.cls] + 0.15 + ((k * 0.618) % 0.7)) * ((Math.PI * 2) / 3); const rad = 0.12 + 0.85 * (1 - r.surge / smx); return { sym: r.sym, a, rad, x: Math.cos(a) * rad, y: Math.sin(a) * rad, up: r.up, halo: r.halo.rings, dashed: !r.safe }; });
    /* Table: surge first, then |return| */
    const table = top.slice().sort((a, b) => b.surge - a.surge || Math.abs(b.ret) - Math.abs(a.ret)).map((r) => ({ sym: r.sym, cls: r.cls, ret: (r.ret > 0 ? '+' : r.ret < 0 ? '−' : '') + Math.abs(r.ret).toFixed(2) + '%', bp: r.bpTxt, surge: r.surgeTxt, halo: r.halo.count, safe: r.safe }));
    const bpAll = top.length ? top.reduce((a, r) => a + r.bp, 0) / top.length : 0.5;
    return { tf, cls: opt.cls, safe: opt.safe, density: dens, rows: top, blocked, bubbles, tiles, radar, table, buyPressure: bpAll, ms: (typeof performance !== 'undefined' ? performance : Date).now() - t0 };
  };
  /* the RAM frame cache: (tf, cls, safe, density) → frame; prewarm() fills the timeframes either side of the selected one */
  P.cache = () => {
    const C = { m: new Map(), hits: 0, miss: 0, ver: 0 };
    C.key = (tf, o) => [tf, o.cls || 'all', o.safe === false ? 0 : 1, o.density || 1, C.ver].join('|');
    C.get = (uni, tf, o) => { const k = C.key(tf, o || {}); let f = C.m.get(k); if (f) { C.hits++; return f; } C.miss++; f = P.frame(uni, tf, o); C.m.set(k, f); if (C.m.size > 96) C.m.delete(C.m.keys().next().value); return f; };
    C.prewarm = (uni, tf, o) => { for (const a of P.adjacent('pulse', tf)) if (!C.m.has(C.key(a, o || {}))) { C.m.set(C.key(a, o || {}), P.frame(uni, a, o)); } };
    C.bust = () => { C.ver++; C.m.clear(); };
    return C;
  };

  /* ══ 5. hotkeys + ATR bracket (Lanes 10 & 18) ══ */
  P.PULSE_KEYS = { Enter: 'chart', e: 'bracket', E: 'bracket', w: 'watch', W: 'watch', '0': 'reset' };
  P.atr = (bars, n) => { n = n || 14; if (!bars || bars.length < 2) return 0; let s = 0, k = 0; for (let i = Math.max(1, bars.length - n); i < bars.length; i++) { const b = bars[i], pc = bars[i - 1].c; s += Math.max(b.h - b.l, Math.abs(b.h - pc), Math.abs(b.l - pc)); k++; } return k ? s / k : 0; };
  P.bracket = (px, atr, side, mult) => { const m = mult || 1.5, d = Math.max(px * 0.001, num(atr) * m), long = side !== 'sell'; return { side: long ? 'buy' : 'sell', entry: px, stop: long ? px - d : px + d, tp1: long ? px + d * 2 : px - d * 2, risk: d, mult: m }; };

  /* ══ 6. screener + session briefing (01 24/7 Alpha Recs) ══ */
  P.REGIMES = [['any', 'Any regime'], ['trend-up', 'Trend ↑'], ['trend-down', 'Trend ↓'], ['oversold', 'RSI < 30'], ['overbought', 'RSI > 70']];
  P.regimeOk = (r, g) => { if (!g || g === 'any') return true; const rsi = num(r.rsi, NaN), tr = String(r.trend || r.regime || '').toLowerCase(); if (g === 'oversold') return rsi < 30; if (g === 'overbought') return rsi > 70; if (g === 'trend-up') return /up|bull/.test(tr) || (!tr && r.side === 'buy'); if (g === 'trend-down') return /down|bear/.test(tr) || (!tr && r.side === 'sell'); return true; };
  P.screen = (rows, f) => {
    const o = Object.assign({ cls: 'all', minScore: 0, minLiq: 0, regime: 'any', q: '' }, f || {}), q = String(o.q || '').trim().toLowerCase();
    return (rows || []).filter((r) => r && P.inClass(r.sym, o.cls) && num(r.tierScore != null ? r.tierScore : r.score) >= num(o.minScore) && (num(o.minLiq) <= 0 || num(r.liq != null ? r.liq : r.liquidity, Infinity) >= num(o.minLiq)) && P.regimeOk(r, o.regime) && (!q || String(r.sym).toLowerCase().includes(q) || String(r.ca || '').toLowerCase().includes(q) || String(r.name || '').toLowerCase().includes(q)));
  };
  P.briefing = (rows, n) => (rows || []).slice().sort((a, b) => num(b.tierScore) - num(a.tierScore)).slice(0, n || 5).map((r) => ({ sym: r.sym, cls: P.classOf(r.sym), side: r.side === 'sell' ? 'SHORT' : 'LONG', score: Math.round(num(r.tierScore)), setup: r.setup || '', proof: [r.setup ? r.setup + ' setup' : 'setup', (r.agree || 0) + ' of 6 bots agree', r.mtf ? 'timeframes ' + r.mtf : '', r.consensus != null ? 'consensus ' + Math.round(num(r.consensus) * 100) + '%' : ''].filter(Boolean).join(' · ') }));

  /* ══ 7. Pine Script v5 subset ══ */
  const KW = new Set(['if', 'else', 'and', 'or', 'not', 'var', 'varip', 'true', 'false', 'na', 'for', 'to', 'while']);
  const tokenize = (s, ln) => {
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === ' ' || c === '\t') { i++; continue; }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || ''))) { const m = /^(\d+\.?\d*(e[+-]?\d+)?|\.\d+)/i.exec(s.slice(i)); out.push({ t: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if (c === '"' || c === "'") { let j = i + 1, v = ''; while (j < s.length && s[j] !== c) { v += s[j] === '\\' ? s[++j] : s[j]; j++; } if (j >= s.length) throw new Error('line ' + ln + ': unterminated string'); out.push({ t: 's', v }); i = j + 1; continue; }
      if (/[A-Za-z_]/.test(c)) { const m = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*/.exec(s.slice(i)); out.push({ t: KW.has(m[0]) ? 'k' : 'id', v: m[0] }); i += m[0].length; continue; }
      const two = s.slice(i, i + 2); if (['>=', '<=', '==', '!=', ':=', '+=', '-=', '*=', '/=', '=>'].includes(two)) { out.push({ t: 'op', v: two }); i += 2; continue; }
      if ('+-*/%<>=?:()[],'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
      throw new Error('line ' + ln + ': unexpected character "' + c + '"');
    }
    return out;
  };
  /* Pratt parser over one line's tokens */
  const parseExpr = (tk, ln) => {
    let p = 0; const peek = () => tk[p], eat = (v) => { const t = tk[p]; if (!t || (v && t.v !== v)) throw new Error('line ' + ln + ': expected ' + (v || 'expression') + (t ? ' near "' + t.v + '"' : ' at end of line')); p++; return t; };
    const BP = { or: 1, and: 2, '==': 3, '!=': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
    const prim = () => {
      const t = eat();
      if (t.t === 'n') return { k: 'num', v: t.v };
      if (t.t === 's') return { k: 'str', v: t.v };
      if (t.t === 'k' && (t.v === 'true' || t.v === 'false')) return { k: 'num', v: t.v === 'true' };
      if (t.t === 'k' && t.v === 'na') return { k: 'na' };
      if (t.t === 'k' && t.v === 'not') return { k: 'un', op: 'not', a: expr(7) };
      if (t.v === '-') return { k: 'un', op: '-', a: expr(7) };
      if (t.v === '+') return expr(7);
      if (t.v === '(') { const e = expr(0); eat(')'); return e; }
      if (t.v === '[') { const items = []; if (peek() && peek().v !== ']') { do { items.push(expr(0)); } while (peek() && peek().v === ',' && eat(',')); } eat(']'); return { k: 'tuple', items }; }
      if (t.t === 'id') {
        if (peek() && peek().v === '(') { eat('('); const args = [], named = {}; if (peek() && peek().v !== ')') { do { if (tk[p] && tk[p].t === 'id' && tk[p + 1] && tk[p + 1].v === '=') { const nm = eat().v; eat('='); named[nm] = expr(0); } else args.push(expr(0)); } while (peek() && peek().v === ',' && eat(',')); } eat(')'); return { k: 'call', f: t.v, args, named, id: ++parseExpr.n }; }
        return { k: 'id', v: t.v };
      }
      throw new Error('line ' + ln + ': unexpected "' + t.v + '"');
    };
    const post = (e) => { while (peek() && peek().v === '[') { eat('['); const n = expr(0); eat(']'); e = { k: 'idx', a: e, n, id: ++parseExpr.n }; } return e; };
    const expr = (min) => {
      let l = post(prim());
      for (;;) {
        const t = peek(); if (!t) break;
        if (t.v === '?' && min <= 0) { eat('?'); const a = expr(0); eat(':'); const b = expr(0); l = { k: 'tern', c: l, a, b }; continue; }
        const bp = BP[t.v]; if (bp == null || bp <= min) break; eat(); l = { k: 'bin', op: t.v, a: l, b: expr(bp) };
      }
      return l;
    };
    const e = expr(0); if (p < tk.length) throw new Error('line ' + ln + ': unexpected "' + tk[p].v + '"'); return e;
  };
  parseExpr.n = 0;
  /* compile: indentation blocks → statement tree; returns {ok, ast, meta, inputs} or {ok:false, line, error} */
  P.pineCompile = (src) => {
    const lines = String(src || '').replace(/\r/g, '').split('\n'); let version = null; const meta = { kind: null, title: '', overlay: false };
    const rows = [];
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i], vm = /^\s*\/\/\s*@version\s*=\s*(\d+)/.exec(raw); if (vm) { version = +vm[1]; continue; }
      let s = raw.replace(/\/\/.*$/, ''); if (!s.trim()) continue;
      while (/(\b(and|or)|[+\-*/,(?:=]|:=)\s*$/.test(s.trim()) && i + 1 < lines.length) { i++; s += ' ' + lines[i].replace(/\/\/.*$/, '').trim(); } // line continuation
      rows.push({ ind: (/^[ \t]*/.exec(s)[0].replace(/\t/g, '    ')).length, s: s.trim(), ln: i + 1 });
    }
    try {
      if (version !== 5) throw new Error('line 1: Pine Script v5 needs "//@version=5" on the first line');
      let k = 0;
      const block = (ind) => {
        const out = [];
        while (k < rows.length && rows[k].ind >= ind) {
          if (rows[k].ind > ind) throw new Error('line ' + rows[k].ln + ': unexpected indentation');
          const r = rows[k++], tk = tokenize(r.s, r.ln);
          if (tk[0].t === 'k' && tk[0].v === 'if') { const c = parseExpr(tk.slice(1), r.ln), body = k < rows.length && rows[k].ind > ind ? block(rows[k].ind) : []; let els = null;
            if (k < rows.length && rows[k].ind === ind && /^else\b/.test(rows[k].s)) { const er = rows[k]; if (/^else\s+if\b/.test(er.s)) { rows[k] = Object.assign({}, er, { s: er.s.replace(/^else\s+/, '') }); els = block(ind).splice(0, 1); k = k; } else { k++; els = k < rows.length && rows[k].ind > ind ? block(rows[k].ind) : []; } }
            out.push({ k: 'if', c, body, els, ln: r.ln }); continue; }
          if (tk[0].t === 'k' && (tk[0].v === 'for' || tk[0].v === 'while')) throw new Error('line ' + r.ln + ': loops are not supported in the ExTerm Pine subset (use ta.* series functions)');
          if (tk[0].t === 'op' && tk[0].v === '[') { const j = tk.findIndex((t) => t.v === '='); if (j < 0) throw new Error('line ' + r.ln + ': tuple needs "="'); const names = tk.slice(1, j - 1).filter((t) => t.t === 'id').map((t) => t.v); out.push({ k: 'tset', names, e: parseExpr(tk.slice(j + 1), r.ln), ln: r.ln }); continue; }
          let o = 0, isVar = false; if (tk[0].t === 'k' && (tk[0].v === 'var' || tk[0].v === 'varip')) { isVar = true; o = 1; }
          if (tk[o] && tk[o].t === 'id' && /^(float|int|bool|string|color)$/.test(tk[o].v) && tk[o + 1] && tk[o + 1].t === 'id') o++;
          if (tk[o] && tk[o].t === 'id' && tk[o + 1] && ['=', ':=', '+=', '-=', '*=', '/='].includes(tk[o + 1].v)) {
            const name = tk[o].v, op = tk[o + 1].v; if (name.includes('.')) throw new Error('line ' + r.ln + ': cannot assign to ' + name);
            out.push({ k: 'set', name, op, isVar, e: parseExpr(tk.slice(o + 2), r.ln), ln: r.ln }); continue;
          }
          const e = parseExpr(tk, r.ln);
          if (e.k === 'call' && (e.f === 'strategy' || e.f === 'indicator')) { meta.kind = e.f; meta.title = e.args[0] && e.args[0].k === 'str' ? e.args[0].v : ''; meta.overlay = !!(e.named.overlay && e.named.overlay.v); continue; }
          out.push({ k: 'expr', e, ln: r.ln });
        }
        return out;
      };
      const ast = block(0);
      if (!meta.kind) throw new Error('line 1: declare strategy("…") or indicator("…")');
      const inputs = []; const walk = (n) => { if (!n || typeof n !== 'object') return; if (n.k === 'call' && /^input(\.|$)/.test(n.f)) inputs.push({ f: n.f, def: n.args[0] && n.args[0].v, title: (n.named.title && n.named.title.v) || (n.args[1] && n.args[1].v) || '' }); for (const v of Object.values(n)) if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') walk(v); };
      ast.forEach(walk);
      return { ok: true, ast, meta, inputs, version };
    } catch (e) { const m = /line (\d+)/.exec(e.message); return { ok: false, line: m ? +m[1] : 0, error: e.message }; }
  };
  /* run the compiled script bar by bar → {orders[i], plots, series} (orders are executed by P.backtest) */
  P.pineRun = (prog, bars, o) => {
    if (!prog || !prog.ok) throw new Error((prog && prog.error) || 'not compiled');
    const opt = o || {}, H = {}, CS = new Map(), NH = new Map(), varInit = new Set(), orders = [], plots = {}; let i = 0;
    const isNa = (x) => x == null || (typeof x === 'number' && Number.isNaN(x));
    const pos = { size: 0, equity: num(opt.capital, 10000) };
    const st = (id) => { let s = CS.get(id); if (!s) { s = { h: [], last: -1, out: undefined, a: {} }; CS.set(id, s); } return s; };
    const BUILTIN = { open: (b) => b.o, high: (b) => b.h, low: (b) => b.l, close: (b) => b.c, volume: (b) => b.v || 0, hl2: (b) => (b.h + b.l) / 2, hlc3: (b) => (b.h + b.l + b.c) / 3, ohlc4: (b) => (b.o + b.h + b.l + b.c) / 4, time: (b) => b.t * 1000 };
    const hist = (name, n) => { if (BUILTIN[name]) { const b = bars[i - n]; return b ? BUILTIN[name](b) : NaN; } const h = H[name]; if (!h) throw new Error('unknown variable "' + name + '"'); const v = h[i - n]; return v === undefined ? NaN : v; };
    const ser = (s, x, len) => { s.h.push(x); if (s.h.length > Math.max(len || 0, 2) + 2) s.h.shift(); return s.h; };
    const sma = (h, n) => { if (h.length < n) return NaN; let t = 0; for (let k = h.length - n; k < h.length; k++) { if (isNa(h[k])) return NaN; t += h[k]; } return t / n; };
    const ema = (s, x, n, alpha) => { const a = alpha || 2 / (n + 1); if (isNa(x)) return s.e === undefined ? NaN : s.e; if (s.e === undefined || isNaN(s.e)) { s.seed = (s.seed || []); s.seed.push(x); if (s.seed.length < n) return NaN; s.e = s.seed.reduce((p, q) => p + q, 0) / n; return s.e; } s.e = a * x + (1 - a) * s.e; return s.e; };
    const sub = (s, k) => s.a[k] || (s.a[k] = { h: [], a: {} });
    const TA = {
      sma(s, [x, n]) { return sma(ser(s, x, n), n); },
      ema(s, [x, n]) { return ema(s, x, n); },
      rma(s, [x, n]) { return ema(s, x, n, 1 / n); },
      wma(s, [x, n]) { const h = ser(s, x, n); if (h.length < n) return NaN; let t = 0, w = 0; for (let k = 0; k < n; k++) { const v = h[h.length - n + k]; t += v * (k + 1); w += k + 1; } return t / w; },
      rsi(s, [x, n]) { const pv = s.pv; s.pv = x; if (pv === undefined || isNa(x)) return NaN; const d = x - pv, up = ema(sub(s, 'u'), Math.max(d, 0), n, 1 / n), dn = ema(sub(s, 'd'), Math.max(-d, 0), n, 1 / n); if (isNa(up) || isNa(dn)) return NaN; return dn === 0 ? 100 : up === 0 ? 0 : 100 - 100 / (1 + up / dn); },
      tr(s) { const b = bars[i], pb = bars[i - 1]; return pb ? Math.max(b.h - b.l, Math.abs(b.h - pb.c), Math.abs(b.l - pb.c)) : b.h - b.l; },
      atr(s, [n]) { return ema(s, TA.tr(s), n, 1 / n); },
      stdev(s, [x, n]) { const h = ser(s, x, n); if (h.length < n) return NaN; const m = sma(h, n); let t = 0; for (let k = h.length - n; k < h.length; k++) t += (h[k] - m) * (h[k] - m); return Math.sqrt(t / n); },
      bb(s, [x, n, mult]) { const m = TA.sma(sub(s, 'm'), [x, n]), sd = TA.stdev(sub(s, 's'), [x, n]); return [m, m + mult * sd, m - mult * sd]; },
      macd(s, [x, f, sl, sg]) { const a = ema(sub(s, 'f'), x, f), b = ema(sub(s, 's'), x, sl), m = isNa(a) || isNa(b) ? NaN : a - b, sig = isNa(m) ? NaN : ema(sub(s, 'g'), m, sg); return [m, sig, isNa(sig) ? NaN : m - sig]; },
      vwap(s, [x]) { const b = bars[i], day = Math.floor(b.t / 86400); if (s.day !== day) { s.day = day; s.pv = 0; s.vv = 0; } const v = b.v || 1, src = x === undefined ? (b.h + b.l + b.c) / 3 : x; s.pv += src * v; s.vv += v; return s.pv / s.vv; },
      crossover(s, [a, b]) { const r = s.pa !== undefined && s.pa <= s.pb && a > b; s.pa = a; s.pb = b; return r; },
      crossunder(s, [a, b]) { const r = s.pa !== undefined && s.pa >= s.pb && a < b; s.pa = a; s.pb = b; return r; },
      cross(s, [a, b]) { const r = s.pa !== undefined && (s.pa - s.pb) * (a - b) < 0; s.pa = a; s.pb = b; return r; },
      highest(s, [x, n]) { if (n === undefined) { n = x; x = bars[i].h; } const h = ser(s, x, n); return h.length < n ? NaN : Math.max(...h.slice(-n)); },
      lowest(s, [x, n]) { if (n === undefined) { n = x; x = bars[i].l; } const h = ser(s, x, n); return h.length < n ? NaN : Math.min(...h.slice(-n)); },
      change(s, [x, n]) { n = n || 1; const h = ser(s, x, n + 1); return h.length <= n ? NaN : x - h[h.length - 1 - n]; },
    };
    const MATH = { abs: Math.abs, max: Math.max, min: Math.min, round: (x, d) => (d ? Math.round(x * 10 ** d) / 10 ** d : Math.round(x)), sqrt: Math.sqrt, log: Math.log, exp: Math.exp, pow: Math.pow, floor: Math.floor, ceil: Math.ceil, sign: Math.sign, avg: (...a) => a.reduce((p, q) => p + q, 0) / a.length };
    const IN = opt.inputs || {};
    const call = (n) => {
      const f = n.f, A = n.args.map(ev), N = {}; for (const [k, v] of Object.entries(n.named)) N[k] = ev(v);
      if (f.startsWith('ta.')) { const fn = TA[f.slice(3)]; if (!fn) throw new Error('line ?: ' + f + ' is not supported'); const s = st(n.id); if (s.last === i) return s.out; s.last = i; const args = f === 'ta.sma' || f === 'ta.ema' || f === 'ta.rma' || f === 'ta.rsi' || f === 'ta.wma' || f === 'ta.stdev' || f === 'ta.highest' || f === 'ta.lowest' ? [A[0], A[1] != null ? A[1] : N.length] : f === 'ta.atr' ? [A[0] != null ? A[0] : N.length] : f === 'ta.bb' ? [A[0], A[1] != null ? A[1] : N.length, A[2] != null ? A[2] : N.mult] : f === 'ta.macd' ? [A[0], A[1] != null ? A[1] : N.fastlen, A[2] != null ? A[2] : N.slowlen, A[3] != null ? A[3] : N.siglen] : A; s.out = fn(s, args); return s.out; }
      if (f.startsWith('math.')) { const fn = MATH[f.slice(5)]; if (!fn) throw new Error(f + ' is not supported'); return fn(...A); }
      if (f === 'input' || f.startsWith('input.')) { const title = N.title != null ? N.title : A[1]; const def = A[0] != null ? A[0] : N.defval; return title != null && IN[title] != null ? IN[title] : def; }
      if (f === 'nz') return isNa(A[0]) ? (A[1] != null ? A[1] : 0) : A[0];
      if (f === 'na') return isNa(A[0]);
      if (f === 'float' || f === 'int') return f === 'int' ? Math.trunc(A[0]) : +A[0];
      if (f === 'plot' || f === 'plotshape' || f === 'plotchar') { const k = N.title || A[1] || 'plot' + n.id; (plots[k] || (plots[k] = []))[i] = A[0]; return A[0]; }
      if (f === 'alertcondition' || f === 'alert' || f === 'bgcolor' || f === 'hline' || f === 'fill' || f === 'barcolor' || f.startsWith('color.') || f === 'label.new' || f === 'line.new') return NaN;
      if (f === 'strategy.entry') { orders.push({ i, op: 'entry', id: String(A[0]), dir: A[1] === 'short' || A[1] === -1 ? 'short' : 'long', qty: N.qty, stop: N.stop, limit: N.limit }); return NaN; }
      if (f === 'strategy.close') { orders.push({ i, op: 'close', id: String(A[0]) }); return NaN; }
      if (f === 'strategy.close_all') { orders.push({ i, op: 'close_all' }); return NaN; }
      if (f === 'strategy.exit') { orders.push({ i, op: 'exit', id: String(A[0]), from: A[1] != null ? String(A[1]) : N.from_entry, stop: N.stop, limit: N.limit, loss: N.loss, profit: N.profit }); return NaN; }
      if (f === 'strategy.cancel' || f === 'strategy.cancel_all') return NaN;
      throw new Error(f + '() is not supported in the ExTerm Pine subset');
    };
    const ID = { 'strategy.long': 'long', 'strategy.short': 'short', 'ta.vwap': null, 'ta.tr': null, bar_index: null, 'strategy.position_size': null, 'strategy.equity': null, 'syminfo.mintick': 0.01, 'color.green': 0, 'color.red': 0, 'color.blue': 0, 'color.orange': 0, 'color.gray': 0, 'color.white': 0, 'color.yellow': 0, 'color.lime': 0 };
    const ev = (n) => {
      switch (n.k) {
        case 'num': return n.v; case 'str': return n.v; case 'na': return NaN;
        case 'id': {
          if (n.v === 'bar_index') return i; if (n.v === 'strategy.position_size') return pos.size; if (n.v === 'strategy.equity') return pos.equity;
          if (n.v === 'ta.vwap') return call({ f: 'ta.vwap', args: [], named: {}, id: 'vwap:' + n.v });
          if (n.v === 'ta.tr') return TA.tr();
          if (n.v in ID) return ID[n.v]; return hist(n.v, 0);
        }
        case 'idx': { const k = Math.max(0, Math.round(num(ev(n.n)))); if (n.a.k === 'id' && !/^ta\./.test(n.a.v)) return hist(n.a.v, k); const v = ev(n.a); let h = NH.get(n.id); if (!h) { h = []; NH.set(n.id, h); } h[i] = v; const r = h[i - k]; return r === undefined ? NaN : r; }
        case 'un': { const a = ev(n.a); return n.op === 'not' ? !a : -a; }
        case 'tern': return ev(n.c) ? ev(n.a) : ev(n.b);
        case 'tuple': return n.items.map(ev);
        case 'bin': {
          if (n.op === 'and') return !!(ev(n.a) && ev(n.b)); if (n.op === 'or') return !!(ev(n.a) || ev(n.b));
          const a = ev(n.a), b = ev(n.b);
          switch (n.op) { case '+': return typeof a === 'string' || typeof b === 'string' ? String(a) + String(b) : a + b; case '-': return a - b; case '*': return a * b; case '/': return b === 0 ? NaN : a / b; case '%': return a % b; case '>': return a > b; case '<': return a < b; case '>=': return a >= b; case '<=': return a <= b; case '==': return a === b; case '!=': return a !== b; }
          return NaN;
        }
        case 'call': return call(n);
      }
      throw new Error('cannot evaluate node ' + n.k);
    };
    const setv = (name, v) => { (H[name] || (H[name] = []))[i] = v; };
    const exec = (list) => { for (const s of list) {
      try {
        if (s.k === 'set') { if (s.isVar && s.op === '=') { if (varInit.has(s.name)) continue; varInit.add(s.name); } const cur = H[s.name] ? H[s.name][i] : undefined, v = ev(s.e); setv(s.name, s.op === '=' || s.op === ':=' ? v : s.op === '+=' ? cur + v : s.op === '-=' ? cur - v : s.op === '*=' ? cur * v : cur / v); }
        else if (s.k === 'tset') { const v = ev(s.e); s.names.forEach((nm, j) => setv(nm, Array.isArray(v) ? v[j] : NaN)); }
        else if (s.k === 'if') { if (ev(s.c)) exec(s.body); else if (s.els) exec(s.els); }
        else ev(s.e);
      } catch (e) { throw new Error(/^line \d+/.test(e.message) ? e.message : 'line ' + s.ln + ': ' + e.message.replace(/^line \?: /, '')); }
    } };
    const VARS = []; const scan = (L) => { for (const s of L) { if (s.k === 'set' && s.isVar) VARS.push(s.name); if (s.k === 'if') { scan(s.body); if (s.els) scan(s.els); } } }; scan(prog.ast);
    for (i = 0; i < bars.length; i++) {
      for (const v of VARS) if (H[v] && H[v][i - 1] !== undefined) H[v][i] = H[v][i - 1];
      if (opt.onBar) { const st2 = opt.onBar(i, orders); if (st2) { pos.size = st2.size; pos.equity = st2.equity; } }
      exec(prog.ast);
    }
    return { orders, plots, series: H, bars: bars.length };
  };

  /* ══ 8. backtest engine ══ */
  P.PRESETS = {
    'ORB/AVWAP': '//@version=5\nstrategy("ORB / AVWAP", overlay=true)\nlen = input.int(15, "Opening range bars")\nvw = ta.vwap(hlc3)\nhi = ta.highest(high, len)\nlo = ta.lowest(low, len)\natr = ta.atr(14)\nif ta.crossover(close, hi[1]) and close > vw\n    strategy.entry("L", strategy.long)\nif ta.crossunder(close, lo[1]) and close < vw\n    strategy.entry("S", strategy.short)\nstrategy.exit("XL", "L", stop=close - 1.5 * atr, limit=close + 3 * atr)\nstrategy.exit("XS", "S", stop=close + 1.5 * atr, limit=close - 3 * atr)\n',
    'RSI(2)': '//@version=5\nstrategy("RSI(2) mean reversion", overlay=true)\nlo = input.int(10, "Oversold")\nhiT = input.int(90, "Exit level")\nr = ta.rsi(close, 2)\ntrend = ta.sma(close, 200)\nif r < lo and close > trend\n    strategy.entry("L", strategy.long)\nif r > hiT\n    strategy.close("L")\n',
    'Crypto Momentum': '//@version=5\nstrategy("Crypto Momentum", overlay=true)\nfast = ta.ema(close, input.int(12, "Fast EMA"))\nslow = ta.ema(close, input.int(26, "Slow EMA"))\n[m, s, h] = ta.macd(close, 12, 26, 9)\natr = ta.atr(14)\nif ta.crossover(fast, slow) and h > 0\n    strategy.entry("L", strategy.long)\nif ta.crossunder(fast, slow)\n    strategy.close("L")\nstrategy.exit("XL", "L", stop=close - 2 * atr)\n',
    'On-Chain DEX Sniper': '//@version=5\nstrategy("On-Chain DEX Sniper", overlay=true)\nvolMult = input.float(2.5, "Volume spike x")\nv = ta.sma(volume, 20)\n[mid, up, dn] = ta.bb(close, 20, 2)\natr = ta.atr(14)\nif volume > v * volMult and close > up\n    strategy.entry("L", strategy.long)\nif close < mid\n    strategy.close("L")\nstrategy.exit("XL", "L", stop=close - 1.5 * atr, limit=close + 4 * atr)\n',
  };
  P.BT_DEFAULT = { capital: 10000, sizing: 'pct', pct: 10, riskUsd: 100, commPct: 0.05, gasUsd: 0, slipBp: 5, lookback: 1000, split: 0.7, paths: 1000, seed: 7 };
  P.barsPerYear = (tf) => (365 * 86400) / (P.TF_SEC[tf] || 3600);
  P.backtest = (bars, src, cfg) => {
    const c = Object.assign({}, P.BT_DEFAULT, cfg || {}), prog = typeof src === 'string' ? P.pineCompile(src) : src; if (!prog.ok) return { ok: false, error: prog.error, line: prog.line };
    const lb = clamp(Math.round(num(c.lookback, 1000)), 100, 5000), B = (bars || []).slice(-lb); if (B.length < 20) return { ok: false, error: 'need at least 20 bars (have ' + B.length + ')' };
    const isOC = /^oc:/i.test(c.sym || ''), slip = num(c.slipBp) / 1e4, comm = num(c.commPct) / 100, gas = c.gasUsd != null ? num(c.gasUsd) : isOC ? 0.5 : 0;
    let cash = num(c.capital, 10000), p = null, seen = 0; const trades = [], eq = [], pend = [], exits = {};
    const fill = (px, dir, open) => px * (1 + ((dir === 'long') === open ? slip : -slip));
    const close = (j, px, why) => { const x = fill(px, p.dir, false), g = (p.dir === 'long' ? x - p.px : p.px - x) * p.qty, fee = x * p.qty * comm + gas, pnl = g - fee; cash += p.qty * p.px + g - fee; trades.push({ id: p.id, dir: p.dir, i0: p.i, i1: j, t0: B[p.i].t, t1: B[j].t, entry: p.px, exit: x, qty: p.qty, pnl, ret: pnl / (p.qty * p.px), r: p.risk > 0 ? pnl / p.risk : null, why, bars: j - p.i }); p = null; };
    const onBar = (j, ordersRef) => {
      const b = B[j];
      if (ordersRef) { for (; seen < ordersRef.length; seen++) { const o = ordersRef[seen]; if (o.op === 'exit') exits[o.id] = { from: o.from, stop: num(o.stop, NaN), limit: num(o.limit, NaN) }; else pend.push(o); } }
      for (const o of pend.splice(0)) {
        if (o.op === 'entry') {
          if (p && p.dir === o.dir) continue; if (p) close(j, b.o, 'reverse');
          const px = fill(b.o, o.dir, true), atr = P.atr(B.slice(Math.max(0, j - 15), j + 1)), ex = Object.values(exits).find((e) => e.from === o.id), stopD = ex && ex.stop > 0 ? Math.abs(px - ex.stop) : 1.5 * atr || px * 0.01;
          let qty = c.sizing === 'risk' ? num(c.riskUsd) / Math.max(stopD, px * 1e-4) : (cash * num(c.pct) / 100) / px; if (o.qty > 0) qty = o.qty; qty = Math.min(qty, (cash - gas) / (px * (1 + comm))); if (!(qty > 0)) continue;
          cash -= qty * px + px * qty * comm + gas; p = { id: o.id, dir: o.dir, px, qty, i: j, risk: stopD * qty };
        } else if ((o.op === 'close' && p && p.id === o.id) || (o.op === 'close_all' && p)) close(j, b.o, 'close');
      }
      if (p && p.i < j) { const ex = Object.values(exits).find((e) => e.from === p.id || e.from == null); if (ex) { const L = p.dir === 'long', s2 = ex.stop, lm = ex.limit; if (s2 > 0 && (L ? b.l <= s2 : b.h >= s2)) close(j, L ? Math.min(b.o, s2) : Math.max(b.o, s2), 'stop'); else if (lm > 0 && (L ? b.h >= lm : b.l <= lm)) close(j, L ? Math.max(b.o, lm) : Math.min(b.o, lm), 'limit'); } }
      const mtm = p ? cash + p.qty * p.px + (p.dir === 'long' ? b.c - p.px : p.px - b.c) * p.qty : cash; eq.push(mtm);
      return { size: p ? (p.dir === 'long' ? p.qty : -p.qty) : 0, equity: mtm };
    };
    try {
      /* orders produced while the script runs on bar j are read by onBar(j + 1): next-bar-open fills, no look-ahead */
      P.pineRun(prog, B, { capital: c.capital, inputs: c.inputs, onBar });
    } catch (e) { const m = /line (\d+)/.exec(e.message); return { ok: false, error: e.message, line: m ? +m[1] : 0 }; }
    if (p) close(B.length - 1, B[B.length - 1].c, 'end');
    if (eq.length) eq[eq.length - 1] = cash;
    return P._finish(B, trades, eq, c);
  };
  P._finish = (B, trades, eq, c) => {
    const cap = num(c.capital, 10000), m = P.metrics(trades, eq, cap, c.tf), dd = P.drawdown(eq);
    const out = { ok: true, bars: B.length, trades, equity: eq, drawdown: dd.series, metrics: m };
    if (c.paths !== 0) out.mc = P.monteCarlo(trades, cap, c.paths || 1000, c.seed);
    if (c.split) out.wf = P.walkForward(B, trades, cap, c.split, c.tf);
    return out;
  };
  P.drawdown = (eq) => { let pk = -Infinity, mx = 0; const series = (eq || []).map((v) => { pk = Math.max(pk, v); const d = pk > 0 ? (pk - v) / pk : 0; mx = Math.max(mx, d); return d; }); return { series, max: mx }; };
  P.metrics = (trades, eq, cap, tf) => {
    const T = trades || [], w = T.filter((t) => t.pnl > 0), l = T.filter((t) => t.pnl <= 0), gw = w.reduce((a, t) => a + t.pnl, 0), gl = -l.reduce((a, t) => a + t.pnl, 0);
    const rets = []; for (let k = 1; k < (eq || []).length; k++) rets.push(eq[k - 1] > 0 ? eq[k] / eq[k - 1] - 1 : 0);
    const mean = rets.length ? rets.reduce((a, b) => a + b, 0) / rets.length : 0, sd = rets.length ? Math.sqrt(rets.reduce((a, b) => a + (b - mean) * (b - mean), 0) / rets.length) : 0, dsd = rets.length ? Math.sqrt(rets.reduce((a, b) => a + Math.min(0, b) * Math.min(0, b), 0) / rets.length) : 0, ann = Math.sqrt(P.barsPerYear(tf || '1h'));
    const net = T.reduce((a, t) => a + t.pnl, 0);
    return { trades: T.length, winRate: T.length ? w.length / T.length : 0, profitFactor: gl > 0 ? gw / gl : gw > 0 ? Infinity : 0, sharpe: sd > 0 ? (mean / sd) * ann : 0, sortino: dsd > 0 ? (mean / dsd) * ann : 0, maxDD: P.drawdown(eq).max, ev: T.length ? net / T.length : 0, evR: T.filter((t) => t.r != null).length ? T.reduce((a, t) => a + (t.r || 0), 0) / T.length : 0, net, netPct: cap ? net / cap : 0, avgWin: w.length ? gw / w.length : 0, avgLoss: l.length ? -gl / l.length : 0 };
  };
  P.rng = (seed) => { let a = (seed >>> 0) || 1; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  /* bootstrap the trade returns (with replacement) into `paths` alternative histories: final equity + max drawdown percentiles */
  P.monteCarlo = (trades, cap, paths, seed) => {
    const R = (trades || []).map((t) => t.ret * (t.qty * t.entry) / cap), n = R.length, N = clamp(Math.round(num(paths, 1000)), 1, 20000), rnd = P.rng(seed == null ? 7 : seed), fin = new Float64Array(N), dds = new Float64Array(N); let ruin = 0;
    if (!n) return { paths: N, p5: cap, p50: cap, p95: cap, ddP50: 0, ddP95: 0, ruin: 0 };
    for (let k = 0; k < N; k++) { let e = cap, pk = cap, md = 0; for (let j = 0; j < n; j++) { e *= 1 + R[Math.floor(rnd() * n)]; if (e > pk) pk = e; const d = (pk - e) / pk; if (d > md) md = d; } fin[k] = e; dds[k] = md; if (md >= 0.5) ruin++; }
    const q = (a, p) => { const s = Array.from(a).sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
    return { paths: N, p5: q(fin, 0.05), p50: q(fin, 0.5), p95: q(fin, 0.95), ddP50: q(dds, 0.5), ddP95: q(dds, 0.95), ruin: ruin / N };
  };
  /* in-sample = trades opened before the split bar, out-of-sample = after; OOS/IS expectancy ratio flags curve-fitting */
  P.walkForward = (B, trades, cap, split, tf) => { const s = clamp(num(split, 0.7), 0.5, 0.9), cut = B[Math.floor(B.length * s)].t, IS = trades.filter((t) => t.t0 < cut), OOS = trades.filter((t) => t.t0 >= cut); const mi = P.metrics(IS, [], cap, tf), mo = P.metrics(OOS, [], cap, tf); return { split: s, cut, is: mi, oos: mo, ratio: mi.ev ? mo.ev / mi.ev : 0, robust: OOS.length > 0 && mo.ev > 0 && (mi.ev <= 0 || mo.ev / mi.ev >= 0.5) }; };
  /* 1-click deploy: the strategy card the Autonomous Bot / EVO accepts */
  P.deployCard = (name, src, res, mode) => ({ v: 'exterm-strategy/1', name: String(name || 'Pine strategy').slice(0, 60), mode: mode === 'LIVE' ? 'LIVE' : 'PAPER', src: String(src || ''), stats: res && res.metrics ? { trades: res.metrics.trades, winRate: +res.metrics.winRate.toFixed(4), pf: Number.isFinite(res.metrics.profitFactor) ? +res.metrics.profitFactor.toFixed(3) : 999, maxDD: +res.metrics.maxDD.toFixed(4), sharpe: +res.metrics.sharpe.toFixed(3) } : null, robust: !!(res && res.wf && res.wf.robust) });

  /* ══ 9. prop-firm challenges ══ */
  P.PROP_SIZES = [25000, 50000, 100000, 150000, 200000];
  P.PROP_PHASES = {
    phase1: { l: 'Phase 1', target: 0.08, daily: 0.05, maxDD: 0.10, trailing: false, consistency: 0.30, minDays: 4 },
    phase2: { l: 'Phase 2', target: 0.05, daily: 0.05, maxDD: 0.10, trailing: false, consistency: 0.30, minDays: 4 },
    funded: { l: 'Funded', target: 0, daily: 0.05, maxDD: 0.10, trailing: true, consistency: 0.30, minDays: 0 },
  };
  P.PROP_BUFFER = 0.9; // flatten + lock when 90 % of the daily-loss or drawdown room is used (before the breach)
  P.propRules = (size, phase, custom) => { const b = P.PROP_PHASES[phase] || P.PROP_PHASES.phase1, sz = num(size, 50000); return Object.assign({ size: sz, phase: P.PROP_PHASES[phase] ? phase : 'custom' }, b, custom || {}); };
  P.propNew = (rules, now) => ({ rules, start: rules.size, equity: rules.size, peak: rules.size, dayKey: P.dayKey(now || Date.now()), dayStart: rules.size, days: {}, locked: false, breached: false, why: '' });
  P.dayKey = (ms) => new Date(ms).toISOString().slice(0, 10);
  /* fold a new equity mark (and an optional realised trade) into the challenge state */
  P.propMark = (s, equity, now, tradePnl) => {
    const k = P.dayKey(now || Date.now()); if (k !== s.dayKey) { s.dayKey = k; s.dayStart = s.equity; if (s.locked && !s.breached) { s.locked = false; s.why = ''; } }
    s.equity = num(equity, s.equity); s.peak = Math.max(s.peak, s.equity);
    if (tradePnl != null) { const d = s.days[k] || (s.days[k] = { pnl: 0, n: 0 }); d.pnl += num(tradePnl); d.n++; }
    return P.propEval(s);
  };
  P.propEval = (s) => {
    const r = s.rules, start = s.start, profit = s.equity - start, dailyLoss = Math.max(0, s.dayStart - s.equity), dailyLim = start * r.daily;
    const floor = r.trailing ? Math.min(start, s.peak - start * r.maxDD) + (s.peak > start ? 0 : 0) : start * (1 - r.maxDD), ddUsed = Math.max(0, (r.trailing ? s.peak : start) - s.equity), ddLim = start * r.maxDD;
    const pos = Object.values(s.days).map((d) => d.pnl).filter((x) => x > 0), totPos = pos.reduce((a, b) => a + b, 0), best = pos.length ? Math.max(...pos) : 0, share = totPos > 0 ? best / totPos : 0;
    const nDays = Object.values(s.days).filter((d) => d.n > 0).length;
    const m = {
      profit: { v: profit, target: start * r.target, pct: r.target > 0 ? clamp(profit / (start * r.target), 0, 1) : 1, ok: r.target <= 0 || profit >= start * r.target },
      daily: { v: dailyLoss, limit: dailyLim, pct: clamp(dailyLoss / dailyLim, 0, 1), ok: dailyLoss < dailyLim },
      dd: { v: ddUsed, limit: ddLim, floor: r.trailing ? Math.max(start - ddLim, s.peak - ddLim) : floor, pct: clamp(ddUsed / ddLim, 0, 1), ok: ddUsed < ddLim, trailing: r.trailing },
      consistency: { v: share, limit: r.consistency, ok: totPos <= 0 || share <= r.consistency || pos.length < 2 },
      days: { v: nDays, min: r.minDays, ok: nDays >= r.minDays },
    };
    if (!m.daily.ok || !m.dd.ok) { s.breached = true; s.locked = true; s.why = !m.daily.ok ? 'daily loss limit breached' : 'max drawdown breached'; }
    const flatten = !s.locked && (m.daily.pct >= P.PROP_BUFFER || m.dd.pct >= P.PROP_BUFFER);
    const passed = !s.breached && m.profit.ok && m.consistency.ok && m.days.ok && r.target > 0;
    return { meters: m, flatten, locked: s.locked, breached: s.breached, passed, status: s.breached ? 'breached' : s.locked ? 'locked' : passed ? 'passed' : 'active', why: s.why };
  };
  /* Lane 18 hook: flatten + lock BEFORE the limit is touched */
  P.propGuard = (s) => { const e = P.propEval(s); if (e.flatten) { s.locked = true; s.why = 'auto-flattened at ' + Math.round(P.PROP_BUFFER * 100) + '% of the ' + (e.meters.daily.pct >= P.PROP_BUFFER ? 'daily loss' : 'drawdown') + ' limit (Lane 18)'; return { action: 'flatten', lock: true, why: s.why }; } return { action: e.locked ? 'locked' : 'none', lock: e.locked, why: s.why }; };
  /* the per-order risk cap every manual / autonomous / copy order must respect while a challenge is active */
  P.propCap = (s) => { if (!s) return Infinity; if (s.locked) return 0; const e = P.propEval(s), roomD = e.meters.daily.limit * P.PROP_BUFFER - e.meters.daily.v, roomDD = e.meters.dd.limit * P.PROP_BUFFER - e.meters.dd.v; return Math.max(0, Math.min(roomD, roomDD) * 0.5); };

  /* ══ 10. Lane 18 pre-trade firewall ══ */
  P.FW = { maxSlipPct: 2, feedTtl: 15000, minLiq: 25000 };
  P.firewall = (o, ctx) => {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now(), x = ctx || {}, why = [];
    if (x.kill) why.push('emergency kill switch is on');
    if (o.mode === 'LIVE' && !(x.gates && x.gates.ok)) why.push('LIVE gates are not satisfied');
    if (x.token && (x.token.honeypot || num(x.token.sellTax) >= 50)) why.push('honeypot');
    if (P.classOf(o.sym) === 'onchain' && x.token && x.token.liq != null && num(x.token.liq) < P.FW.minLiq) why.push('liquidity < $25K');
    if (num(o.slipPct) > P.FW.maxSlipPct) why.push('expected slippage ' + num(o.slipPct).toFixed(2) + '% > 2%');
    if (x.feedAt != null && (num(x.now, Date.now()) - num(x.feedAt)) > P.FW.feedTtl) why.push('dead feed (' + Math.round((num(x.now, Date.now()) - num(x.feedAt)) / 1000) + ' s old)');
    if (x.prop) { const cap = P.propCap(x.prop); if (x.prop.locked) why.push('prop challenge locked: ' + (x.prop.why || 'drawdown breach')); else if (num(o.riskUsd) > cap) why.push('order risk $' + num(o.riskUsd).toFixed(2) + ' > challenge cap $' + cap.toFixed(2)); }
    if (x.maxPos != null && num(x.open) >= num(x.maxPos) && o.side !== 'close') why.push('max concurrent positions reached');
    if (x.dailyCap != null && num(x.dayPnl) <= -Math.abs(num(x.dailyCap))) why.push('daily loss cap hit');
    return { ok: !why.length, why, ms: (typeof performance !== 'undefined' ? performance : Date).now() - t0 };
  };

  /* ══ 11. Lane 26 books + open-positions console ══ */
  P.books = (cash) => ({ PAPER: { cash: num(cash, 100000), pos: {}, fills: [] }, LIVE: { cash: 0, pos: {}, fills: [] } });
  P.applyFill = (books, mode, f) => {
    const B = books[mode === 'LIVE' ? 'LIVE' : 'PAPER'], p = B.pos[f.sym] || (B.pos[f.sym] = { qty: 0, cost: 0, side: f.side === 'sell' ? 'short' : 'long', sl: f.sl || null, tp: f.tp || null });
    const signed = f.side === 'sell' ? -f.qty : f.qty, cur = p.side === 'short' ? -p.qty : p.qty, nxt = cur + signed;
    if (Math.sign(cur) === Math.sign(signed) || cur === 0) { p.cost += f.qty * f.px; p.qty += f.qty; p.side = nxt < 0 ? 'short' : 'long'; }
    else { const avg = p.qty ? p.cost / p.qty : f.px, red = Math.min(p.qty, f.qty); p.qty -= red; p.cost -= red * avg; B.cash += (p.side === 'long' ? f.px - avg : avg - f.px) * red; }
    if (p.qty < 1e-12) delete B.pos[f.sym]; B.fills.push(Object.assign({ mode }, f)); return B;
  };
  P.posRows = (pos, marks) => Object.entries(pos || {}).map(([sym, p]) => {
    const qty = num(p.qty), entry = qty ? num(p.cost) / qty : 0, mark = num(marks && marks[sym], entry), long = p.side !== 'short', upnl = (long ? mark - entry : entry - mark) * qty, sl = p.sl != null ? num(p.sl) : null;
    return { sym, cls: P.classOf(sym), side: long ? 'LONG' : 'SHORT', qty, entry, mark, upnl, upct: entry ? (upnl / (entry * qty)) * 100 : 0, riskToStop: sl ? Math.max(0, (long ? mark - sl : sl - mark) * qty) : null, tp1: p.tp != null ? num(p.tp) : null, sl };
  });
  P.POS_COLS = ['Symbol', 'Asset Class', 'Side', 'Qty', 'Entry', 'Live Mark', 'Unrealized PnL', '$ Risk to Stop', 'Shadow TP1 / SL', ''];
  P.closePart = (row, frac) => ({ sym: row.sym, side: row.side === 'LONG' ? 'sell' : 'buy', qty: row.qty * clamp(num(frac, 1), 0, 1), px: row.mark });
  P.stopToBE = (row) => ({ sym: row.sym, sl: row.entry, was: row.sl });
  P.totals = (rows) => ({ upnl: rows.reduce((a, r) => a + r.upnl, 0), risk: rows.reduce((a, r) => a + (r.riskToStop || 0), 0), n: rows.length });

  /* ══ 12. SHA-256 hash-chain audit ══ */
  const sha = (s) => (typeof V182 !== 'undefined' && V182.sha256 ? V182.sha256(s) : (typeof require === 'function' ? require('crypto').createHash('sha256').update(s, 'utf8').digest('hex') : ''));
  P.GENESIS = '0'.repeat(64);
  P.chainAppend = (chain, entry) => { const prev = chain.length ? chain[chain.length - 1].h : P.GENESIS, body = JSON.stringify(entry), h = sha(prev + body); chain.push({ prev, body, h }); return chain[chain.length - 1]; };
  P.chainVerify = (chain) => { let prev = P.GENESIS; for (let k = 0; k < (chain || []).length; k++) { const e = chain[k]; if (e.prev !== prev || sha(prev + e.body) !== e.h) return { ok: false, at: k }; prev = e.h; } return { ok: true, n: (chain || []).length, head: prev }; };
  P.toCSV = (rows, cols) => { const q = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; return [cols.join(',')].concat(rows.map((r) => cols.map((c) => q(r[c])).join(','))).join('\n'); };

  /* ══ 13. Autonomous bot + Copy-Bot ══ */
  P.STRATS = [['orb', 'ORB/AVWAP'], ['rsi2', 'RSI(2)'], ['mom', 'Crypto Momentum'], ['sniper', 'DEX Sniper']];
  P.stratOf = (r) => { const s = String(r.setup || '').toLowerCase(); if (P.classOf(r.sym) === 'onchain') return 'sniper'; if (/orb|vwap|opening/.test(s)) return 'orb'; if (/rsi|revert|reversion|oversold/.test(s)) return 'rsi2'; return P.classOf(r.sym) === 'crypto' ? 'mom' : 'orb'; };
  P.BOT_DEFAULT = { autoScan: true, autoExec: false, minScore: 80, maxPos: 5, dailyCap: 500, kill: false, strats: { orb: true, rsi2: true, mom: true, sniper: true }, riskUsd: 100 };
  P.autoPick = (recs, cfg, st) => {
    const c = Object.assign({}, P.BOT_DEFAULT, cfg || {}), s = st || {}, open = new Set(s.open || []), out = [], skip = [];
    if (c.kill) return { orders: [], skip: [{ why: 'kill switch' }] }; if (!c.autoExec) return { orders: [], skip: [{ why: 'auto-execute off' }] };
    if (num(s.dayPnl) <= -Math.abs(num(c.dailyCap))) return { orders: [], skip: [{ why: 'daily loss cap hit' }] };
    for (const r of (recs || []).slice().sort((a, b) => num(b.tierScore) - num(a.tierScore))) {
      if (open.size + out.length >= c.maxPos) { skip.push({ sym: r.sym, why: 'max concurrent positions' }); continue; }
      if (num(r.tierScore) < c.minScore) { skip.push({ sym: r.sym, why: 'score < ' + c.minScore }); continue; }
      if (open.has(r.sym)) { skip.push({ sym: r.sym, why: 'already open' }); continue; }
      const k = P.stratOf(r); if (!c.strats[k]) { skip.push({ sym: r.sym, why: 'strategy off' }); continue; }
      out.push({ sym: r.sym, side: r.side === 'sell' ? 'sell' : 'buy', strat: k, riskUsd: c.riskUsd, score: num(r.tierScore), src: 'auto' });
    }
    return { orders: out, skip };
  };
  P.COPY_DEFAULT = { on: false, alloc: 5, maxUsd: 1000, sources: { wallets: true, insiders: true } };
  /* mirror one leader trade: allocation % of equity (capped), Rug Shield v2 on DEX tokens, then the Lane 18 firewall */
  P.copyOrder = (lead, cfg, ctx) => {
    const c = Object.assign({}, P.COPY_DEFAULT, cfg || {}), x = ctx || {};
    if (!c.on) return { ok: false, why: ['copy-bot off'] };
    if ((lead.src === 'wallet' && !c.sources.wallets) || (lead.src === 'insider' && !c.sources.insiders)) return { ok: false, why: ['source off'] };
    const usd = Math.min(num(c.maxUsd), num(x.equity) * num(c.alloc) / 100); if (!(usd >= 1)) return { ok: false, why: ['allocation below $1'] };
    if (P.classOf(lead.sym) === 'onchain') { const rs = P.rugShield(Object.assign({ sym: lead.sym }, x.token || {})); if (!rs.safe) return { ok: false, why: rs.why.map((w) => 'Rug Shield v2: ' + w) }; }
    const o = { sym: lead.sym, side: lead.side === 'sell' ? 'sell' : 'buy', usd, mode: x.mode || 'PAPER', slipPct: lead.slipPct, riskUsd: usd * 0.02, src: 'copy:' + (lead.src || 'wallet') };
    const fw = P.firewall(o, x); return fw.ok ? { ok: true, order: o, fwMs: fw.ms } : { ok: false, why: fw.why };
  };

  /* ══ 14. candle failover (zero-429): the vault answers first; upstream only to fill what the vault lacks ══ */
  P.candleSource = (vault, up) => { const v = vault || {}, u = up || {}; if (v.rows > 0 && (u.status === 429 || u.status >= 500 || u.down || num(v.ageMs, 0) < 120000)) return { src: 'vault', ms: num(v.ms, 0.5), refill: v.ageMs > 120000 && u.status !== 429 }; if (u.status === 429) return { src: 'vault-empty', ms: 0, refill: false, retryAfter: num(u.retryAfter, 5) }; return { src: 'upstream', refill: true }; };
  return P;
})();
if (typeof module !== 'undefined') module.exports = V183P;
