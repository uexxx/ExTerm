/* Copyright (c) 2026 ExTerm Labs. All Rights Reserved. Free for personal, non-commercial use. Copying, modifying, reverse-engineering, cloning, or redistributing source or derivative works without express written permission from ExTerm Labs is strictly prohibited. */
/* ExTerm v18.3 UI, part 2 (maths in V183P, v183pcore.js). Stocks · Crypto · On-Chain DEX only. Listeners only, text through
   textContent, strict CSP, Bullion Gold #F5C84B / Crimson #EF4444 on obsidian.
   · pulse     02 24/7 Bot Radar → Bot Sweep Radar | Market Bubbles & Surge Pulse (All | Stocks | Crypto | On-Chain DEX ·
               Tiles | Radar | Bubbles | Table · Buy pressure 1m–24h · Density 1×–3× · Safe Only (Rug Shield v2) · Reset View (0));
               one cached frame feeds all 4 views, the halos, buy pressure and ⚡ surge; hover pre-warms vault candles;
               Enter = chart, E = Lane 18-guarded 1.5× ATR bracket, W = + Watch
   · alpha     01 24/7 Alpha Recs → All | Stocks | Crypto | On-Chain DEX pills, Screener toolbar, collapsible Session Briefing
   · lab       03 Terminal Brain → 3D Neural Reactor | Backtest & Pine Script v5 Lab (editor, presets, multi-option backtest,
               Monte Carlo, walk-forward, equity + drawdown chart, trade ledger, Deploy to Bot / Send to EVO)
   · console   04 24/7 Optional Live Bot → Positions & Bots | Prop Challenges (open positions & risk console, autonomous bot,
               copy-bot, closed trades, Stocks / Crypto EVO cards, prop-firm meters with auto-flatten + lock)
   · copilot   05 Co-Pilot → compact Positions strip + sticky BUY | SELL / SWAP BUY | SWAP SELL ticket header
   · tfs       every timeframe click across the app goes through ONE monotonic tfSeq++ store (V183P.tfStore) */
const V183PUI = (() => {
  const U = { mounted: false, ver: '18.3', tfs: V183P.tfStore({ pulse: '1h', density: '1', tape: '60s', wallets: '24h', radar: '1h', copilot: '1h', lab: '1h' }), cache: V183P.cache(), uni: [], uniAt: 0, pulse: { mode: 'radar', view: 'bubbles', cls: 'all', safe: true, zoom: 1, frame: null, hover: null, clicks: [], seq: 0 }, warm: new Map(), watch: [], scr: { cls: 'all', minScore: 0, minLiq: 0, regime: 'any', q: '' }, brief: true, brain: 'reactor', fleet: 'pos', lab: { res: null, src: '', preset: 'RSI(2)', runs: 0 }, bot: Object.assign({}, V183P.BOT_DEFAULT), copy: Object.assign({}, V183P.COPY_DEFAULT), prop: null, chain: [], blocked: [], keys: { chart: 0, bracket: 0, watch: 0 }, acts: 0, names: {} };
  const $1 = (s, r) => (r || document).querySelector(s), $$1 = (s, r) => [...(r || document).querySelectorAll(s)];
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (cls, txt, title) => { const b = el('button', cls, txt); b.type = 'button'; if (title) { b.title = title; b.setAttribute('aria-label', title); } return b; };
  const T = (m, k) => { if (typeof toast === 'function') toast(String(m).replace(/[&<>"']/g, ''), k); };
  const api = (p, b, ms) => (typeof V179UI !== 'undefined' && V179UI.api ? V179UI.api(p, b, ms) : Promise.reject(new Error('launcher API unavailable')));
  const tab = () => (typeof curTab !== 'undefined' ? curTab : 'markets');
  const mode = () => (typeof V179UI !== 'undefined' && V179UI.mode) || 'PAPER';
  const set = (e, v) => { if (e && e.textContent !== v) e.textContent = v; };
  const typing = (t) => !!(t && (t.isContentEditable || (t.closest && t.closest('input,textarea,select,[contenteditable="true"]'))));
  const save = (k, v) => { try { localStorage.setItem('x183p.' + k, JSON.stringify(v)); } catch (e) { /* private window */ } };
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem('x183p.' + k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const money = (v) => (typeof V182 !== 'undefined' ? V182.money(v) : '$' + (+v || 0).toFixed(2));
  const pxs = (p, s) => (typeof V182 !== 'undefined' ? V182.px(p, s && s.startsWith('oc:') ? 'onchain' : V183P.classOf(s) === 'stocks' ? 'stock' : '') : (+p || 0).toPrecision(6));
  const pxOf = (s) => { try { return typeof px === 'function' ? px(s) : 0; } catch (e) { return 0; } };
  const go = (k) => { if (typeof V182UI !== 'undefined') V182UI.fast.go(k); else if (typeof V177UI !== 'undefined') V177UI.go(k); };
  const name = (s) => { try { return s.startsWith('oc:') && typeof OC !== 'undefined' && OC.meta[s] ? OC.meta[s].s : s.startsWith('oc:') && U.names[s] ? U.names[s] : typeof baseOf === 'function' ? baseOf(s) : s; } catch (e) { return U.names[s] || s; } };
  const DPR = () => Math.max(1, Math.min(3, devicePixelRatio || 1));
  const seg = (cls, label, items, key, cur) => { const w = el('span', 'x183p-seg ' + (cls || '')); w.setAttribute('role', 'radiogroup'); w.setAttribute('aria-label', label); for (const [v, l] of items) { const b = btn('x183p-sb mono', l, label + ': ' + l); b.dataset[key] = v; b.setAttribute('role', 'radio'); const on = String(v) === String(cur); b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); w.appendChild(b); } return w; };
  const mark = (root, key, v) => { for (const b of $$1('[data-' + key + ']', root)) { const on = b.dataset[key.replace(/-([a-z])/g, (m, c) => c.toUpperCase())] === String(v); b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); } };
  const subMode = (id, label, items, cur, onPick) => { const w = el('div', 'x183p-mode'); w.id = id; w.setAttribute('role', 'tablist'); w.setAttribute('aria-label', label); for (const [k, l] of items) { const b = btn('x183p-mb mono', l, l); b.dataset.x183pm = k; b.setAttribute('role', 'tab'); const on = k === cur; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); w.appendChild(b); } w.addEventListener('click', (e) => { const b = e.target.closest('[data-x183pm]'); if (!b) return; for (const x of w.children) { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); } onPick(b.dataset.x183pm); }); return w; };

  /* ══ 0. Lane 18 + Lane 26 context shared by every order path ══ */
  const Risk = U.risk = {
    ctx(o) {
      /* LIVE was armed through both gates; every LIVE order still needs Gate 1 to be alive right now (bridge heartbeat or signer) */
      const g1 = typeof V183UI !== 'undefined' ? V183.gate1(V183UI.live.state()).ok : false;
      return { kill: U.bot.kill, gates: { ok: mode() !== 'LIVE' || g1 }, prop: U.prop && U.prop.on ? U.prop.s : null, token: o && o.token, feedAt: o && o.feedAt, now: Date.now(), open: Pos.rows().length, maxPos: o && o.auto ? U.bot.maxPos : null, dayPnl: Pos.dayPnl(), dailyCap: o && o.auto ? U.bot.dailyCap : null };
    },
    check(o, extra) { const fw = V183P.firewall(o, Object.assign(this.ctx(extra), extra || {})); if (!fw.ok) { U.blocked.unshift({ t: Date.now(), sym: o.sym, why: fw.why }); U.blocked = U.blocked.slice(0, 40); if (typeof V183UI !== 'undefined') V183UI.reactor.shocks.push({ at: 'exec', life: 1.1, t: 0 }); } return fw; },
    audit(type, x) { V183P.chainAppend(U.chain, Object.assign({ type, t: Date.now(), mode: mode() }, x)); if (U.chain.length > 500) U.chain.splice(0, U.chain.length - 500); },
  };

  /* ══ 1. ONE tfSeq store for every timeframe surface ══ */
  const TFS = U.tfM = {
    SURF: [['#tfBtns [data-tf]', 'copilot', (b) => b.dataset.tf], ['#tfBtns button', 'copilot', (b) => b.dataset.tf || b.textContent.trim()], ['[data-x183ptf]', null, (b) => b.dataset.v], ['#p4Win [data-v]', 'pulse', (b) => b.dataset.v], ['#p4Den [data-v]', 'density', (b) => b.dataset.v], ['[data-x183tf="tape"] [data-v]', 'tape', (b) => b.dataset.v], ['[data-x178w]', 'wallets', (b) => b.dataset.x178w], ['#lbWin [data-win]', 'wallets', (b) => b.dataset.win], ['[data-x183tf="radar"] [data-v]', 'radar', (b) => b.dataset.v]],
    bind() {
      if (document._x183ptf) return; document._x183ptf = true;
      document.addEventListener('click', (e) => {
        if (!e.target.closest) return; for (const [q, s0, val] of this.SURF) { const b = e.target.closest(q); if (!b) continue; const s = s0 || b.closest('[data-x183ps]') && b.closest('[data-x183ps]').dataset.x183ps; if (!s) continue; const tok = U.tfs.set(s, String(val(b) || '').replace(/×$/, '')); if (tok) { b.closest('[role="radiogroup"],.x183p-seg,#tfBtns,.x183-tfs') && b.parentElement && [...b.parentElement.children].forEach((x) => { if (x.tagName === 'BUTTON') { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); } }); document.dispatchEvent(new CustomEvent('x183p-tf', { detail: tok })); } return; }
      }, true);
    },
  };

  /* ══ 2. Market Bubbles & Surge Pulse ══ */
  const Pulse = U.pulseM = {
    TF: V183P.TFS.pulse,
    mount() {
      const s = $1('#tab-botradar'); if (!s || $1('#x183pPM')) return;
      const sw = subMode('x183pPM', '02 24/7 Bot Radar mode', [['radar', 'Bot Sweep Radar'], ['pulse', 'Market Bubbles & Surge Pulse']], U.pulse.mode, (k) => this.setMode(k));
      s.insertBefore(sw, s.firstChild);
      const P = el('div', 'x183p-pulse'); P.id = 'x183pPulse'; P.hidden = true; P.setAttribute('aria-label', 'Market Bubbles & Surge Pulse');
      const bar = el('div', 'x183p-bar mono'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Pulse controls');
      bar.append(seg('', 'Asset class', V183P.CLASSES, 'x183pc', U.pulse.cls), seg('', 'View', [['tiles', 'Tiles'], ['radar', 'Radar'], ['bubbles', 'Bubbles'], ['table', 'Table']], 'x183pv', U.pulse.view));
      const tf = seg('', 'Buy pressure window', this.TF.map((v) => [v, v]), 'x183ptfv', U.tfs.get('pulse')); tf.dataset.x183ps = 'pulse'; for (const b of tf.children) { b.dataset.x183ptf = '1'; b.dataset.v = b.dataset.x183ptfv; }
      const dn = seg('', 'Density', [['1', '1×'], ['2', '2×'], ['3', '3×']], 'x183pdv', U.tfs.get('density')); dn.dataset.x183ps = 'density'; for (const b of dn.children) { b.dataset.x183ptf = '1'; b.dataset.v = b.dataset.x183pdv; }
      const lb = el('span', 'x183p-lbl', 'Buy pressure'); const safe = btn('x183p-sb x183p-safe mono', 'Safe Only (Rug Shield v2)', 'Quarantine honeypots, < $25K pools and > 4σ wash volume'); safe.id = 'x183pSafe'; safe.dataset.x183pa = 'safe';
      const rv = btn('x183p-sb mono', 'Reset View (0)', 'Reset zoom to 1× (key 0)'); rv.dataset.x183pa = 'reset';
      const st = el('span', 'x183p-st'); st.id = 'x183pSt';
      bar.append(lb, tf, dn, safe, rv, st);
      const stage = el('div', 'x183p-stage'); stage.id = 'x183pStage';
      const cv = el('canvas', 'x183p-cv'); cv.id = 'x183pCv'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Market bubbles: Bullion Gold gainers, Crimson losers, double gold halo = smart money or insider buys');
      const tiles = el('div', 'x183p-tiles'); tiles.id = 'x183pTiles'; const tb = el('div', 'x183p-tbl mono'); tb.id = 'x183pTbl'; tb.setAttribute('role', 'table');
      const tip = el('div', 'x183p-tip mono'); tip.id = 'x183pTip'; tip.hidden = true;
      const keys = el('div', 'x183p-keys mono', 'hover = pre-warm · Enter chart · E 1.5× ATR bracket · W + Watch · 0 reset');
      stage.append(cv, tiles, tb, tip); P.append(bar, stage, keys); s.appendChild(P);
      bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x183pc) { U.pulse.cls = V183P.normCls(b.dataset.x183pc); if (U.pulse.cls === 'onchain' && !U.uni.some((u) => V183P.classOf(u.sym, u.mkt) === 'onchain') && Date.now() - U.uniAt > 3000) this.fetch(); mark(bar, 'x183pc', U.pulse.cls); this.paint(); } else if (b.dataset.x183pv) { U.pulse.view = b.dataset.x183pv; mark(bar, 'x183pv', U.pulse.view); save('pv', U.pulse.view); this.paint(); } else if (b.dataset.x183pa === 'safe') { U.pulse.safe = !U.pulse.safe; save('safe', U.pulse.safe); this.paint(); } else if (b.dataset.x183pa === 'reset') this.reset(); });
      cv.addEventListener('wheel', (e) => { if (U.pulse.view !== 'bubbles' && U.pulse.view !== 'radar') return; e.preventDefault(); U.pulse.zoom = V183.wheelZoom(U.pulse.zoom, e.deltaY); this.draw(); }, { passive: false });
      cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); this.hit(e.clientX - r.left, e.clientY - r.top, e.clientX - stage.getBoundingClientRect().left, e.clientY - stage.getBoundingClientRect().top); });
      cv.addEventListener('pointerleave', () => { this.hover(null); });
      cv.addEventListener('click', () => { if (U.pulse.hover) Keys.run('chart'); });
      for (const host of [tiles, tb]) { host.addEventListener('pointerover', (e) => { const x = e.target.closest('[data-sym]'); this.hover(x ? x.dataset.sym : null, x); }); host.addEventListener('click', (e) => { const a = e.target.closest('[data-x183pk]'); if (a) { this.hover(a.closest('[data-sym]').dataset.sym); Keys.run(a.dataset.x183pk); return; } const x = e.target.closest('[data-sym]'); if (x) { this.hover(x.dataset.sym); Keys.run('chart'); } }); }
      document.addEventListener('x183p-tf', (e) => { const t = e.detail; if (t.s === 'pulse' || t.s === 'density') this.select(t); });
      this.setMode(load('pm', 'radar'), true);
    },
    setMode(k, quiet) {
      U.pulse.mode = k === 'pulse' ? 'pulse' : 'radar'; save('pm', U.pulse.mode); const s = $1('#tab-botradar'), P = $1('#x183pPulse'); if (!s || !P) return;
      s.classList.toggle('x183p-on', U.pulse.mode === 'pulse'); P.hidden = U.pulse.mode !== 'pulse'; mark($1('#x183pPM'), 'x183pm', U.pulse.mode);
      for (const b of $$1('#x183pPM [data-x183pm]')) b.setAttribute('aria-selected', String(b.dataset.x183pm === U.pulse.mode));
      if (U.pulse.mode === 'pulse') { if (Date.now() - U.uniAt > 15000) this.fetch(); this.paint(); }
      if (!quiet) T(U.pulse.mode === 'pulse' ? 'Market Bubbles & Surge Pulse' : 'Bot Sweep Radar', 'acc');
    },
    open(view) { go('botradar'); setTimeout(() => { this.setMode('pulse', true); if (view) { U.pulse.view = view; mark($1('#x183pPulse'), 'x183pv', view); } this.paint(); }, 0); },
    /* the universe: launcher pulse rows for all 6 windows (fetched once, refreshed every 15 s) + On-Chain DEX pairs from the page */
    async fetch() {
      U.uniAt = Date.now(); const by = new Map(), ctx = typeof V180UI !== 'undefined' ? V180UI.ctx || {} : {};
      const got = await Promise.allSettled(this.TF.map((tf) => api('/api/v1/scanner/pulse?tf=' + tf + '&seq=' + U.tfs.seq + '&s=pulse', null, 3000).then((j) => [tf, (j.out || {}).rows || []])));
      for (const g of got) { if (g.status !== 'fulfilled') continue; const [tf, rows] = g.value; for (const r of rows) { const u = by.get(r.sym) || { sym: r.sym, tf: {} }; u.tf[tf] = { ret: r.ret, bp: r.bp, vol: r.vol, volPrev: r.volPrev, bpPrev: r.bpPrev, px: r.px, volHist: r.volHist }; if (r.mkt) u.mkt = V183P.normCls(r.mkt); if (r.name) { u.name = r.name; U.names[r.sym] = r.name; } if (r.liq != null && u.liq == null) u.liq = r.liq; by.set(r.sym, u); } }
      /* page On-Chain DEX pairs: every window gets its own return / buy pressure / volume (scaled from the pair's 1h / 24h stats) */
      try { if (typeof OC !== 'undefined' && OC.stats) for (const s of Object.keys(OC.stats).slice(0, 60)) { const st = OC.stats[s] || {}; if (!(st.price > 0)) continue; const u = by.get(s) || { sym: s, tf: {} }; u.mkt = 'onchain'; const sf = (() => { try { const m = OC.meta[s] || {}, p = OC.parse(s) || {}; return m.ca && typeof Safety !== 'undefined' ? Safety.cache[p.chain + ':' + m.ca] : null; } catch (e) { return null; } })(); if (st.liq != null || st.liquidity != null) u.liq = st.liq != null ? st.liq : st.liquidity; u.honeypot = !!(sf && (sf.honeypot || /honeypot/i.test(sf.grade || ''))); const base = st.buys != null && st.sells != null && st.buys + st.sells > 0 ? st.buys / (st.buys + st.sells) : 0.5, v24 = +st.vol24 || +st.vol || 0; for (const tf of this.TF) { if (u.tf[tf] || (st.ch24 == null && st.ch1h == null)) continue; const fr = (V183P.TF_SEC[tf] || 3600) / 86400, ret = tf === '24h' && st.ch24 != null ? +st.ch24 : st.ch1h != null && fr <= 1 / 24 ? +st.ch1h * Math.sqrt(fr * 24) : (+st.ch24 || 0) * Math.sqrt(fr), tilt = Math.max(-1, Math.min(1, ret / 10)); u.tf[tf] = { ret, bp: Math.max(0.05, Math.min(0.95, base * 0.6 + (0.5 + tilt * 0.4) * 0.4)), vol: v24 * fr, volPrev: v24 * fr / (1 + Math.max(-0.5, Math.min(2, ret / 20))), px: st.price }; } by.set(s, u); } } catch (e) { /* on-chain module not built */ }
      for (const u of by.values()) { const b = String(u.sym).replace(/-USD.*$/, '').replace(/^oc:[^:]+:/, '').toUpperCase(), sm = ctx.smart && ctx.smart[b], f4 = ctx.form4 && ctx.form4[b]; if (sm) u.whale30d = sm.n; if (f4) u.form4n = f4.n || f4.count || (f4.buys != null ? f4.buys : 1); }
      U.uni = [...by.values()]; U.cache.bust(); if (U.pulse.mode === 'pulse' && tab() === 'botradar') this.paint();
    },
    /* a timeframe / density click: frame 0 = cache lookup (adjacent windows pre-computed) + paint of every view's data */
    select(tok) {
      const t0 = performance.now(); this.paint(tok);
      const ms = performance.now() - t0; U.pulse.clicks.push({ tf: tok.v, s: tok.s, ms, seq: tok.seq }); if (U.pulse.clicks.length > 80) U.pulse.clicks.shift();
    },
    opts() { return { cls: U.pulse.cls, safe: U.pulse.safe, density: +U.tfs.get('density') || 1 }; },
    paint(tok) {
      const P = $1('#x183pPulse'); if (!P || P.hidden) return; const tf = U.tfs.get('pulse'), o = this.opts(), seq = tok ? tok.seq : U.tfs.seq;
      const f = U.cache.get(U.uni, tf, o); U.pulse.frame = f; U.pulse.seq = seq; U.pulse.views = { bubbles: seq, tiles: seq, radar: seq, table: seq, buyPressure: seq, surge: seq, halos: seq };
      const sb = $1('#x183pSafe'); if (sb) { sb.classList.toggle('on', U.pulse.safe); sb.setAttribute('aria-pressed', String(U.pulse.safe)); }
      mark(P, 'x183ptfv', tf); mark(P, 'x183pdv', U.tfs.get('density'));
      set($1('#x183pSt'), tf + ' · ' + f.rows.length + ' shown · buys ' + Math.round(f.buyPressure * 100) + '% · ' + (f.blocked.length ? f.blocked.length + ' trap' + (f.blocked.length === 1 ? '' : 's') + (U.pulse.safe ? ' quarantined' : ' shown dashed') : 'no traps') + ' · ' + (U.uni.length ? 'updated ' + V183.clock(Date.now()) : 'warming… (launcher)'));
      const v = U.pulse.view, cv = $1('#x183pCv'), ti = $1('#x183pTiles'), tb = $1('#x183pTbl'); cv.hidden = !(v === 'bubbles' || v === 'radar'); ti.hidden = v !== 'tiles'; tb.hidden = v !== 'table';
      if (v === 'tiles') this.tiles(f); else if (v === 'table') this.table(f); else this.draw();
      try { requestIdleCallback ? requestIdleCallback(() => U.cache.prewarm(U.uni, tf, o)) : setTimeout(() => U.cache.prewarm(U.uni, tf, o), 0); } catch (e) { setTimeout(() => U.cache.prewarm(U.uni, tf, o), 0); }
    },
    reset() { U.pulse.zoom = 1; this.draw(); },
    pos(f, W, H) { const v = U.pulse.view, z = U.pulse.zoom, s = Math.min(W, H) * 0.46 * z; return (v === 'radar' ? f.radar : f.bubbles).map((b, i) => ({ sym: b.sym, x: W / 2 + b.x * s * (v === 'radar' ? 1 : 1.9), y: H / 2 + b.y * s * (v === 'radar' ? 1 : 1.9), r: v === 'radar' ? 5 + Math.min(12, f.rows[f.rows.findIndex((r) => r.sym === b.sym)].surge * 2) * z : b.r * z, up: b.up, halo: b.halo, dashed: b.dashed })); },
    draw() {
      const cv = $1('#x183pCv'), f = U.pulse.frame; if (!cv || cv.hidden || !f) return; const d = DPR(), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#050608'; g.fillRect(0, 0, W, H); const MONO = 'ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace';
      if (U.pulse.view === 'radar') { g.strokeStyle = 'rgba(245,200,75,0.10)'; g.lineWidth = 1; const s = Math.min(W, H) * 0.46 * U.pulse.zoom; for (const k of [0.33, 0.66, 1]) { g.beginPath(); g.arc(W / 2, H / 2, s * k, 0, 6.2832); g.stroke(); } g.font = '600 10px ' + MONO; g.fillStyle = 'rgba(203,213,225,0.6)'; g.textAlign = 'center'; ['Stocks', 'Crypto', 'On-Chain DEX'].forEach((l, i) => { const a = (i + 0.5) * (Math.PI * 2 / 3); g.fillText(l, W / 2 + Math.cos(a) * s * 1.02, H / 2 + Math.sin(a) * s * 1.02); }); g.fillText('⚡ surge → centre', W / 2, H - 10); }
      const P = this.pos(f, W, H); this.P = P; const hv = U.pulse.hover;
      for (const b of P) {
        const [r0, g0, b0] = V183.bubbleRgb(b.up ? 1 : -1); g.globalAlpha = 1;
        if (b.halo) { g.strokeStyle = 'rgba(245,200,75,0.85)'; g.lineWidth = 1.6; for (const k of [5, 10]) { g.beginPath(); g.arc(b.x, b.y, b.r + k + Math.sin(Date.now() / 300) * 1.2, 0, 6.2832); g.stroke(); } }
        g.fillStyle = 'rgba(' + r0 + ',' + g0 + ',' + b0 + ',' + (b.dashed ? 0.08 : 0.22) + ')'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.2832); g.fill();
        g.setLineDash(b.dashed ? [4, 3] : []); g.strokeStyle = b.dashed ? '#EF4444' : 'rgb(' + r0 + ',' + g0 + ',' + b0 + ')'; g.lineWidth = hv === b.sym ? 2.6 : 1.2; g.stroke(); g.setLineDash([]);
        if (b.r >= 14) { const row = f.rows.find((r) => r.sym === b.sym) || {}; g.font = '700 ' + Math.min(13, Math.max(9, b.r / 2.6)).toFixed(0) + 'px ' + MONO; g.textAlign = 'center'; g.fillStyle = '#E5E7EB'; g.fillText(name(b.sym).slice(0, 8), b.x, b.y - 1); g.font = '600 9px ' + MONO; g.fillStyle = b.up ? '#F5C84B' : '#EF4444'; g.fillText((row.ret >= 0 ? '+' : '−') + Math.abs(row.ret || 0).toFixed(2) + '%', b.x, b.y + 10); }
      }
      if (f.blocked.length && !U.pulse.safe) { /* the quarantined traps were drawn dashed above */ }
      if (!P.length) { g.font = '600 12px ' + MONO; g.fillStyle = 'rgba(203,213,225,0.7)'; g.textAlign = 'center'; g.fillText(U.uni.length ? 'nothing in this filter' : 'warming the pulse (ExTerm launcher)…', W / 2, H / 2); }
    },
    tiles(f) {
      const h = $1('#x183pTiles'); h.textContent = '';
      for (const t of f.tiles) { const r = f.rows.find((x) => x.sym === t.sym), d = el('div', 'x183p-tile' + (t.up ? ' up' : ' dn') + (t.halo ? ' halo' : '') + (t.dashed ? ' trap' : '')); d.dataset.sym = t.sym; d.tabIndex = 0; d.style.left = (t.x * 100).toFixed(3) + '%'; d.style.top = (t.y * 100).toFixed(3) + '%'; d.style.width = (t.w * 100).toFixed(3) + '%'; d.style.height = (t.h * 100).toFixed(3) + '%'; d.append(el('b', null, name(t.sym)), el('span', 'mono', (r.ret >= 0 ? '+' : '−') + Math.abs(r.ret).toFixed(2) + '%'), el('i', 'mono', r.surgeTxt + ' · ' + r.bpTxt)); if (t.halo) d.title = r.halo.text; h.appendChild(d); }
      if (!f.tiles.length) h.appendChild(el('div', 'x183p-empty', U.uni.length ? 'nothing in this filter' : 'warming the pulse (ExTerm launcher)…'));
    },
    table(f) {
      const h = $1('#x183pTbl'); h.textContent = ''; const hd = el('div', 'x183p-tr x183p-th'); hd.setAttribute('role', 'row'); for (const c of ['Symbol', 'Class', 'Return', 'Buy pressure', '⚡ Surge', 'Halo', '']) { const x = el('span', null, c); x.setAttribute('role', 'columnheader'); hd.appendChild(x); } h.appendChild(hd);
      for (const r of f.table) { const row = el('div', 'x183p-tr' + (r.safe ? '' : ' trap')); row.setAttribute('role', 'row'); row.dataset.sym = r.sym; row.tabIndex = 0; const a = el('span', 'x183p-ra'); for (const [k, l] of [['chart', 'Chart'], ['bracket', 'E'], ['watch', '+ Watch']]) { const b = btn('btn xs ghost', l, l + ' ' + r.sym); b.dataset.x183pk = k; a.appendChild(b); } const cells = [el('b', null, name(r.sym)), el('span', null, r.cls === 'onchain' ? 'On-Chain DEX' : r.cls === 'crypto' ? 'Crypto' : 'Stocks'), el('span', r.ret.startsWith('−') ? 'dn' : 'up', r.ret), el('span', null, r.bp), el('span', null, r.surge), el('span', r.halo ? 'x183p-hl' : '', r.halo ? '◎◎ ' + r.halo : '–'), a]; for (const c of cells) { c.setAttribute('role', 'cell'); row.appendChild(c); } h.appendChild(row); }
    },
    hit(x, y, sx, sy) { let h = null; for (const b of this.P || []) if (Math.hypot(b.x - x, b.y - y) <= b.r + 4) h = b.sym; this.hover(h, null, sx, sy); },
    hover(sym, node, sx, sy) {
      if (U.pulse.hover !== sym) { U.pulse.hover = sym; if (U.pulse.view === 'bubbles' || U.pulse.view === 'radar') this.draw(); if (sym) Warm.go(sym); }
      const tip = $1('#x183pTip'); if (!tip) return; const f = U.pulse.frame, r = sym && f && (f.rows.find((x) => x.sym === sym) || f.blocked.find((x) => x.sym === sym));
      if (!r) { tip.hidden = true; return; } tip.hidden = false; tip.textContent = name(sym) + ' ' + (r.ret >= 0 ? '+' : '−') + Math.abs(r.ret).toFixed(2) + '% · ' + r.bpTxt + ' · ' + r.surgeTxt + (r.halo.on ? ' · ◎◎ ' + r.halo.text : '') + (r.safe ? '' : ' · ✕ ' + r.trap.join(', ')) + (U.warm.has(sym) ? ' · candles warm' : '');
      if (sx != null) { tip.style.left = Math.round(sx + 14) + 'px'; tip.style.top = Math.round(sy + 10) + 'px'; } else if (node) { tip.style.left = node.offsetLeft + 'px'; tip.style.top = (node.offsetTop + node.offsetHeight) + 'px'; }
    },
  };
  /* hover pre-warm: vault candles (SQLite WAL, < 1 ms on the launcher) for the hovered symbol */
  const Warm = U.warmM = {
    go(sym) { if (U.warm.has(sym)) return; U.warm.set(sym, { t: Date.now(), rows: null }); const t0 = performance.now(); api('/api/v1/candles?sym=' + encodeURIComponent(sym) + '&tf=1m&n=300', null, 1500).then((j) => { const w = U.warm.get(sym); if (w) { w.rows = (j.out || {}).rows || []; w.ms = performance.now() - t0; w.serverMs = (j.out || {}).ms; } }).catch(() => {}); if (U.warm.size > 200) U.warm.delete(U.warm.keys().next().value); },
    bars(sym) { const w = U.warm.get(sym); return w && w.rows ? w.rows.map((r) => ({ t: r[0], o: r[1], h: r[2], l: r[3], c: r[4], v: r[5] })) : []; },
  };
  /* Enter / E / W on the hovered bubble / tile / row */
  const Keys = U.keysM = {
    sym() { return tab() === 'botradar' && U.pulse.mode === 'pulse' ? U.pulse.hover : null; },
    run(k, sym) {
      sym = sym || U.pulse.hover; if (!sym) return false; U.acts++;
      if (k === 'chart') { U.keys.chart++; try { if (typeof openSym === 'function') openSym(sym); } catch (e) { /* picker */ } go('copilot'); return true; }
      if (k === 'watch') { U.keys.watch++; Watch.add(sym); return true; }
      if (k === 'bracket') { U.keys.bracket++; Bracket.queue(sym); return true; }
      return false;
    },
    key(e) {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return false; const k = V183P.PULSE_KEYS[e.key]; if (!k) return false;
      if (tab() === 'botradar' && U.pulse.mode === 'pulse') { if (k === 'reset') { e.preventDefault(); Pulse.reset(); return true; } if (!U.pulse.hover) return false; e.preventDefault(); e.stopImmediatePropagation(); return this.run(k); }
      if ((k === 'watch') && tab() === 'alpha' && typeof V183UI !== 'undefined' && V183UI.grid.active) { const r = V180UI.rows.get(V183UI.grid.active); if (r) { e.preventDefault(); Watch.add(r.sym); return true; } }
      return false;
    },
  };
  const Watch = U.watchM = {
    add(sym) {
      try { if (typeof ST !== 'undefined' && !ST.watch.includes(sym)) { ST.watch.unshift(sym); if (typeof renderWatch === 'function') renderWatch(); if (typeof saveState === 'function') saveState(); if (typeof Feed !== 'undefined' && Feed.subscribe) Feed.subscribe([sym]); } } catch (e) { /* watchlist not built */ }
      if (!U.watch.includes(sym)) { U.watch.unshift(sym); U.watch = U.watch.slice(0, 40); save('watch', U.watch); }
      api('/api/lane16/watch', { sym }, 1500).catch(() => {}); Risk.audit('WATCH', { sym });
      T('+ Watch ' + name(sym) + ' → Co-Pilot watchlist + Alpha Recs scanner queue', 'acc'); Alpha.paintBrief();
    },
  };
  /* E: a 1.5× ATR bracket, Lane 18 firewall first; PAPER fills on the paper account, LIVE goes to your bot via Lane 19 + a server shadow bracket */
  const Bracket = U.bracketM = {
    queue(sym, side) {
      const bars = Warm.bars(sym), last = bars.length ? bars[bars.length - 1].c : 0, mk = pxOf(sym) || last || ((U.pulse.frame && (U.pulse.frame.rows.find((r) => r.sym === sym) || {}).px) || 0); if (!(mk > 0)) { T('No price for ' + name(sym) + ' yet: hover again in a second (pre-warm)', 'amb'); return null; }
      const atr = V183P.atr(bars) || mk * 0.01, br = V183P.bracket(mk, atr, side || 'buy', 1.5), usd = Math.max(10, Math.min(1000, (U.bot.riskUsd || 100) / Math.max(1e-9, br.risk / mk)));
      const f = (U.pulse.frame && (U.pulse.frame.rows.concat(U.pulse.frame.blocked)).find((r) => r.sym === sym)) || {};
      const o = { sym, side: br.side, usd, riskUsd: (usd / mk) * br.risk, slipPct: 0.1, mode: mode() }, fw = Risk.check(o, { token: f.trap && f.trap.length ? { honeypot: f.trap.includes('honeypot'), liq: f.liq } : null, feedAt: Date.now() });
      if (!fw.ok) { T('Lane 18 blocked ' + name(sym) + ': ' + fw.why.join(' · '), 'amb'); return { blocked: fw.why }; }
      if (mode() === 'LIVE') { const id = 'pulse-' + Date.now().toString(36); api('/api/lane19/order', { id, sym, side: br.side, usd: Math.round(usd), type: 'BRACKET', mode: 'LIVE', stop: br.stop, tp1: br.tp1, verdict: 'fw-ok' }).catch(() => {}); api('/api/v1/brackets', { op: 'add', id, sym, side: br.side === 'buy' ? 'long' : 'short', stop: br.stop, tp1: br.tp1, qty: usd / mk }).catch(() => {}); }
      else { try { const t = ACC.buy(sym, mk, usd, Date.now(), { slPx: br.stop, tpPx: br.tp1, reason: 'Pulse 1.5× ATR bracket', src: 'pulse' }); if (t && typeof tradeToast === 'function') tradeToast(t, 'Paper account'); } catch (e) { T('Paper bracket failed: ' + e.message, 'amb'); return null; } }
      Risk.audit('BRACKET', { sym, side: br.side, entry: mk, stop: br.stop, tp1: br.tp1 }); T(mode() + ' bracket ' + name(sym) + ' · stop ' + pxs(br.stop, sym) + ' · TP1 ' + pxs(br.tp1, sym), 'acc'); return br;
    },
  };

  /* ══ 3. 01 24/7 Alpha Recs: asset pills, Screener, Session Briefing ══ */
  const Alpha = U.alphaM = {
    mount() {
      const s = $1('#tab-alpha'); if (!s || $1('#x183pScr')) return;
      try { V180.FILTERS.splice(0, V180.FILTERS.length, ...V183P.CLASSES); for (const b of $$1('[data-x180f]', s)) { const f = V183P.CLASSES.find((x) => x[0] === b.dataset.x180f); if (f) set(b, f[1]); } } catch (e) { /* v18.0 pills */ }
      const pills = s.querySelector('.x180-pills'); if (pills) pills.classList.add('x183p-cls');
      const scr = el('div', 'x183p-scr mono'); scr.id = 'x183pScr'; scr.setAttribute('role', 'search'); scr.setAttribute('aria-label', 'Screener');
      const lbl = el('b', null, 'Screener');
      const ms = el('label', null, 'Min Score '); const msI = el('input', 'in mono'); msI.type = 'number'; msI.min = '0'; msI.max = '100'; msI.step = '5'; msI.value = String(U.scr.minScore); msI.dataset.x183ps2 = 'minScore'; ms.appendChild(msI);
      const ml = el('label', null, 'Min Liquidity $'); const mlI = el('input', 'in mono'); mlI.type = 'number'; mlI.min = '0'; mlI.step = '5000'; mlI.value = String(U.scr.minLiq); mlI.dataset.x183ps2 = 'minLiq'; ml.appendChild(mlI);
      const rg = el('select', 'in mono'); rg.dataset.x183ps2 = 'regime'; rg.setAttribute('aria-label', 'RSI / Trend regime'); for (const [k, l] of V183P.REGIMES) { const o = el('option', null, l); o.value = k; rg.appendChild(o); } rg.value = U.scr.regime;
      const q = el('input', 'in mono'); q.type = 'search'; q.placeholder = 'Ticker or contract address…'; q.dataset.x183ps2 = 'q'; q.setAttribute('aria-label', 'Search ticker or CA'); q.value = U.scr.q;
      const cnt = el('span', 'x183p-cnt'); cnt.id = 'x183pScrN';
      scr.append(lbl, ms, ml, rg, q, cnt);
      const br = el('details', 'x183p-brief'); br.id = 'x183pBrief'; br.open = U.brief; const sm = el('summary', 'mono', 'Session Briefing'); const bb = el('div', 'x183p-bb'); bb.id = 'x183pBB'; br.append(sm, bb);
      br.addEventListener('toggle', () => { U.brief = br.open; save('brief', U.brief); });
      const anchor = pills || s.firstChild; anchor.after(scr); scr.after(br);
      scr.addEventListener('input', (e) => { const i = e.target.closest('[data-x183ps2]'); if (!i) return; const k = i.dataset.x183ps2; U.scr[k] = k === 'q' || k === 'regime' ? i.value : Math.max(0, +i.value || 0); save('scr', U.scr); this.repaint(); });
      bb.addEventListener('click', (e) => { const a = e.target.closest('[data-x183pb]'); if (!a) return; const sym = a.closest('[data-sym]').dataset.sym; const r = typeof V180UI !== 'undefined' && [...V180UI.rows.values()].find((x) => x.sym === sym); if (a.dataset.x183pb === 'chart') { if (r) V180UI.act.chart(r); else Keys.run('chart', sym); } else if (a.dataset.x183pb === 'bracket') { if (r) V180UI.act.mirror(r); else Bracket.queue(sym); } });
      bb.addEventListener('keydown', (e) => { const row = e.target.closest('[data-sym]'); if (!row || typing(e.target)) return; if (e.key === 'Enter') { e.preventDefault(); row.querySelector('[data-x183pb="chart"]').click(); } else if (e.key === 'e' || e.key === 'E') { e.preventDefault(); row.querySelector('[data-x183pb="bracket"]').click(); } });
      /* the v18.0 feed honours the class pill AND the screener */
      if (!V180.feed._x183p) { const f0 = V180.feed; V180.feed = function (rows, f) { return f0.call(this, V183P.screen(rows, Object.assign({}, U.scr, { cls: 'all' })), f); }; V180.feed._x183p = true; }
      if (!V180.pass._x183p) { const p0 = V180.pass; V180.pass = function (r, f) { return f === 'crypto' || f === 'stocks' || f === 'onchain' ? V183P.classOf(r.sym) === f || (f !== 'onchain' && r.mkt === f && V183P.classOf(r.sym) !== 'onchain') : p0.apply(this, arguments); }; V180.pass._x183p = true; }
      this.repaint();
    },
    repaint() { try { if (typeof V180UI !== 'undefined' && V180UI.Alpha) V180UI.Alpha.paint(); } catch (e) { /* alpha */ } this.paintBrief(); },
    paintBrief() {
      const bb = $1('#x183pBB'); if (!bb) return; const D = typeof V180UI !== 'undefined' ? V180UI.data : null, rows = V183P.screen((D && D.rows) || [], Object.assign({}, U.scr, { cls: (typeof V180UI !== 'undefined' && V180UI.filter) || 'all' })), b = V183P.briefing(rows, 5);
      set($1('#x183pScrN'), rows.length + ' match' + (rows.length === 1 ? '' : 'es'));
      const key = JSON.stringify(b.map((x) => x.sym + x.score)) + U.watch.slice(0, 5).join(); if (bb._k === key) return; bb._k = key; bb.textContent = '';
      for (const r of b) { const row = el('details', 'x183p-br'); row.dataset.sym = r.sym; const s = el('summary', 'mono'); s.tabIndex = 0; s.append(el('b', null, name(r.sym)), el('span', r.side === 'SHORT' ? 'dn' : 'up', r.side), el('span', 'x183p-n', String(r.score)), el('span', 'x183p-set', r.setup)); const a = el('span', 'x183p-ra'); for (const [k, l] of [['chart', 'Chart ⏎'], ['bracket', 'Bracket E']]) { const x = btn('btn xs ghost', l, l + ' ' + r.sym); x.dataset.x183pb = k; a.appendChild(x); } s.appendChild(a); row.append(s, el('p', 'x183p-proof', r.proof)); bb.appendChild(row); }
      if (!b.length) bb.appendChild(el('div', 'x183p-empty', D ? 'No setup passes the screener right now.' : 'Warming Alpha Recs (Lanes 11–16)…'));
      if (U.watch.length) { const w = el('div', 'x183p-wq mono', 'Scanner queue: ' + U.watch.slice(0, 8).map(name).join(' · ')); bb.appendChild(w); }
    },
  };
  /* chart tape wallet filter → "Watched Wallets" */
  const Rename = { run() { for (const b of $$1('#tab-markets button, #tab-markets [role="tab"]')) { const t = (b.textContent || '').trim(); if (/^(Wallets|My Wallets|Wallet filter|Tracked Wallets)$/i.test(t)) b.textContent = 'Watched Wallets'; } } };

  /* ══ 4. 03 Terminal Brain → Backtest & Pine Script v5 Lab ══ */
  const Lab = U.labM = {
    mount() {
      const s = $1('#tab-brain'); if (!s || $1('#x183pBM')) return;
      const sw = subMode('x183pBM', '03 Terminal Brain mode', [['reactor', '3D Neural Reactor'], ['lab', 'Backtest & Pine Script v5 Lab']], U.brain, (k) => this.setMode(k)); s.insertBefore(sw, s.firstChild);
      const L = el('div', 'x183p-lab'); L.id = 'x183pLab'; L.hidden = true;
      const ed = el('div', 'x183p-ed'); const pr = el('div', 'x183p-pre mono'); pr.appendChild(el('b', null, 'Presets')); for (const k of Object.keys(V183P.PRESETS)) { const b = btn('x183p-sb mono', k, 'Load the ' + k + ' preset'); b.dataset.x183pl = 'preset'; b.dataset.k = k; pr.appendChild(b); }
      const ta = el('textarea', 'x183p-src mono'); ta.id = 'x183pSrc'; ta.spellcheck = false; ta.setAttribute('aria-label', 'Pine Script v5 source'); ta.value = load('labSrc', V183P.PRESETS[U.lab.preset]);
      const err = el('div', 'x183p-err mono'); err.id = 'x183pErr'; ed.append(pr, ta, err);
      const cfg = el('div', 'x183p-cfg mono'); cfg.id = 'x183pCfg';
      const f = (lab, node) => { const w = el('label', null, lab); w.appendChild(node); cfg.appendChild(w); return node; };
      const inp = (k, v, type, attrs) => { const i = el('input', 'in mono'); i.type = type || 'number'; i.value = String(v); i.dataset.k = k; for (const [a, b] of Object.entries(attrs || {})) i.setAttribute(a, b); return i; };
      const sel2 = (k, opts, v) => { const s2 = el('select', 'in mono'); s2.dataset.k = k; for (const [a, b] of opts) { const o = el('option', null, b); o.value = a; s2.appendChild(o); } s2.value = v; return s2; };
      const C = load('labCfg', {});
      f('Asset (NVDA · BTC-USD · oc:<chain>:<CA>)', inp('sym', C.sym || (typeof ST !== 'undefined' && ST.sel) || 'BTC-USD', 'text'));
      const tfw = el('span', 'x183p-seg'); tfw.dataset.x183ps = 'lab'; for (const v of V183P.TFS.lab) { const b = btn('x183p-sb mono', v, 'Backtest timeframe ' + v); b.dataset.x183ptf = '1'; b.dataset.v = v; b.classList.toggle('on', v === U.tfs.get('lab')); tfw.appendChild(b); } f('Timeframe', tfw);
      f('Lookback bars (100–5,000)', inp('lookback', C.lookback || 1000, 'number', { min: 100, max: 5000, step: 100 }));
      f('Initial capital $', inp('capital', C.capital || 10000, 'number', { min: 100, step: 100 }));
      f('Position sizing', sel2('sizing', [['pct', '% Equity'], ['risk', '$ Risk']], C.sizing || 'pct'));
      f('% Equity / $ Risk', inp('size', C.size || 10, 'number', { min: 0.1, step: 0.5 }));
      f('Commission %', inp('commPct', C.commPct != null ? C.commPct : 0.05, 'number', { min: 0, step: 0.01 }));
      f('DEX gas $ / trade', inp('gasUsd', C.gasUsd != null ? C.gasUsd : 0, 'number', { min: 0, step: 0.1 }));
      f('Slippage bp', inp('slipBp', C.slipBp != null ? C.slipBp : 5, 'number', { min: 0, step: 1 }));
      f('Monte Carlo paths', inp('paths', C.paths || 1000, 'number', { min: 100, max: 5000, step: 100 }));
      f('Walk-forward IS split', inp('split', C.split || 0.7, 'number', { min: 0.5, max: 0.9, step: 0.05 }));
      const run = btn('x183p-run mono', '▶ Run Backtest', 'Compile the script and run the backtest'); run.dataset.x183pl = 'run';
      const dp = btn('btn xs', 'Deploy to Bot (Paper)', 'Send this strategy to the Autonomous Bot in PAPER'); dp.dataset.x183pl = 'deployP';
      const dl = btn('btn xs ghost', 'Deploy to Bot (Live)', 'Send to the Autonomous Bot in LIVE (needs the 2-gate LIVE arm)'); dl.dataset.x183pl = 'deployL';
      const ev = btn('btn xs ghost', 'Send to EVO', 'Hand the stats to Lane 21 Auto-Evolution'); ev.dataset.x183pl = 'evo';
      const acts = el('div', 'x183p-acts'); acts.append(run, dp, dl, ev); cfg.appendChild(acts);
      const res = el('div', 'x183p-res'); res.id = 'x183pRes'; const kp = el('div', 'x183p-kp mono'); kp.id = 'x183pKp'; const ch = el('canvas', 'x183p-eq'); ch.id = 'x183pEq'; ch.setAttribute('role', 'img'); ch.setAttribute('aria-label', 'Equity curve (gold) and drawdown (crimson)'); const mc = el('div', 'x183p-mc mono'); mc.id = 'x183pMc'; const tl = el('div', 'x183p-tl mono'); tl.id = 'x183pTl'; tl.setAttribute('role', 'table'); res.append(kp, ch, mc, tl);
      const grid = el('div', 'x183p-lg'); grid.append(ed, cfg); L.append(grid, res); s.appendChild(L);
      ta.addEventListener('input', () => { save('labSrc', ta.value); const c = V183P.pineCompile(ta.value); set(err, c.ok ? '✓ compiles · ' + (c.meta.kind || '') + ' "' + c.meta.title + '" · ' + c.inputs.length + ' inputs' : '✕ ' + c.error); err.classList.toggle('bad', !c.ok); });
      L.addEventListener('click', (e) => { const b = e.target.closest('[data-x183pl]'); if (!b) return; const k = b.dataset.x183pl; if (k === 'preset') { ta.value = V183P.PRESETS[b.dataset.k]; U.lab.preset = b.dataset.k; ta.dispatchEvent(new Event('input')); } else if (k === 'run') this.run(); else if (k === 'deployP') this.deploy('PAPER'); else if (k === 'deployL') this.deploy('LIVE'); else if (k === 'evo') this.evo(); });
      cfg.addEventListener('change', () => save('labCfg', this.cfg()));
      ta.dispatchEvent(new Event('input')); this.setMode(load('bm', 'reactor'), true);
    },
    setMode(k) {
      U.brain = k === 'lab' ? 'lab' : 'reactor'; save('bm', U.brain); const s = $1('#tab-brain'), L = $1('#x183pLab'); if (!s || !L) return; s.classList.toggle('x183p-lab-on', U.brain === 'lab'); L.hidden = U.brain !== 'lab';
      for (const b of $$1('#x183pBM [data-x183pm]')) { const on = b.dataset.x183pm === U.brain; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }
      try { if (typeof V183UI !== 'undefined') { if (U.brain === 'lab') V183UI.Reactor.stop(); else V183UI.Reactor.start(); } } catch (e) { /* reactor */ }
    },
    open() { go('brain'); setTimeout(() => this.setMode('lab'), 0); },
    cfg() { const o = {}; for (const i of $$1('#x183pCfg [data-k]')) o[i.dataset.k] = i.type === 'number' ? +i.value : i.value; o.tf = U.tfs.get('lab'); return o; },
    async bars(sym, tf, n) {
      const s = String(sym || '').trim(), q = s.startsWith('oc:') || s.startsWith('OC:') ? s : s.toUpperCase();
      try { const j = await api('/api/v1/candles?sym=' + encodeURIComponent(q) + '&tf=' + encodeURIComponent(tf) + '&n=' + n, null, 2500); const r = (j.out || {}).rows || []; if (r.length >= 50) return { src: (j.out.src === 'vault' ? 'SQLite WAL vault' : j.out.src), bars: r.map((x) => ({ t: x[0], o: x[1], h: x[2], l: x[3], c: x[4], v: x[5] })) }; } catch (e) { /* vault off */ }
      try { if (typeof TFX !== 'undefined' && TFX.candles) { const r = await TFX.candles(q, V183P.TF_SEC[tf] || 3600, n); if (r && r.length) return { src: 'chart feed', bars: r.map((x) => ({ t: x.t > 1e12 ? x.t / 1000 : x.t, o: +x.o, h: +x.h, l: +x.l, c: +x.c, v: +x.v || 0 })) }; } } catch (e) { /* feed */ }
      return { src: 'none', bars: [] };
    },
    async run() {
      const src = ($1('#x183pSrc') || {}).value || '', c = this.cfg(), t0 = performance.now(), err = $1('#x183pErr'); save('labCfg', c);
      const comp = V183P.pineCompile(src); if (!comp.ok) { set(err, '✕ ' + comp.error); err.classList.add('bad'); return null; }
      set(err, '… loading ' + c.lookback + ' × ' + c.tf + ' bars for ' + c.sym); const B = await this.bars(c.sym, c.tf, Math.min(5000, Math.max(100, c.lookback)));
      if (B.bars.length < 20) { set(err, '✕ not enough candles for ' + c.sym + ' ' + c.tf + ' (got ' + B.bars.length + '); is the launcher running?'); err.classList.add('bad'); return null; }
      const res = V183P.backtest(B.bars, comp, { sym: c.sym, tf: c.tf, lookback: c.lookback, capital: c.capital, sizing: c.sizing, pct: c.size, riskUsd: c.size, commPct: c.commPct, gasUsd: c.gasUsd, slipBp: c.slipBp, paths: c.paths, split: c.split });
      if (!res.ok) { set(err, '✕ ' + res.error); err.classList.add('bad'); return null; }
      U.lab.res = res; U.lab.src = src; U.lab.name = comp.meta.title; U.lab.runs++; U.lab.ms = performance.now() - t0; set(err, '✓ ' + res.bars + ' bars from the ' + B.src + ' · ' + res.metrics.trades + ' trades · ' + U.lab.ms.toFixed(0) + ' ms'); err.classList.remove('bad');
      this.paint(res, c); return res;
    },
    paint(res, c) {
      const m = res.metrics, kp = $1('#x183pKp'); kp.textContent = '';
      for (const [l, v, cls] of [['Net', money(m.net) + ' (' + (m.netPct * 100).toFixed(2) + '%)', m.net >= 0 ? 'up' : 'dn'], ['Trades', String(m.trades)], ['Win Rate', (m.winRate * 100).toFixed(1) + '%'], ['Profit Factor', Number.isFinite(m.profitFactor) ? m.profitFactor.toFixed(2) : '∞'], ['Sharpe', m.sharpe.toFixed(2)], ['Sortino', m.sortino.toFixed(2)], ['Max DD', (m.maxDD * 100).toFixed(2) + '%', 'dn'], ['EV / trade', money(m.ev), m.ev >= 0 ? 'up' : 'dn']]) { const d = el('div', 'x183p-k'); d.append(el('b', cls || null, v), el('span', null, l)); kp.appendChild(d); }
      const mc = $1('#x183pMc'), wf = res.wf; set(mc, 'Monte Carlo ' + res.mc.paths + ' paths: P5 ' + money(res.mc.p5) + ' · P50 ' + money(res.mc.p50) + ' · P95 ' + money(res.mc.p95) + ' · DD95 ' + (res.mc.ddP95 * 100).toFixed(1) + '% · ruin ' + (res.mc.ruin * 100).toFixed(1) + '%  |  Walk-forward ' + Math.round(wf.split * 100) + '/' + Math.round((1 - wf.split) * 100) + ': IS EV ' + money(wf.is.ev) + ' (' + wf.is.trades + ') → OOS EV ' + money(wf.oos.ev) + ' (' + wf.oos.trades + ') · ' + (wf.robust ? '✓ robust' : '✕ curve-fit risk'));
      const cv = $1('#x183pEq'), d = DPR(), W = cv.clientWidth || 600, H = cv.clientHeight || 160; cv.width = Math.round(W * d); cv.height = Math.round(H * d); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#0A0D12'; g.fillRect(0, 0, W, H);
      const E = res.equity, lo = Math.min(...E), hi = Math.max(...E), eh = H * 0.7, y = (v) => 6 + (eh - 12) * (1 - (v - lo) / Math.max(1e-9, hi - lo)), x = (i) => (i / Math.max(1, E.length - 1)) * W;
      g.strokeStyle = '#F5C84B'; g.lineWidth = 1.5; g.beginPath(); E.forEach((v, i) => (i ? g.lineTo(x(i), y(v)) : g.moveTo(x(i), y(v)))); g.stroke();
      const mdd = Math.max(1e-9, ...res.drawdown); g.fillStyle = 'rgba(239,68,68,0.35)'; g.beginPath(); g.moveTo(0, eh); res.drawdown.forEach((v, i) => g.lineTo(x(i), eh + (H - eh - 2) * (v / mdd))); g.lineTo(W, eh); g.closePath(); g.fill();
      const tl = $1('#x183pTl'); tl.textContent = ''; const hd = el('div', 'x183p-tr x183p-th'); for (const l of ['#', 'Side', 'Entry', 'Exit', 'Qty', 'PnL', 'R', 'Bars', 'Exit why']) hd.appendChild(el('span', null, l)); tl.appendChild(hd);
      res.trades.slice(-200).reverse().forEach((t, k) => { const r = el('div', 'x183p-tr'); for (const [v, cls] of [[String(res.trades.length - k), ''], [t.dir.toUpperCase(), t.dir === 'long' ? 'up' : 'dn'], [pxs(t.entry, c.sym), ''], [pxs(t.exit, c.sym), ''], [(+t.qty).toPrecision(4), ''], [money(t.pnl), t.pnl >= 0 ? 'up' : 'dn'], [t.r != null ? t.r.toFixed(2) : '–', ''], [String(t.bars), ''], [t.why, '']]) r.appendChild(el('span', cls || null, v)); tl.appendChild(r); });
    },
    deploy(m) {
      const r = U.lab.res; if (!r) return T('Run a backtest first', 'amb'); if (m === 'LIVE' && mode() !== 'LIVE') return T('Deploy to Bot (Live) needs LIVE TRADING armed (2-gate lock in the header)', 'amb');
      const card = V183P.deployCard(U.lab.name, U.lab.src, r, m); const L = load('deployed', []); L.unshift(card); save('deployed', L.slice(0, 20)); U.bot.deployed = card;
      api('/api/lane19/order', { id: 'deploy-' + Date.now().toString(36), sym: '*', side: 'deploy', type: 'DEPLOY_STRATEGY', mode: m, verdict: card.robust ? 'wf-robust' : 'wf-weak' }).catch(() => {}); Risk.audit('DEPLOY', { name: card.name, mode: m });
      T('Deployed "' + card.name + '" to the Autonomous Bot (' + m + ')' + (card.robust ? '' : ' · ⚠ walk-forward says curve-fit risk'), card.robust ? 'acc' : 'amb');
    },
    async evo() { const r = U.lab.res; if (!r) return T('Run a backtest first', 'amb'); const c = this.cfg(), book = V183P.classOf(c.sym) === 'stocks' ? 'stocks' : 'crypto'; try { const j = await api('/api/lane21/evolve', { book, hint: { winRate: r.metrics.winRate, pf: Number.isFinite(r.metrics.profitFactor) ? r.metrics.profitFactor : 9, maxDD: r.metrics.maxDD } }, 2500); T((book === 'stocks' ? 'Stocks' : 'Crypto') + ' EVO → v' + j.out.ver, 'acc'); } catch (e) { T('Send to EVO: ' + e.message, 'amb'); } },
  };

  /* ══ 5. 04 24/7 Optional Live Bot → Positions & Bots | Prop Challenges ══ */
  const Pos = U.posM = {
    rows() {
      const book = mode(), P = typeof V182UI !== 'undefined' ? V182UI.Pf : null; if (!P) return [];
      const raw = book === 'LIVE' ? P.live() : P.paper(); return raw.pos.map((p) => { const long = p.side !== 'short', upnl = (long ? p.mark - p.entry : p.entry - p.mark) * p.qty; return Object.assign({}, p, { cls: V183P.classOf(p.sym), upnl, upct: p.entry ? (upnl / (p.entry * p.qty)) * 100 : 0, riskToStop: p.stop ? Math.max(0, (long ? p.mark - p.stop : p.stop - p.mark) * p.qty) : null }); });
    },
    dayPnl() { try { const d0 = new Date(); d0.setHours(0, 0, 0, 0); let r = 0; for (const t of ACC.trades) if (t.ts >= d0.getTime() && t.pnl != null) r += t.pnl; return r + ACC.unrealized(typeof priceMap === 'function' ? priceMap() : {}); } catch (e) { return 0; } },
    equity() { try { if (mode() === 'LIVE' && typeof V182UI !== 'undefined' && V182UI.Pf.data) return V182UI.Pf.data.books.LIVE.nlv; return ACC.equity(typeof priceMap === 'function' ? priceMap() : {}); } catch (e) { return 0; } },
    act(k, sym) {
      const p = this.rows().find((x) => x.sym === sym); if (!p) return; U.acts++;
      if (p.mode === 'LIVE') { const type = k === 'c50' ? 'CLOSE_50' : k === 'c100' ? 'CLOSE_100' : 'STOP_BE', fw = Risk.check({ sym, side: 'close', mode: 'LIVE' }, { maxPos: null }); if (!fw.ok && !/kill/.test(fw.why.join())) return T('Lane 18: ' + fw.why.join(' · '), 'amb'); api('/api/lane19/order', { id: 'pos-' + Date.now().toString(36), sym, side: type, usd: Math.round(p.qty * p.mark), type, mode: 'LIVE', venue: p.venue, verdict: 'manual' }).catch(() => {}); Risk.audit(type, { sym }); return T(type.replace('_', ' ') + ' ' + name(sym) + ' sent to your LIVE bot (Lane 19 logged)', 'acc'); }
      if (typeof V182UI !== 'undefined') V182UI.Pf.act(k, p); Risk.audit(k === 'c50' ? 'CLOSE_50' : k === 'c100' ? 'CLOSE_100' : 'STOP_BE', { sym }); Console.paint(true);
    },
    flatten(why) { if (typeof V183UI !== 'undefined') { try { const P = V182UI.Pf, b = V182UI.pfBook; V182UI.pfBook = mode(); P.flatten(); V182UI.pfBook = b; } catch (e) { /* console */ } } Risk.audit('FLATTEN_ALL', { why: why || 'manual' }); Console.paint(true); Strip.paint(true); },
  };
  const Console = U.consoleM = {
    mount() {
      const s = $1('#tab-fleet'); if (!s || $1('#x183pFM')) return;
      const sw = subMode('x183pFM', '04 24/7 Optional Live Bot mode', [['pos', 'Positions & Bots'], ['prop', 'Prop Challenges']], U.fleet, (k) => this.setMode(k)); s.insertBefore(sw, s.firstChild);
      const C = el('div', 'x183p-con'); C.id = 'x183pCon';
      /* open positions & risk console */
      const ph = el('div', 'x183p-ch'); ph.append(el('h3', null, 'OPEN POSITIONS & RISK CONSOLE'), el('span', 'x183p-bk mono'), (() => { const b = btn('x183p-flat mono', '⚠ FLATTEN ALL (Shift+Esc)', 'Close every position in the active book'); b.dataset.x183pc2 = 'flat'; return b; })()); ph.children[1].id = 'x183pBk';
      const pt = el('div', 'x183p-pt mono'); pt.id = 'x183pPt'; pt.setAttribute('role', 'table');
      /* autonomous bot */
      const bot = el('div', 'x183p-bot mono'); bot.id = 'x183pBot'; bot.append(el('h3', null, 'Autonomous Bot & Copy-Bot'));
      const tg = (k, l, t) => { const b = btn('x183p-tg', l, t); b.dataset.x183pb2 = k; return b; };
      const n = (k, l, v, a) => { const w = el('label', null, l); const i = el('input', 'in mono'); i.type = 'number'; i.value = String(v); i.dataset.x183pn = k; for (const [x, y] of Object.entries(a || {})) i.setAttribute(x, y); w.appendChild(i); return w; };
      const r1 = el('div', 'x183p-row'); r1.append(tg('autoScan', 'Auto-Scan 24/7', 'Alpha Recs refresh around the clock'), tg('autoExec', 'Auto-Execute Alpha Recs ≥ Score', 'Fire firewalled orders for recs above the score'), n('minScore', 'Score ≥', U.bot.minScore, { min: 0, max: 100, step: 5 }), tg('bridge', 'Grok Co-Pilot Bridge', 'grok_exterm_bridge.py heartbeat (Gate 1)'), tg('kill', 'EMERGENCY KILL SWITCH', 'Block every new order and stop the bots'));
      const r2 = el('div', 'x183p-row'); r2.appendChild(el('span', 'x183p-lbl', 'Strategies')); for (const [k, l] of V183P.STRATS) { const b = btn('x183p-tg', l, 'Strategy toggle: ' + l); b.dataset.x183pst = k; r2.appendChild(b); } r2.append(n('maxPos', 'Max concurrent', U.bot.maxPos, { min: 1, max: 50 }), n('dailyCap', 'Daily loss cap $', U.bot.dailyCap, { min: 0, step: 50 }), n('riskUsd', 'Risk / trade $', U.bot.riskUsd, { min: 1, step: 10 }));
      const r3 = el('div', 'x183p-row'); r3.append(el('span', 'x183p-lbl', 'Copy-Bot (Lanes 5 & 6)'), tg('copy', 'Copy-Bot', 'Mirror top 30d PnL wallets and SEC Form 4 insiders'), tg('cW', 'Solana / EVM wallets', 'Top 30d PnL wallets (Lane 5)'), tg('cI', 'SEC Form 4 insiders', 'Insider cluster buys (Lane 6)'), n('alloc', 'Allocation %', U.copy.alloc, { min: 0.5, max: 50, step: 0.5 }), n('maxUsd', 'Max $ / copy', U.copy.maxUsd, { min: 10, step: 50 }), el('span', 'x183p-note', 'Rug Shield v2 + Lane 18 firewall on every copy'));
      const bl = el('div', 'x183p-blk'); bl.id = 'x183pBlk';
      bot.append(r1, r2, r3, bl);
      /* closed trades + EVO */
      const ct = el('div', 'x183p-ct mono'); ct.id = 'x183pCt'; const cth = el('div', 'x183p-ch'); const sha = el('span', 'x183p-sha'); sha.id = 'x183pSha'; cth.append(el('h3', null, 'Closed Trades'), sha); for (const [k, l] of [['csv', 'CSV'], ['json', 'JSON'], ['journal', 'Full Journal']]) { const b = btn('btn xs ghost', l, l); b.dataset.x183pc2 = k; cth.appendChild(b); } const ctb = el('div'); ctb.id = 'x183pCtB'; ct.append(cth, ctb);
      const evo = el('div', 'x183p-evo'); evo.id = 'x183pEvo';
      const pos = el('div', 'x183p-posv'); pos.id = 'x183pPosV'; pos.append(ph, pt, bot, ct, evo);
      /* prop challenges */
      const pr = el('div', 'x183p-prop mono'); pr.id = 'x183pProp'; pr.hidden = true; pr.appendChild(el('h3', null, 'Prop Firm & Trading Challenges'));
      const pc = el('div', 'x183p-row'); const sz = el('select', 'in mono'); sz.id = 'x183pPSz'; for (const v of V183P.PROP_SIZES) { const o = el('option', null, '$' + (v / 1000) + 'K'); o.value = String(v); sz.appendChild(o); } sz.value = '50000'; const ph2 = el('select', 'in mono'); ph2.id = 'x183pPPh'; for (const [k, v] of Object.entries(V183P.PROP_PHASES)) { const o = el('option', null, v.l); o.value = k; ph2.appendChild(o); } { const o = el('option', null, 'Custom rules'); o.value = 'custom'; ph2.appendChild(o); }
      const cu = el('span', 'x183p-cu'); cu.id = 'x183pPCu'; for (const [k, l, v] of [['target', 'Target %', 8], ['daily', 'Daily loss %', 5], ['maxDD', 'Max DD %', 10], ['minDays', 'Min days', 4]]) { const w = el('label', null, l); const i = el('input', 'in mono'); i.type = 'number'; i.value = String(v); i.dataset.x183ppc = k; w.appendChild(i); cu.appendChild(w); } const trl = el('label', null, 'Trailing DD '); const tri = el('input'); tri.type = 'checkbox'; tri.dataset.x183ppc = 'trailing'; trl.appendChild(tri); cu.appendChild(trl);
      const stb = btn('x183p-run mono', 'Start Challenge', 'Start (or restart) the challenge on the active book'); stb.dataset.x183pc2 = 'pstart'; const sto = btn('btn xs ghost', 'End', 'Stop tracking the challenge'); sto.dataset.x183pc2 = 'pend';
      pc.append(el('span', 'x183p-lbl', 'Account'), sz, ph2, cu, stb, sto); const pm = el('div', 'x183p-pm'); pm.id = 'x183pPM2'; pr.append(pc, pm);
      C.append(pos, pr); sw.after(C);
      C.addEventListener('click', (e) => {
        const a = e.target.closest('[data-x183pa2]'); if (a) { Pos.act(a.dataset.x183pa2, a.closest('[data-sym]').dataset.sym); return; }
        const b = e.target.closest('[data-x183pb2]'); if (b) { this.toggle(b.dataset.x183pb2); return; }
        const st = e.target.closest('[data-x183pst]'); if (st) { U.bot.strats[st.dataset.x183pst] = !U.bot.strats[st.dataset.x183pst]; save('bot', U.bot); this.paint(true); return; }
        const c = e.target.closest('[data-x183pc2]'); if (!c) return; const k = c.dataset.x183pc2;
        if (k === 'flat') Pos.flatten('console'); else if (k === 'pstart') Prop.start(); else if (k === 'pend') Prop.end(); else if (k === 'journal') { if (typeof showTab === 'function') showTab('journal'); } else if (k === 'csv' || k === 'json') this.export(k);
      });
      C.addEventListener('change', (e) => { const i = e.target.closest('[data-x183pn]'); if (i) { const k = i.dataset.x183pn, v = Math.max(0, +i.value || 0); if (k in U.copy) U.copy[k] = v; else U.bot[k] = v; save('bot', U.bot); save('copy', U.copy); } if (e.target.id === 'x183pPPh') $1('#x183pPCu').hidden = e.target.value !== 'custom'; });
      $1('#x183pPCu').hidden = true; this.setMode(load('fm', 'pos'), true);
    },
    setMode(k) { U.fleet = k === 'prop' ? 'prop' : 'pos'; save('fm', U.fleet); const a = $1('#x183pPosV'), b = $1('#x183pProp'); if (!a || !b) return; a.hidden = U.fleet !== 'pos'; b.hidden = U.fleet !== 'prop'; for (const x of $$1('#x183pFM [data-x183pm]')) { const on = x.dataset.x183pm === U.fleet; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); } this.paint(true); Prop.paint(); },
    open(k) { go('livebot'); setTimeout(() => this.setMode(k || 'pos'), 0); },
    toggle(k) {
      if (k === 'autoScan') { U.bot.autoScan = !U.bot.autoScan; if (typeof V183UI !== 'undefined') { V183UI.autoScan = U.bot.autoScan; V183UI.Dock.paint(); } }
      else if (k === 'autoExec') { if (!U.bot.autoExec && mode() === 'LIVE' && !confirmLive()) return; U.bot.autoExec = !U.bot.autoExec; }
      else if (k === 'kill') { U.bot.kill = !U.bot.kill; if (U.bot.kill) { U.bot.autoExec = false; U.copy.on = false; } Risk.audit(U.bot.kill ? 'KILL_ON' : 'KILL_OFF', {}); T(U.bot.kill ? 'EMERGENCY KILL SWITCH on: every new order is blocked' : 'Kill switch off', U.bot.kill ? 'amb' : 'acc'); }
      else if (k === 'bridge') { if (typeof V183UI !== 'undefined') V183UI.act.run('bridge'); }
      else if (k === 'copy') U.copy.on = !U.copy.on; else if (k === 'cW') U.copy.sources.wallets = !U.copy.sources.wallets; else if (k === 'cI') U.copy.sources.insiders = !U.copy.sources.insiders;
      save('bot', U.bot); save('copy', U.copy); this.paint(true);
    },
    export(k) { const rows = this.closed(), nm = 'exterm-' + mode().toLowerCase() + '-closed-trades', v = V183P.chainVerify(U.chain); const body = k === 'json' ? JSON.stringify({ version: '18.3', book: mode(), rows, audit: { ok: v.ok, head: v.head, n: v.n } }, null, 2) : V183P.toCSV(rows, ['time', 'asset', 'side', 'pnl', 'impact']) + '\r\n# sha256-chain,' + (v.head || ''); setTimeout(() => { try { if (typeof download === 'function') download(nm + '.' + k, body, k === 'json' ? 'application/json' : 'text/csv'); } catch (e) { /* download */ } }, 0); T('Exported ' + rows.length + ' closed trades (' + k.toUpperCase() + ')', 'acc'); },
    closed() { const book = mode(), tr = book === 'PAPER' ? (() => { try { return ACC.trades.filter((t) => t.pnl != null).slice(-40).reverse(); } catch (e) { return []; } })() : ((typeof V163C !== 'undefined' && V163C.fills) || []).slice(0, 40).map((f) => ({ ts: f.ts, sym: f.sym, side: f.side, qty: f.qty, price: f.price, pnl: f.pnl || 0, slipBps: f.slipBps })); return tr.map((t) => V183.ledgerRow(t, (p, s) => pxs(p, s), name(t.sym))); },
    paint(force) {
      const pt = $1('#x183pPt'); if (!pt || (!force && tab() !== 'fleet')) return; const rows = Pos.rows(), tot = V183P.totals(rows), m = mode();
      set($1('#x183pBk'), V183.labels(m).account + ' · ' + rows.length + ' open · uPnL ' + money(tot.upnl) + ' · $ risk ' + money(tot.risk));
      const key = m + JSON.stringify(rows.map((r) => [r.sym, r.qty.toPrecision(5), r.mark.toPrecision(6), r.stop])); if (pt._k !== key) { pt._k = key; pt.textContent = '';
        const hd = el('div', 'x183p-tr x183p-th'); hd.setAttribute('role', 'row'); for (const l of V183P.POS_COLS) { const c = el('span', null, l); c.setAttribute('role', 'columnheader'); hd.appendChild(c); } pt.appendChild(hd);
        for (const r of rows) { const row = el('div', 'x183p-tr'); row.setAttribute('role', 'row'); row.dataset.sym = r.sym; const a = el('span', 'x183p-ra'); for (const [k, l] of [['c50', 'Close 50%'], ['c100', 'Close 100%'], ['be', 'Stop → BE']]) { const b = btn('btn xs ghost', l, l + ' ' + r.sym); b.dataset.x183pa2 = k; a.appendChild(b); } const cells = [el('b', null, name(r.sym)), el('span', null, r.cls === 'onchain' ? 'On-Chain DEX' : r.cls === 'crypto' ? 'Crypto' : 'Stocks'), el('span', r.side === 'short' ? 'dn' : 'up', r.side === 'short' ? 'SHORT' : 'LONG'), el('span', null, (+r.qty).toPrecision(5)), el('span', null, pxs(r.entry, r.sym)), el('span', null, pxs(r.mark, r.sym)), el('span', r.upnl < 0 ? 'dn' : 'up', money(r.upnl) + ' (' + (r.upct >= 0 ? '+' : '') + r.upct.toFixed(2) + '%)'), el('span', null, r.riskToStop != null ? money(r.riskToStop) : 'no stop'), el('span', null, (r.tp1 ? pxs(r.tp1, r.sym) : '–') + ' / ' + (r.stop ? pxs(r.stop, r.sym) : '–')), a]; for (const c of cells) { c.setAttribute('role', 'cell'); row.appendChild(c); } pt.appendChild(row); }
        if (!rows.length) pt.appendChild(el('div', 'x183p-empty', 'No open ' + m + ' positions.')); }
      for (const b of $$1('[data-x183pb2]')) { const k = b.dataset.x183pb2, on = k === 'copy' ? U.copy.on : k === 'cW' ? U.copy.sources.wallets : k === 'cI' ? U.copy.sources.insiders : k === 'bridge' ? !!(typeof V183UI !== 'undefined' && V183UI.gates && V183UI.gates.bridge && V183UI.gates.bridge.alive) : !!U.bot[k]; b.classList.toggle('on', on); b.classList.toggle('kill', k === 'kill' && on); b.setAttribute('aria-pressed', String(on)); }
      for (const b of $$1('[data-x183pst]')) { const on = !!U.bot.strats[b.dataset.x183pst]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
      const bl = $1('#x183pBlk'); if (bl) set(bl, U.blocked.length ? 'Lane 18 blocks: ' + U.blocked.slice(0, 3).map((x) => name(x.sym) + ' (' + x.why[0] + ')').join(' · ') : 'Lane 18 firewall: no blocks this session');
      const ctb = $1('#x183pCtB'); if (ctb) { const rows2 = this.closed(), k2 = m + rows2.length + (rows2[0] ? rows2[0].time : ''); if (ctb._k !== k2) { ctb._k = k2; ctb.textContent = ''; const hd = el('div', 'x183p-tr x183p-th x183p-c5'); for (const l of V183.LEDGER_COLS) hd.appendChild(el('span', null, l)); ctb.appendChild(hd); for (const r of rows2.slice(0, 12)) { const row = el('div', 'x183p-tr x183p-c5'); row.append(el('span', null, r.time), el('span', null, r.asset), el('span', null, r.side), el('span', r.pnl < 0 ? 'dn' : 'up', money(r.pnl)), el('span', null, r.impact)); ctb.appendChild(row); } if (!rows2.length) ctb.appendChild(el('div', 'x183p-empty', 'no closed ' + m + ' trades yet')); } }
      const v = V183P.chainVerify(U.chain), L = typeof V182UI !== 'undefined' ? V182UI.ledger : null; set($1('#x183pSha'), (v.ok && (!L || L.ok) ? '✓ SHA-256 Verified' : '✕ SHA-256 chain broken') + ' · ' + v.n + ' audit entries');
      const ev = $1('#x183pEvo'), E = typeof V182UI !== 'undefined' ? V182UI.evo : null; if (ev) { const k3 = JSON.stringify(E); if (ev._k !== k3) { ev._k = k3; ev.textContent = ''; for (const b of ['stocks', 'crypto']) { const m2 = V183.evoCard(b, Object.assign({ inBounds: true }, E ? E[b] : {})), c = el('div', 'x183-ec'); const hd = el('div', 'x183-eh'); const dot = el('i', 'x183-fw ' + (m2.firewall ? 'ok' : 'bad')); hd.append(el('b', null, b === 'stocks' ? 'Stocks EVO' : 'Crypto EVO'), el('span', null, m2.gen), dot); const bar = el('div', 'x183-bar'); const fl = el('u'); fl.style.width = Math.round(m2.progress * 100) + '%'; bar.appendChild(fl); const g = el('dl'); for (const [n2, v2] of [['Risk', (m2.risk != null ? m2.risk : '–') + '%'], ['Stop', (m2.stop != null ? m2.stop : '–') + '× ATR'], ['TP2', (m2.tp2 != null ? m2.tp2 : '–') + 'R'], ['Min Score', String(m2.minScore != null ? m2.minScore : '–')]]) g.append(el('dt', null, n2), el('dd', null, v2)); const rb = btn('btn xs ghost', '↶ Rollback', 'Roll ' + b + ' EVO back one generation'); rb.dataset.x182evo = b; rb.disabled = !m2.canRollback; c.append(hd, bar, g, rb); ev.appendChild(c); } } }
    },
  };
  const confirmLive = () => { const g = typeof V183UI !== 'undefined' ? V183UI.gates : null; if (!g || !g.bridge || !g.bridge.alive) { T('Auto-Execute in LIVE needs the Grok bridge / signer heartbeat (Gate 1)', 'amb'); return false; } return true; };
  /* the autonomous loop: Auto-Execute Alpha Recs ≥ score + copy-bot leaders, every order through Rug Shield v2 + Lane 18 */
  const Bot = U.botM = {
    seen: new Set(), copySeen: new Set(),
    tick() {
      if (U.bot.kill) return; const D = typeof V180UI !== 'undefined' ? V180UI.data : null, recs = ((D && D.rows) || []).filter((r) => !this.seen.has(r.sym + ':' + (r.ts || D.ts || '')));
      if (U.bot.autoExec && recs.length) { const pick = V183P.autoPick(recs, U.bot, { open: Pos.rows().map((r) => r.sym), dayPnl: Pos.dayPnl() }); for (const o of pick.orders) { this.seen.add(o.sym + ':' + ((recs.find((r) => r.sym === o.sym) || {}).ts || (D && D.ts) || '')); this.exec(o); } }
      if (U.copy.on) this.copy();
    },
    exec(o) {
      const m = mode(), mk = pxOf(o.sym); if (!(mk > 0)) return; const usd = Math.min(5000, Math.max(10, o.riskUsd / 0.015)), fw = Risk.check({ sym: o.sym, side: o.side, mode: m, usd, riskUsd: o.riskUsd, slipPct: 0.1 }, { auto: true, feedAt: Date.now() });
      if (!fw.ok) return; if (m === 'LIVE') { api('/api/lane19/order', { id: 'auto-' + Date.now().toString(36), sym: o.sym, side: o.side, usd: Math.round(usd), type: 'AUTO', mode: 'LIVE', verdict: 'fw-ok', strat: o.strat }).catch(() => {}); }
      else if (o.side === 'buy') { try { ACC.buy(o.sym, mk, usd, Date.now(), { slPct: 0.015, tpPct: 0.03, reason: 'Autonomous ' + o.strat + ' (score ' + o.score + ')', src: 'auto' }); } catch (e) { return; } }
      Risk.audit('AUTO', { sym: o.sym, side: o.side, strat: o.strat }); T('Autonomous ' + m + ' ' + o.side.toUpperCase() + ' ' + name(o.sym) + ' (' + o.strat + ', score ' + o.score + ')', 'acc');
    },
    async copy() {
      if (this.copyAt && Date.now() - this.copyAt < 15000) return; this.copyAt = Date.now(); let leads = [];
      try { if (U.copy.sources.wallets) { const j = await api('/api/lane5/whales', null, 1500); leads = leads.concat(((j && j.rows) || []).slice(0, 5).map((x) => ({ sym: x.sym || (x.coin ? x.coin + '-USD' : ''), side: x.side || 'buy', src: 'wallet', id: x.tx || x.addr + ':' + x.t }))); } } catch (e) { /* lane 5 */ }
      try { if (U.copy.sources.insiders) { const j = await api('/api/lane6/clusters', null, 1500); leads = leads.concat(((j && j.rows) || []).slice(0, 5).map((x) => ({ sym: x.ticker, side: 'buy', src: 'insider', id: 'f4:' + x.ticker + ':' + (x.t || x.date || '') }))); } } catch (e) { /* lane 6 */ }
      for (const l of leads) { if (!l.sym || this.copySeen.has(l.id)) continue; this.copySeen.add(l.id); const r = V183P.copyOrder(l, U.copy, Object.assign(Risk.ctx({ auto: true }), { equity: Pos.equity(), mode: mode(), feedAt: Date.now() })); if (!r.ok) { U.blocked.unshift({ t: Date.now(), sym: l.sym, why: r.why }); continue; } const mk = pxOf(l.sym); if (mode() === 'LIVE') api('/api/lane19/order', { id: 'copy-' + Date.now().toString(36), sym: l.sym, side: r.order.side, usd: Math.round(r.order.usd), type: 'COPY', mode: 'LIVE', verdict: 'fw-ok' }).catch(() => {}); else if (mk > 0 && r.order.side === 'buy') { try { ACC.buy(l.sym, mk, r.order.usd, Date.now(), { slPct: 0.02, reason: 'Copy-Bot ' + l.src, src: 'copy' }); } catch (e) { /* paper */ } } Risk.audit('COPY', { sym: l.sym, src: l.src }); }
    },
  };
  /* prop challenges: meters + Lane 18 auto-flatten / lock before the breach, risk caps shared with manual + bot orders */
  const Prop = U.propM = {
    start() {
      const sz = +($1('#x183pPSz') || {}).value || 50000, ph = ($1('#x183pPPh') || {}).value || 'phase1', cu = {};
      if (ph === 'custom') for (const i of $$1('[data-x183ppc]')) cu[i.dataset.x183ppc] = i.type === 'checkbox' ? i.checked : i.dataset.x183ppc === 'minDays' ? +i.value : (+i.value || 0) / 100;
      const r = V183P.propRules(sz, ph, ph === 'custom' ? cu : null), s = V183P.propNew(r, Date.now()); U.prop = { on: true, s, book: mode(), eq0: Pos.equity(), seenTr: (() => { try { return ACC.trades.length; } catch (e) { return 0; } })() }; save('prop', U.prop); Risk.audit('PROP_START', { size: sz, phase: ph }); T('Challenge started: $' + sz / 1000 + 'K ' + (V183P.PROP_PHASES[ph] ? V183P.PROP_PHASES[ph].l : 'custom') + ' on the ' + mode() + ' book', 'acc'); this.paint();
    },
    end() { U.prop = null; save('prop', null); this.paint(); },
    tick() {
      const P = U.prop; if (!P || !P.on) return; const s = P.s, eq = Pos.equity(); if (!(eq > 0)) return;
      const mapped = s.start + (eq - P.eq0); let pnl = null; try { const tr = ACC.trades; for (let i = P.seenTr; i < tr.length; i++) if (tr[i].pnl != null) pnl = (pnl || 0) + tr[i].pnl; P.seenTr = tr.length; } catch (e) { /* account */ }
      V183P.propMark(s, mapped, Date.now(), pnl); const g = V183P.propGuard(s);
      if (g.action === 'flatten') { Pos.flatten('prop guard'); U.bot.autoExec = false; U.copy.on = false; T('Lane 18: ' + g.why + ' · challenge locked for the day', 'amb'); }
      save('prop', U.prop); if (U.fleet === 'prop' && tab() === 'fleet') this.paint();
    },
    paint() {
      const pm = $1('#x183pPM2'); if (!pm) return; pm.textContent = ''; const P = U.prop; if (!P) { pm.appendChild(el('div', 'x183p-empty', 'No active challenge. Pick an account size and phase, then Start Challenge. The rules then cap every manual, autonomous and copy order.')); return; }
      const e = V183P.propEval(P.s), M = e.meters, st = el('div', 'x183p-pst ' + e.status, e.status.toUpperCase() + (e.why ? ' · ' + e.why : '') + ' · equity ' + money(P.s.equity) + ' · per-order risk cap ' + (Number.isFinite(V183P.propCap(P.s)) ? money(V183P.propCap(P.s)) : '∞')); pm.appendChild(st);
      for (const [l, pct, txt, bad] of [['Profit Target', M.profit.pct, money(M.profit.v) + ' / ' + money(M.profit.target), false], ['Max Daily Loss', M.daily.pct, money(M.daily.v) + ' / ' + money(M.daily.limit) + ' (auto-flatten at 90%)', true], [(M.dd.trailing ? 'Trailing' : 'Static') + ' Max Drawdown', M.dd.pct, money(M.dd.v) + ' / ' + money(M.dd.limit) + ' · floor ' + money(M.dd.floor), true], ['Consistency (≤ ' + Math.round(M.consistency.limit * 100) + '%)', Math.min(1, M.consistency.v / Math.max(1e-9, M.consistency.limit)), Math.round(M.consistency.v * 100) + '% of profit from the best day', true], ['Min Trading Days', M.days.min ? Math.min(1, M.days.v / M.days.min) : 1, M.days.v + ' / ' + M.days.min, false]]) {
        const r = el('div', 'x183p-meter'); const b = el('div', 'x183-bar'); const f = el('u'); f.style.width = Math.round(pct * 100) + '%'; if (bad && pct >= 0.75) f.classList.add('dn'); b.appendChild(f); r.append(el('b', null, l), b, el('span', null, txt)); pm.appendChild(r);
      }
    },
  };
  /* every manual paper order respects the kill switch + the challenge cap (Lane 18 pre-trade firewall) */
  const Guard = { wrap() { try { if (typeof ACC === 'undefined' || !ACC || ACC._x183p) return; const b0 = ACC.buy.bind(ACC); ACC.buy = function (sym, price, usd, ts, meta) { meta = meta || {}; if (meta.src !== 'backtest') { const sl = meta.slPx ? Math.abs(price - meta.slPx) / price : meta.slPct || 0.02, fw = Risk.check({ sym, side: 'buy', mode: 'PAPER', usd, riskUsd: usd * sl, slipPct: 0 }, { auto: meta.src === 'auto' }); if (!fw.ok) { T('Lane 18 blocked ' + name(sym) + ': ' + fw.why.join(' · '), 'amb'); return null; } } return b0(sym, price, usd, ts, meta); }; ACC._x183p = true; } catch (e) { /* account */ } } };

  /* ══ 6. 05 Co-Pilot: Positions strip + sticky BUY | SELL / SWAP header ══ */
  const Strip = U.stripM = {
    mount() {
      const ps = $1('#posStrip'); if (!ps || $1('#x183pStrip')) return;
      const s = el('div', 'x183p-strip mono'); s.id = 'x183pStrip'; s.setAttribute('aria-label', 'Positions'); const h = el('div', 'x183p-sh'); h.append(el('b', null, 'Positions'), el('span', null, ''), (() => { const a = btn('x183p-link', 'Open Full Positions Section →', 'Open 04 Positions & Risk Console'); a.dataset.x183ps3 = 'full'; return a; })()); h.children[1].id = 'x183pStripN'; const b = el('div'); b.id = 'x183pStripB'; s.append(h, b); ps.after(s);
      s.addEventListener('click', (e) => { const a = e.target.closest('[data-x183ps3]'); if (!a) return; if (a.dataset.x183ps3 === 'full') Console.open('pos'); else Pos.act(a.dataset.x183ps3, a.closest('[data-sym]').dataset.sym); this.paint(true); });
    },
    paint(force) {
      const B = $1('#x183pStripB'); if (!B) return; const rows = Pos.rows(); set($1('#x183pStripN'), mode() + ' · ' + rows.length + ' open · ' + money(V183P.totals(rows).upnl));
      const key = mode() + rows.map((r) => r.sym + r.qty.toPrecision(5) + r.mark.toPrecision(6)).join(); if (B._k === key) return; B._k = key; B.textContent = '';
      for (const r of rows.slice(0, 4)) { const row = el('div', 'x183p-sr'); row.dataset.sym = r.sym; row.append(el('b', null, name(r.sym)), el('span', r.side === 'short' ? 'dn' : 'up', r.side === 'short' ? 'S' : 'L'), el('span', r.upnl < 0 ? 'dn' : 'up', money(r.upnl))); for (const [k, l] of [['c50', 'Close 50%'], ['c100', 'Close 100%'], ['be', 'Stop → BE']]) { const x = btn('btn xs ghost', l, l + ' ' + r.sym); x.dataset.x183ps3 = k; row.appendChild(x); } B.appendChild(row); }
      if (!rows.length) B.appendChild(el('span', 'x183p-note', 'No open ' + mode() + ' positions'));
    },
  };
  const Ticket = U.ticketM = {
    paint() {
      const t = $1('#ticket > .tabs'); if (!t) return; t.classList.add('x183p-sticky'); const s = (typeof ST !== 'undefined' && ST.sel) || '', [a, b] = V183P.ticketSides(s);
      const bb = t.querySelector('[data-side="buy"]'), sb = t.querySelector('[data-side="sell"]'); set(bb, a); set(sb, b); t.dataset.x183pc = V183P.classOf(s); U.ticket = [a, b];
    },
  };

  /* ══ 7. Ctrl+K: Bubbles / Pulse / Surges · On-Chain DEX · Backtest / Pine Script Lab · Prop Challenges · Positions ══ */
  const Pal = { wrap() {
    const P = typeof V180UI !== 'undefined' ? V180UI.palette : null; if (!P || P._x183p) return; P._x183p = true; const c0 = P.cmds;
    P.cmds = function () { const out = c0.apply(this, arguments).filter((c) => !/Options|Futures|Academy|Simple|Pro workspace/i.test(c.l));
      out.push({ l: 'Market Bubbles & Surge Pulse', k: 'bubbles pulse surges surge radar heat buy pressure', f: () => Pulse.open('bubbles') }, { l: 'Pulse: Surges table', k: 'surges velocity surge ratio table', f: () => Pulse.open('table') }, { l: 'On-Chain DEX', k: 'on-chain dex onchain pill filter alpha', f: () => { if (typeof V180UI !== 'undefined') V180UI.filter = 'onchain'; go('alpha'); Alpha.repaint(); } }, { l: 'Backtest & Pine Script v5 Lab', k: 'backtest pine script lab strategy monte carlo walk forward', f: () => Lab.open() }, { l: 'Prop Challenges', k: 'prop firm challenge funded phase drawdown', f: () => Console.open('prop') }, { l: 'Open Positions & Risk Console', k: 'positions risk console close stop be', f: () => Console.open('pos') });
      return out; };
  } };

  /* ══ 8. tick + start ══ */
  const tick = () => { try { document.body.classList.toggle('x183p-co', tab() === 'markets'); for (const b of $$1('#x177Rail [data-x177t]')) if (!b.title) { b.title = (b.textContent || '').replace(/^\d{2}/, '').trim(); } TFS.bind(); Pulse.mount(); Alpha.mount(); Lab.mount(); Console.mount(); Strip.mount(); Pal.wrap(); Guard.wrap(); Ticket.paint(); Rename.run(); if (tab() === 'fleet') { Console.paint(); if (U.fleet === 'prop') Prop.paint(); } Strip.paint(); if (tab() === 'alpha') Alpha.paintBrief(); if (tab() === 'botradar' && U.pulse.mode === 'pulse' && Date.now() - U.uniAt > 15000) Pulse.fetch(); Prop.tick(); Bot.tick(); } catch (e) { console.warn('v183p', e); } };
  /* v18.3.1 last line of the candle loader (outermost, after V181 → V179 → providers): fewer than 60 bars, or a failed load, falls
     back to the launcher's /api/v1/candles, which backfills 120+ never-flat bars anchored to the live price → never "No candles" */
  const CTF = { 1: '1s', 5: '5s', 15: '15s', 60: '1m', 300: '5m', 900: '15m', 3600: '1h', 14400: '4h', 86400: '1d', 604800: '1w', 2592000: '1M' };
  const wrapCandles = U.wrapCandles = () => {
    if (typeof TFX === 'undefined' || !TFX.candles || TFX._x183) return; TFX._x183 = true; const inner = TFX.candles.bind(TFX);
    TFX.candles = async function (sym, sec, n) {
      n = n || 300; let c = null, err = null; try { c = await inner(sym, sec, n); } catch (e) { err = e; }
      if (c && c.length >= 60) return c; const tf = CTF[sec];
      if (tf) { try { const j = await api('/api/v1/candles?sym=' + encodeURIComponent(sym) + '&tf=' + tf + '&n=' + Math.max(120, Math.min(1500, n)), null, 2500), rows = ((j.out || {}).rows || []).map((r) => ({ t: +r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] || 0 })); const real = c && c.length ? c : [], t0 = real.length ? real[0].t : Infinity, pre = rows.filter((r) => r.t < t0), ref = real.length ? real[0].o : pxOf(sym), k = ref > 0 && pre.length && pre[pre.length - 1].c > 0 ? ref / pre[pre.length - 1].c : 1;
        if (pre.length + real.length > real.length) { const out = pre.map((r) => (k === 1 ? r : { t: r.t, o: r.o * k, h: r.h * k, l: r.l * k, c: r.c * k, v: r.v })).concat(real).slice(-n); out.src = 'launcher ' + ((j.out || {}).src || ''); return out; } } catch (e2) { /* launcher absent (static build) */ } }
      if (err) throw err; return c;
    };
  };
  U.start = () => {
    if (U.mounted) return; U.mounted = true; document.body.classList.add('x183p'); try { wrapCandles(); } catch (e) { /* loader absent */ }
    U.pulse.view = load('pv', 'bubbles'); U.pulse.safe = load('safe', true); U.watch = load('watch', []); U.scr = Object.assign(U.scr, load('scr', {})); U.brief = load('brief', true); U.bot = Object.assign(U.bot, load('bot', {}), { kill: false, autoExec: false }); U.copy = Object.assign(U.copy, load('copy', {}), { on: false }); U.prop = load('prop', null);
    tick();
    window.addEventListener('keydown', (e) => { Keys.key(e); }, true); // Shift+Esc FLATTEN ALL stays with the v18.2 handler
    setInterval(tick, 1000); setInterval(() => { if (tab() === 'botradar' && U.pulse.mode === 'pulse' && (U.pulse.view === 'bubbles' || U.pulse.view === 'radar') && U.pulse.frame && U.pulse.frame.rows.some((r) => r.halo.on)) Pulse.draw(); }, 120);
  };
  U.Pulse = Pulse; U.Alpha = Alpha; U.Lab = Lab; U.Console = Console; U.Prop = Prop; U.Pos = Pos; U.Strip = Strip; U.Ticket = Ticket; U.Keys = Keys; U.Bracket = Bracket; U.Watch = Watch; U.Bot = Bot; U.Risk = Risk; U.TFS = TFS;
  return U;
})();
if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof boot === 'function') { const _b183p = boot; boot = async function () { await _b183p.apply(this, arguments); try { V183PUI.start(); } catch (e) { console.warn('v183p init', e); } }; }
