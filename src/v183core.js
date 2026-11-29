/* Copyright (c) 2026 ExTerm Labs. All Rights Reserved. Free for personal, non-commercial use. Copying, modifying, reverse-engineering, cloning, or redistributing source or derivative works without express written permission from ExTerm Labs is strictly prohibited. */
/* ExTerm v18.3 core (pure, no DOM): the maths behind the 3D Gyroscopic Neural Command Reactor, universal timeframe wiring, the
   bubble wheel lock, the dimmed chart overlays, the aligned Alpha Recs grid, the Portfolio ledger, the PAPER | LIVE 2-gate switch,
   the single 48px header and the page mirror of the serve.py reconnect reconciliation (gap list + shadow-bracket replay).
   · reactor    geodesic icosphere (12 → 42 vertices), 3D rotate + perspective project, two tilted gyroscopic rings, 5 neural clusters,
                spin speed from VPIN / volatility, Transfer Entropy arc weights, idle policy (15 fps after 90 s without input)
   · tf         every timeframe surface + its legal values, monotonic seq gate, /api/v1/scanner/pulse URL, HH:MM:SS clock, pulse → bubble
   · bubbles    wheel zoom clamped to [0.65×, 2.0×], Reset View (0), Bullion Gold gainers / Crimson losers with a 0.22 alpha glow
   · chart      background bands 0.10, L2 shelves 0.08–0.12, halos 0.25, candle bodies 1.0 (solid), wicks 1.25 px
   · alpha      aligned row model (Tier · Symbol & Setup | Score | Entry | Stop | TP1 | R:R | Status) + plain-English "Why" labels
   · ledger     5-column closed-trade rows with a copyable asset pill (SOL · 6R37...3FGv), 2-column EVO cards
   · gates      Gate 1 (Grok bridge heartbeat or a connected live signer) · Gate 2 (AES-256 vault + Lane 18 firewall + disclaimer + PIN)
   · recon      WebSocket gap list + shadow-bracket replay over backfilled bars (same rules as serve.py ws_gaps / bracket_replay) */
const V183 = (() => {
  const V = {};
  V.VERSION = '18.3'; V.GOLD = '#F5C84B'; V.RED = '#EF4444'; V.BG = '#050608';
  V.HEADER_PX = 48; V.REACTOR_VH = 62; V.IDLE_MS = 90000; V.IDLE_FPS = 15; V.UI_MS = 10;

  /* ══ 1. reactor geometry ══ */
  /* icosphere: subdivide the icosahedron once → 42 vertices / 120 edges, all on the unit sphere */
  V.icosphere = (sub) => {
    const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(nrm);
    let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let s = 0; s < (sub == null ? 1 : sub); s++) {
      const mid = new Map(), m = (a, b) => { const k = a < b ? a + ':' + b : b + ':' + a; if (mid.has(k)) return mid.get(k); const p = nrm([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2]); v.push(p); mid.set(k, v.length - 1); return v.length - 1; };
      const nf = []; for (const [a, b, c] of f) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); } f = nf;
    }
    const es = new Set(), e = []; for (const [a, b, c] of f) for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = p < q ? p + ':' + q : q + ':' + p; if (!es.has(k)) { es.add(k); e.push(p < q ? [p, q] : [q, p]); } }
    return { v, e, f };
  };
  function nrm(p) { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; }
  /* yaw (around y) then pitch (around x) then roll (around z) */
  V.rot = (p, yaw, pitch, roll) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll || 0), sz = Math.sin(roll || 0);
    let x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1];
    const y2 = y * cx - z * sx, z2 = y * sx + z * cx; y = y2; z = z2;
    return [x * cz - y * sz, x * sz + y * cz, z];
  };
  /* perspective: camera at distance cam (in sphere radii) looking down -z; k ≤ 1 scales far points down */
  V.proj = (p, cx, cy, R, cam) => { const c = cam || 3.2, k = c / (c + p[2]); return [cx + p[0] * R * k, cy + p[1] * R * k, k]; };
  /* a gyroscopic ring: n points on a circle of radius r, tilted by (tiltX, tiltZ), spun by phase */
  V.ring = (n, r, tiltX, tiltZ, phase) => { const out = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (phase || 0); out.push(V.rot([Math.cos(a) * r, 0, Math.sin(a) * r], 0, tiltX, tiltZ)); } return out; };
  V.RINGS = [{ k: 'stocks', l: 'Stocks / 0DTE', r: 1.55, tiltX: 1.12, tiltZ: 0.38, speed: 0.42 }, { k: 'onchain', l: 'On-Chain / Crypto', r: 1.85, tiltX: -0.95, tiltZ: -0.52, speed: -0.31 }];
  V.CLUSTERS = [
    { k: 'scalp', l: 'Stocks Scalping', lanes: [10, 11, 12], a: -2.6 },
    { k: 'sniper', l: 'On-Chain Sniper', lanes: [8, 9, 13], a: -1.35 },
    { k: 'alpha', l: 'Alpha Recs', lanes: [14, 15, 16], a: -0.1 },
    { k: 'evo', l: 'Auto-Evolution', lanes: [21, 24, 25], a: 1.15 },
    { k: 'exec', l: 'Execution & Firewall', lanes: [17, 18, 19], a: 2.4 },
  ];
  /* cluster anchors on an ellipse around the core (fractions of W / H), so the dock below never covers them */
  V.clusterPos = (W, H) => V.CLUSTERS.map((c) => ({ k: c.k, l: c.l, x: W / 2 + Math.cos(c.a) * W * 0.36, y: H * 0.5 + Math.sin(c.a) * H * 0.36 }));
  /* spin (rad / s): calm 0.25, toxic flow (VPIN → 1) or high realised volatility up to 2.4 */
  V.spin = (vpin, vol) => { const v = Math.max(0, Math.min(1, +vpin || 0)), s = Math.max(0, Math.min(1, (+vol || 0) / 0.05)); return 0.25 + 2.15 * Math.max(v, s * 0.85); };
  /* Transfer Entropy arcs between clusters: weight in [0, 1] from lane activity counts (asymmetric: a → b uses a's lead) */
  V.teArcs = (act) => { const ks = V.CLUSTERS.map((c) => c.k), mx = Math.max(1e-9, ...ks.map((k) => +act[k] || 0)), out = []; for (let i = 0; i < ks.length; i++) for (let j = 0; j < ks.length; j++) { if (i === j) continue; const a = (+act[ks[i]] || 0) / mx, b = (+act[ks[j]] || 0) / mx, w = Math.max(0, a - b * 0.5); if (w > 0.05) out.push({ from: ks[i], to: ks[j], w: Math.min(1, w) }); } return out.sort((x, y) => y.w - x.w).slice(0, 12); };
  /* hover isolation: only the arcs that touch the hovered cluster stay lit */
  V.isolate = (arcs, k) => arcs.map((a) => Object.assign({}, a, { lit: !k || a.from === k || a.to === k }));
  /* frame pacing: full display rate while the user is active, 15 fps ambient after 90 s idle (server lanes are never throttled) */
  V.frameGap = (idleMs) => (idleMs >= V.IDLE_MS ? 1000 / V.IDLE_FPS : 0);
  V.shouldDraw = (now, lastDraw, idleMs) => now - lastDraw >= V.frameGap(idleMs) - 0.5;
  /* LIVE armed → harmonic overdrive: every ring, cluster and beam locks to one gold phase */
  V.overdrive = (live) => ({ on: !!live, label: live ? 'LIVE IOC · FIREWALL ARMED' : 'PAPER · SIMULATED FILLS', hue: live ? V.GOLD : null });
  /* event → visual: Grok verdicts are gold beams, firewall / rug-shield vetoes are crimson shockwaves */
  V.fx = (ev) => { const t = String((ev && ev.type) || ''); if (/veto|block|rug/i.test(t)) return { kind: 'shock', col: V.RED, life: 1.1 }; if (/grok|verdict|signal|rec/i.test(t)) return { kind: 'beam', col: V.GOLD, life: 0.9 }; return null; };

  /* ══ 2. universal timeframe wiring ══ */
  V.TF = {
    discovery: ['1m', '5m', '15m', '1h', '4h', '24h'],
    density: ['1', '2', '3'],
    tape: ['10s', '60s', '5m', '15m', '1h'],
    wallets: ['24h', '7d', '30d'],
    radar: ['1h', '4h', '1d', '7d'],
  };
  V.TF_SEC = { '10s': 10, '60s': 60, '1m': 60, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400, '24h': 86400, '7d': 604800, '30d': 2592000 };
  V.tfOk = (surface, v) => !!(V.TF[surface] && V.TF[surface].includes(String(v)));
  V.pulseUrl = (tf, seq, surface) => '/api/v1/scanner/pulse?tf=' + encodeURIComponent(tf) + '&seq=' + (seq | 0) + (surface ? '&s=' + encodeURIComponent(surface) : '');
  V.clock = (ms) => { const d = new Date(ms); return [d.getHours(), d.getMinutes(), d.getSeconds()].map((x) => String(x).padStart(2, '0')).join(':'); };
  /* a monotonic seq gate per surface: answers for an older seq are dropped (zero stale overwrites) */
  V.gate = () => { const g = { n: {}, bump(s) { g.n[s] = (g.n[s] || 0) + 1; return g.n[s]; }, live(s, q) { return (g.n[s] || 0) === q; } }; return g; };
  /* pulse rows → what every view shows on frame 0: % return label, buy-pressure ratio, bubble radius (area ∝ |ret|, floor 6 px) */
  V.pulseView = (rows, maxR) => { const mr = maxR || 46, mx = Math.max(1e-9, ...(rows || []).map((r) => Math.abs(+r.ret || 0))); return (rows || []).map((r) => { const ret = +r.ret || 0, bp = Math.max(0, Math.min(1, +r.bp || 0.5)); return { sym: r.sym, ret, label: (ret > 0 ? '+' : ret < 0 ? '−' : '') + Math.abs(ret).toFixed(2) + '%', bp, bpTxt: Math.round(bp * 100) + '% buys', r: Math.max(6, mr * Math.sqrt(Math.abs(ret) / mx)), up: ret >= 0 }; }); };

  /* ══ 3. bubble wheel lock + palette ══ */
  V.ZOOM = [0.65, 2.0];
  V.clampZoom = (z) => Math.max(V.ZOOM[0], Math.min(V.ZOOM[1], +z || 1));
  V.wheelZoom = (z, dy) => V.clampZoom((+z || 1) * (dy > 0 ? 0.9 : 1.1));
  V.GLOW_A = 0.22;
  V.bubbleRgb = (ch) => (+ch >= 0 ? [245, 200, 75] : [239, 68, 68]);
  V.bubbleGlow = (ch) => 'rgba(' + V.bubbleRgb(ch).join(',') + ',' + V.GLOW_A + ')';
  /* screen ↔ world under a zoom anchored at the canvas centre (hit tests stay exact at any zoom) */
  V.toWorld = (x, y, W, H, z) => [W / 2 + (x - W / 2) / z, H / 2 + (y - H / 2) / z];

  /* ══ 4. chart contrast ══ */
  V.CHART = { bandA: 0.10, l2Min: 0.08, l2Max: 0.12, haloA: 0.25, bodyA: 1, wickW: 1.25 };
  V.l2Alpha = (share) => V.CHART.l2Min + (V.CHART.l2Max - V.CHART.l2Min) * Math.max(0, Math.min(1, +share || 0));

  /* ══ 5. Alpha Recs aligned grid ══ */
  V.COLS = ['Tier · Symbol & Setup', 'Score', 'Entry', 'Stop', 'TP1', 'R:R', 'Status', ''];
  V.PLAIN = { pTP: 'Win Odds', ev: 'Expected Value', consensus: 'Confluence', cvar: 'Worst-5% Loss', slip: 'Expected Slippage', mtf: 'Timeframe Agreement', journal: 'Your Similar Trades' };
  V.status = (crit) => { const c = crit || { passed: [], pending: [], failed: [] }; return c.failed.length ? { t: '✕ ' + c.failed.length + ' failed', cls: 'dn' } : c.pending.length ? { t: '… ' + c.pending.length + ' pending', cls: 'wait' } : { t: '✓ ready', cls: 'up' }; };
  V.row = (r, lv, crit, fmt) => { const f = fmt || ((x) => (x > 0 ? (+x).toPrecision(6).replace(/\.?0+$/, '') : '–')); return { tier: r.tier || '', sym: r.sym, setup: r.setup || '', side: r.side === 'sell' ? 'SHORT' : 'LONG', score: Math.round(+r.tierScore || 0), entry: lv ? f(lv.entry) : '–', stop: lv ? f(lv.stop) : '–', tp1: lv ? f(lv.tp1) : '–', rr: lv && lv.rr > 0 ? lv.rr.toFixed(2) : '–', status: V.status(crit) }; };
  V.whyPlain = (mc, r) => [['Win Odds', mc && mc.pTP != null ? Math.round(mc.pTP * 100) + '% chance of reaching TP1' : 'pending'], ['Expected Value', mc && mc.ev != null ? (mc.ev >= 0 ? '+' : '') + mc.ev.toFixed(2) + 'R per trade on average' : 'pending'], ['Confluence', (r.agree || 0) + ' of 6 bots agree' + (r.mtf ? ' · timeframes ' + r.mtf : '')], ['Worst-5% Loss', mc && mc.cvar != null ? mc.cvar.toFixed(2) + 'R' : 'pending']];
  /* hotkeys on the hovered / active row: Enter → Open Chart, E → Queue ATR Bracket (paper) */
  V.ROW_KEYS = { Enter: 'chart', e: 'bracket', E: 'bracket' };

  /* ══ 6. Portfolio ledger + EVO cards ══ */
  V.short = (s, a, b) => { s = String(s || ''); a = a || 4; b = b || 4; return s.length > a + b + 3 ? s.slice(0, a) + '...' + s.slice(-b) : s; };
  V.assetPill = (sym, name) => { const s = String(sym || ''); if (s.startsWith('oc:')) { const p = s.split(':'); return (name || p[1].slice(0, 3).toUpperCase()) + ' · ' + V.short(p[2]); } return s; };
  V.LEDGER_COLS = ['Time', 'Asset', 'Side & Fill', 'Realized PnL', 'Spread / Impact'];
  V.ledgerRow = (t, fmtPx, name) => ({ time: t.ts ? V.clock(t.ts) : '–', asset: V.assetPill(t.sym, name), copy: t.sym, side: String(t.side || '').toUpperCase() + ' ' + (+t.qty || 0).toPrecision(4) + ' @ ' + (fmtPx ? fmtPx(t.price, t.sym) : t.price), pnl: +t.pnl || 0, impact: t.slipBps != null ? (+t.slipBps).toFixed(1) + ' bps' : t.impact != null ? (+t.impact).toFixed(2) + '%' : '–' });
  V.evoCard = (book, x) => { const p = (x && x.params) || {}, pend = Math.max(0, Math.min(10, +((x && x.pending) || 0))); return { title: book === 'stocks' ? 'Stocks EVO' : 'Crypto/DEX EVO', gen: 'Gen v' + ((x && x.ver) || 1), progress: pend / 10, risk: p.riskPct, stop: p.atrStop, tp2: p.tp2R, minScore: p.minScore, firewall: !!(x && x.inBounds !== false), canRollback: !!(x && x.canRollback) }; };

  /* ══ 7. PAPER | LIVE 2-gate switch ══ */
  V.BRIDGE_TTL = 20000;
  V.gate1 = (s) => { const age = s && s.bridgeAt ? Date.now() - s.bridgeAt : Infinity, bridge = age < V.BRIDGE_TTL || !!(s && s.bridgeAlive), signer = !!(s && s.signer); return { ok: bridge || signer, bridge, signer, why: bridge || signer ? [] : ['no grok_exterm_bridge.py heartbeat and no connected live signer'] }; };
  V.gate2 = (s) => { const x = s || {}, why = []; if (!x.vault) why.push('unlock the AES-256 key vault'); if (!x.firewall) why.push('Lane 18 firewall is not up'); if (!x.disclaimer) why.push('accept the non-advisory disclaimer'); if (!x.pinOk) why.push('confirm your PIN'); return { ok: !why.length, why }; };
  V.canLive = (s) => { const a = V.gate1(s), b = V.gate2(s); return { ok: a.ok && b.ok, gate1: a, gate2: b }; };
  V.labels = (mode) => (mode === 'LIVE' ? { account: 'LIVE TRADING ACCOUNT', order: 'PLACE LIVE ORDER' } : { account: 'PAPER TRADING ACCOUNT', order: 'PLACE PAPER ORDER' });

  /* ══ 8. reconnect reconciliation mirror (serve.py ws_gaps / bracket_replay) ══ */
  /* bars missing between the last bar before the disconnect and the first one after it */
  V.gaps = (lastT, nowT, tfSec) => { const s = tfSec || 60, a = Math.floor(lastT / s) * s, b = Math.floor(nowT / s) * s, out = []; for (let t = a + s; t < b && out.length < 5000; t += s) out.push(t); return out; };
  /* replay a shadow bracket over bars (t, o, h, l, c) seen while the socket was down: the stop wins a bar that touches both */
  V.replay = (br, bars) => { const long = br.side !== 'short'; for (const b of bars || []) { const t = b[0], h = b[2], l = b[3]; const hitS = br.stop > 0 && (long ? l <= br.stop : h >= br.stop), hitT = br.tp1 > 0 && (long ? h >= br.tp1 : l <= br.tp1); if (hitS) return { state: 'stopped', t, px: br.stop }; if (hitT) return { state: 'tp1', t, px: br.tp1 }; } return { state: 'open' }; };
  /* ══ 9. v18.3.2 navigation history stack + contextual return pill + slide-over chart peek ══
     · navSnap     one normalised, sanitised UI snapshot (tab, sub-mode, filter, view, timeframes, density, Safe Only, zoom / pan, symbol, scroll)
     · navHistory  monotonic back / forward stacks (max 30 each): a new capture clears forward, identical captures collapse (first one wins)
     · navLabel    the Bullion Gold pill text ("← Bubbles · 1m", "← Alpha Recs", "← Co-Pilot · BTC 1h")
     · navAction   Alt+← / Alt+→ and hardware mouse buttons 3 / 4 (Back / Forward) → 'back' | 'forward'
     · peekKey     Space toggles the slide-over (never while typing), Esc closes it (Shift+Esc stays FLATTEN ALL)
     · peekOrder   BUY / SELL / SWAP / 1.5× ATR bracket order objects, sized from a $ risk budget, ready for the Lane 18 firewall
     · peekBars    vault rows → ascending, de-duplicated, OHLC-consistent bars · peekGeom → candle rectangles (bodies ≥ 1 px) */
  V.PATCH = '18.3.2'; V.NAV_MAX = 30;
  V.NAV_FIELDS = ['tabId', 'subMode', 'assetFilter', 'viewMode', 'timeframe', 'density', 'safeOnly', 'bubbleZoom', 'bubblePanX', 'bubblePanY', 'symbol', 'scrollTop'];
  V.NAV_TABS = { alpha: 'Alpha Recs', botradar: 'Bot Radar', brain: 'Terminal Brain', fleet: 'Live Bot', markets: 'Co-Pilot', port: 'Portfolio', journal: 'Journal' };
  V.NAV_SUBS = { botradar: { pulse: 'Bubbles', radar: 'Sweep Radar' }, brain: { lab: 'Pine Lab', reactor: 'Reactor' }, fleet: { pos: 'Positions', prop: 'Prop Challenges' } };
  const navTxt = (s, n) => String(s == null ? '' : s).replace(/[<>"'`&\\\u0000-\u001f\u007f]/g, '').trim().slice(0, n || 64);
  const navNum = (v, d, lo, hi) => { const n = +v; return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
  V.navSnap = (o) => {
    const x = o || {};
    return { tabId: navTxt(x.tabId, 24) || 'markets', subMode: navTxt(x.subMode, 24), assetFilter: navTxt(x.assetFilter, 16) || 'all', viewMode: navTxt(x.viewMode, 16), timeframe: navTxt(x.timeframe, 8), chartTf: navTxt(x.chartTf, 8), density: navTxt(x.density, 2) || '1', safeOnly: x.safeOnly !== false, bubbleZoom: V.clampZoom(navNum(x.bubbleZoom, 1, 0.65, 2)), bubblePanX: Math.round(navNum(x.bubblePanX, 0, -4000, 4000)), bubblePanY: Math.round(navNum(x.bubblePanY, 0, -4000, 4000)), symbol: navTxt(x.symbol, 120), scrollTop: Math.round(navNum(x.scrollTop, 0, 0, 1e7)) };
  };
  /* identity without the scroll offset: two captures of the same view collapse into one history entry */
  V.navKey = (s) => { const x = V.navSnap(s); return [x.tabId, x.subMode, x.assetFilter, x.viewMode, x.timeframe, x.chartTf, x.density, x.safeOnly ? 1 : 0, x.bubbleZoom.toFixed(2), x.bubblePanX, x.bubblePanY, x.symbol].join('|'); };
  V.navSame = (a, b) => !!a && !!b && V.navKey(a) === V.navKey(b);
  V.navHistory = (max) => {
    const cap = Math.max(1, +max || V.NAV_MAX), H = { back: [], fwd: [], seq: 0, pushes: 0 };
    const stamp = (s) => { const x = V.navSnap(s); x.seq = ++H.seq; return x; };
    const trim = (a) => { if (a.length > cap) a.splice(0, a.length - cap); };
    H.push = (s) => { const x = V.navSnap(s), top = H.back[H.back.length - 1]; if (top && V.navSame(top, x)) return null; const e = stamp(x); H.back.push(e); trim(H.back); H.fwd.length = 0; H.pushes++; return e; };
    /* step back / forward from the current view: the current view goes on the opposite stack; entries equal to it are skipped */
    H.step = (dir, cur) => {
      const from = dir === 'forward' ? H.fwd : H.back, to = dir === 'forward' ? H.back : H.fwd;
      while (from.length && cur && V.navSame(from[from.length - 1], cur)) from.pop();
      if (!from.length) return null; const e = from.pop(); if (cur) { to.push(stamp(cur)); trim(to); } return e;
    };
    H.canBack = () => H.back.length > 0; H.canForward = () => H.fwd.length > 0; H.size = () => H.back.length + H.fwd.length;
    H.peek = () => H.back[H.back.length - 1] || null;
    return H;
  };
  V.navLabel = (s) => {
    const x = V.navSnap(s), subs = V.NAV_SUBS[x.tabId], base = (subs && subs[x.subMode]) || V.NAV_TABS[x.tabId] || x.tabId;
    let tail = '';
    if (x.tabId === 'botradar' && x.subMode === 'pulse' && x.timeframe) tail = x.timeframe;
    else if (x.tabId === 'markets' && x.symbol) tail = (x.symbol.startsWith('oc:') ? V.short(x.symbol.split(':')[2] || '', 4, 3) : x.symbol.replace(/-USD.*$/, '')) + (x.chartTf ? ' ' + x.chartTf : '');
    else if (x.tabId === 'alpha' && x.assetFilter && x.assetFilter !== 'all') tail = x.assetFilter === 'onchain' || x.assetFilter === 'dex' ? 'On-Chain DEX' : x.assetFilter[0].toUpperCase() + x.assetFilter.slice(1);
    return navTxt('← ' + base + (tail ? ' · ' + tail : ''), 40);
  };
  V.navAction = (e) => {
    if (!e) return null;
    if (e.type === 'mouseup' || e.type === 'auxclick' || e.type === 'mousedown') return e.button === 3 ? 'back' : e.button === 4 ? 'forward' : null;
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) return e.key === 'ArrowLeft' ? 'back' : e.key === 'ArrowRight' ? 'forward' : null;
    return null;
  };
  V.peekKey = (e, typing, open, hasTarget) => {
    if (!e || typing || e.ctrlKey || e.metaKey || e.altKey) return null;
    if (e.key === 'Escape') return open && !e.shiftKey ? 'close' : null;
    if ((e.key === ' ' || e.code === 'Space') && !e.shiftKey) return open ? 'close' : hasTarget ? 'open' : null;
    return null;
  };
  V.PEEK_TFS = ['1m', '5m', '15m', '1h', '4h'];
  V.PEEK_ACTS = [['buy', 'BUY'], ['sell', 'SELL'], ['swap', 'SWAP'], ['bracket', '1.5× ATR Bracket']];
  /* sizing: usd so that a 1.5× ATR stop risks riskUsd, clamped to $10…$1,000; SWAP is On-Chain DEX only (DEX slippage 0.5 %) */
  V.peekOrder = (kind, sym, mk, atr, opt) => {
    const o = opt || {}, s = String(sym || ''), px = +mk, a = Math.max(+atr > 0 ? +atr : px * 0.01, px * 0.0025), oc = s.startsWith('oc:'); // ATR floor 0.25 % of price: a quiet tape never yields a cents-wide stop
    if (!(px > 0)) return { err: 'no price yet' };
    if (!['buy', 'sell', 'swap', 'bracket'].includes(kind)) return { err: 'unknown action' };
    if (kind === 'swap' && !oc) return { err: 'SWAP is for On-Chain DEX tokens: use BUY / SELL' };
    const side = kind === 'sell' ? 'sell' : 'buy', risk = 1.5 * a, stop = side === 'buy' ? px - risk : px + risk, tp1 = side === 'buy' ? px + 2 * risk : px - 2 * risk;
    const usd = Math.max(10, Math.min(1000, (+o.riskUsd || 100) / Math.max(1e-9, risk / px)));
    return { sym: s, side, kind, type: kind === 'bracket' ? 'BRACKET' : kind === 'swap' ? 'SWAP' : 'MARKET', usd, riskUsd: (usd / px) * risk, entry: px, stop, tp1, slipPct: oc ? 0.5 : 0.1, mode: o.mode === 'LIVE' ? 'LIVE' : 'PAPER' };
  };
  V.peekBars = (rows, n) => {
    const by = new Map();
    for (const r of rows || []) {
      const b = Array.isArray(r) ? { t: +r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] || 0 } : { t: +r.t, o: +r.o, h: +r.h, l: +r.l, c: +r.c, v: +r.v || 0 };
      if (![b.t, b.o, b.h, b.l, b.c].every(Number.isFinite) || !(b.c > 0) || !(b.o > 0)) continue;
      if (b.h < b.l) { const t = b.h; b.h = b.l; b.l = t; } b.h = Math.max(b.h, b.o, b.c); b.l = Math.min(b.l, b.o, b.c); by.set(b.t, b);
    }
    return [...by.values()].sort((p, q) => p.t - q.t).slice(-(n || 120));
  };
  /* vault bars synthesised offline can sit on another price scale: re-anchor them to the live mark (same rule as the v18.3.1 loader) */
  V.peekScale = (bars, mark) => { const bs = bars || [], m = +mark, last = bs.length ? bs[bs.length - 1].c : 0; if (!(m > 0) || !(last > 0) || Math.abs(last / m - 1) <= 0.2) return bs; const k = m / last; return bs.map((b) => Object.assign({}, b, { o: b.o * k, h: b.h * k, l: b.l * k, c: b.c * k })); };
  V.peekGeom = (bars, W, H, pad) => {
    const p = pad == null ? 6 : pad, bs = bars || []; if (!bs.length || !(W > 0) || !(H > 0)) return { candles: [], lo: 0, hi: 0 };
    let lo = Infinity, hi = -Infinity; for (const b of bs) { if (b.l < lo) lo = b.l; if (b.h > hi) hi = b.h; }
    if (hi <= lo) { hi = lo * 1.001 + 1e-9; lo = lo * 0.999; }
    const sx = (W - 2 * p) / bs.length, y = (v) => p + (H - 2 * p) * (1 - (v - lo) / (hi - lo)), w = Math.max(1, sx * 0.7);
    return { lo, hi, candles: bs.map((b, i) => { const yo = y(b.o), yc = y(b.c), top = Math.min(yo, yc), h = Math.max(1, Math.abs(yc - yo)); return { x: p + i * sx + (sx - w) / 2, w, top, h, yH: y(b.h), yL: y(b.l), up: b.c >= b.o }; }) };
  };
  return V;
})();
if (typeof module !== 'undefined') module.exports = V183;
