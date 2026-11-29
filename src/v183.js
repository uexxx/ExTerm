/* Copyright (c) 2026 ExTerm Labs. All Rights Reserved. Free for personal, non-commercial use. Copying, modifying, reverse-engineering, cloning, or redistributing source or derivative works without express written permission from ExTerm Labs is strictly prohibited. */
/* ExTerm v18.3 UI (maths in V183, v183core.js). Listeners only, text through textContent, strict CSP, two-signal palette
   (Bullion Gold #F5C84B · Crimson #EF4444 on Obsidian #050608 / #0A0D12).
   · header     ONE 48px blur(12px) bar: ExTerm + the 5 rail tabs | active symbol + Ctrl+K | Net Liq · Refresh [R] · 26-lane pulse dot ·
                PAPER TRADING | LIVE TRADING · FLATTEN ALL [Shift+Esc]. The legacy header row and the Reach row are parked (hidden, still
                in the DOM so older modules keep their element ids); the floating bottom 5-tab pill is moved into the bar
   · reactor    03 Terminal Brain: a ~62vh mouse-tiltable 3D geodesic regime core (spin from VPIN / volatility), two tilted gyroscopic
                rings (Stocks/0DTE · On-Chain/Crypto), 5 neural clusters with Transfer Entropy arcs, hover isolation, canvas HUD, gold
                Grok beams, crimson veto shockwaves, gold harmonic overdrive when LIVE is armed, 15 fps ambient after 90 s idle;
                one slim bot dock right under it (Auto-Scan · Evolve Now · Grok Bridge · Strategy toggles · 1h 4h 1d 7d)
   · tf         every timeframe selector bumps a per-surface seq, paints on frame 0 ("updated HH:MM:SS") and asks
                /api/v1/scanner/pulse?tf=…; answers for an older seq are dropped
   · bubbles    wheel zoom locked (preventDefault) and clamped to [0.65×, 2.0×] in the live engine; Reset View (0)
   · alpha      aligned tabular-nums grid with a click-to-expand plain-English "Why" drawer; Enter = Open Chart, E = Queue ATR Bracket
   · ledger     Portfolio: 5-column closed-trades table with copy pills, ✓ SHA-256 · CSV · JSON · Full Journal in the header,
                Stocks EVO / Crypto-DEX EVO as a 2-column hairline grid
   · gates      LIVE TRADING needs Gate 1 (Grok bridge heartbeat or a connected live signer) and Gate 2 (AES-256 vault + Lane 18
                firewall + accepted non-advisory disclaimer + PIN); TERMS_OF_USE.md lives in Ctrl+K and the LIVE modal
   · nav        v18.3.2: 30-deep back / forward history of full view snapshots (Alt+← / Alt+→ / mouse Back & Forward), restored on
                frame 0; drill-downs (bubble → chart, Open Chart, Open Full Positions) light a Bullion Gold "← origin" pill in the header
   · peek       v18.3.2: Space / middle-click on a bubble, tile, row or Alpha rec opens a right-hand slide-over chart + BUY / SELL / SWAP /
                1.5× ATR bracket drawer (Lane 18 firewall first, PAPER | LIVE honoured); Esc or Space closes it, the tab never changes */
const V183UI = (() => {
  const U = { mounted: false, ver: '18.3', gate: V183.gate(), tf: { discovery: '1h', tape: '60s', wallets: '24h', radar: '1h' }, tfLog: [], pulse: {}, gates: null, gatesAt: 0, idleAt: Date.now(), reactor: { frames: 0, drawn: 0, fps: 0, cost: [], hover: null, beams: [], shocks: [] }, strat: { scalp: true, sniper: true, alpha: true }, autoScan: true, zoomResets: 0, keys: { chart: 0, bracket: 0 }, swGone: 0, acts: 0 };
  const $1 = (s, r) => (r || document).querySelector(s), $$1 = (s, r) => [...(r || document).querySelectorAll(s)];
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (cls, txt, title) => { const b = el('button', cls, txt); b.type = 'button'; if (title) { b.title = title; b.setAttribute('aria-label', title); } return b; };
  const T = (m, k) => { if (typeof toast === 'function') toast(typeof esc === 'function' ? esc(String(m)) : String(m).replace(/[&<>"']/g, ''), k); };
  const api = (p, b, ms) => (typeof V179UI !== 'undefined' && V179UI.api ? V179UI.api(p, b, ms) : Promise.reject(new Error('launcher API unavailable')));
  const tab = () => (typeof curTab !== 'undefined' ? curTab : 'markets');
  const sel = () => (typeof ST !== 'undefined' && ST.sel) || '';
  const mode = () => (typeof V179UI !== 'undefined' && V179UI.mode) || 'PAPER';
  const set = (e, v) => { if (e && e.textContent !== v) e.textContent = v; };
  const typing = (t) => !!(t && (t.isContentEditable || (t.closest && t.closest('input,textarea,select,[contenteditable="true"]'))));
  const later = (f) => requestAnimationFrame(() => setTimeout(() => { try { f(); } catch (e) { console.warn('v183 deferred', e); } }, 0));
  const save = (k, v) => { try { localStorage.setItem('x183.' + k, JSON.stringify(v)); } catch (e) { /* private window */ } };
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem('x183.' + k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const money = (v) => (typeof V182 !== 'undefined' ? V182.money(v) : '$' + (+v || 0).toFixed(2));
  const equity = () => { try { return ACC.equity(typeof priceMap === 'function' ? priceMap() : {}); } catch (e) { return 0; } };
  const DPR = () => Math.max(1, Math.min(3, devicePixelRatio || 1));

  /* ══ 1. the ONE 48px header ══ */
  const Head = U.head = {
    mount() {
      const top = $1('#top'); if (!top) return;
      let park = $1('#x183Park'); if (!park) { park = el('div', 'x183-park'); park.id = 'x183Park'; park.hidden = true; park.setAttribute('aria-hidden', 'true'); top.appendChild(park); }
      if (!$1('#x183L')) {
        const L = el('div', 'x183-l'); L.id = 'x183L'; const brand = el('b', 'x183-brand', 'ExTerm'); brand.setAttribute('aria-label', 'ExTerm'); L.appendChild(brand);
        const C = el('div', 'x183-c'); C.id = 'x183C'; const sy = btn('x183-sym mono', '–', 'Active symbol: open it on the Co-Pilot chart'); sy.id = 'x183Sym'; sy.dataset.x183 = 'sym'; const k = btn('x183-k mono', '⌕ Search  Ctrl K', 'Command palette (Ctrl+K): symbols, contracts, commands, Terms of Use'); k.id = 'x183K'; k.dataset.x183 = 'palette'; C.append(sy, k);
        const R = el('div', 'x183-r'); R.id = 'x183R';
        const nl = el('span', 'x183-nl mono'); nl.id = 'x183Nl'; nl.append(el('i', null, 'NET LIQ'), el('b', null, '–'));
        const rf = btn('x183-ic mono', 'R', 'Refresh [R]: new tfSeq, fresh candles, Alpha Recs and mesh'); rf.dataset.x183 = 'refresh';
        const ms = btn('x183-mesh', '', '26-lane mesh'); ms.id = 'x183Mesh'; ms.dataset.x183 = 'mesh'; ms.appendChild(el('i'));
        const sw = el('div', 'x183-mode'); sw.id = 'x183Mode'; sw.setAttribute('role', 'radiogroup'); sw.setAttribute('aria-label', 'PAPER TRADING | LIVE TRADING');
        for (const [m, l, t] of [['PAPER', 'PAPER TRADING', 'Simulated fills only'], ['LIVE', 'LIVE TRADING', 'Needs Gate 1 (bridge / signer) and Gate 2 (vault, firewall, disclaimer, PIN)']]) { const b = btn('x183-m mono', l, t); b.dataset.x183 = 'mode'; b.dataset.m = m; b.setAttribute('role', 'radio'); sw.appendChild(b); }
        const fl = btn('x183-flat mono', 'FLATTEN ALL', 'Close every position in the active book [Shift+Esc]'); fl.dataset.x183 = 'flat';
        R.append(nl, rf, ms, sw, fl);
        top.append(L, C, R);
        top.addEventListener('click', (e) => { const b = e.target.closest('[data-x183]'); if (b && top.contains(b)) Act.run(b.dataset.x183, b); });
      }
      /* the floating bottom 5-tab pill becomes the header's tab group (same element: its listeners and selectors keep working) */
      const rail = $1('#x177Rail'), L = $1('#x183L'); if (rail && L && rail.parentElement !== L) { L.appendChild(rail); rail.classList.remove('idle'); }
      this.park();
      document.documentElement.style.setProperty('--x183-h', V183.HEADER_PX + 'px');
    },
    /* any legacy child of #top (or one a module appends later) and the Reach row go to the hidden park */
    park() {
      const top = $1('#top'), park = $1('#x183Park'); if (!top || !park) return;
      for (const c of [...top.children]) if (!['x183Park', 'x183L', 'x183C', 'x183R'].includes(c.id)) park.appendChild(c);
      const reach = $1('#x17Reach'); if (reach && reach.parentElement !== park) park.appendChild(reach);
      const v155 = $1('#v155Ws'); if (v155) v155.remove();
    },
    paint() {
      const s = sel(); set($1('#x183Sym'), s ? (typeof baseOf === 'function' && s.startsWith('oc:') ? baseOf(s) : s) + ((typeof ST !== 'undefined' && ST.tf) ? ' · ' + ST.tf : '') : '–');
      const m = mode(), live = m === 'LIVE'; document.body.classList.toggle('x183-live', live);
      for (const b of $$1('#x183Mode [data-m]')) { const on = b.dataset.m === m; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); }
      let nl = equity(); try { if (live && typeof V182UI !== 'undefined' && V182UI.Pf && V182UI.Pf.data) nl = V182UI.Pf.data.books.LIVE.nlv; } catch (e) { /* console not computed */ }
      const n = $1('#x183Nl'); if (n) { set(n.firstChild, live ? 'LIVE NET LIQ' : 'PAPER NET LIQ'); set(n.lastChild, nl ? money(nl) : '–'); }
      const ms = $1('#x183Mesh'), M = typeof V182UI !== 'undefined' ? V182UI.mesh : null; if (ms) { const ok = !!(M && M.ok); ms.classList.toggle('ok', ok); ms.classList.toggle('bad', !!M && !ok); const t = typeof V182UI !== 'undefined' && V182UI.Mesh ? V182UI.Mesh.text() : '26-lane mesh'; if (ms.title !== t) { ms.title = t; ms.setAttribute('aria-label', t); } }
      Labels.paint(); Nav.paint();
    },
  };

  /* ══ 2. one dispatcher for every header / dock control ══ */
  const Act = U.act = {
    run(k, b) {
      const t0 = performance.now(); U.acts++;
      try {
        const A = typeof V182UI !== 'undefined' ? V182UI.act : null;
        if (k === 'sym') { if (typeof V182UI !== 'undefined') V182UI.fast.go('copilot'); }
        else if (k === 'back') Nav.back();
        else if (k === 'palette') { const p = $1('#btnPalette'); if (p) p.click(); }
        else if (k === 'refresh') { if (A) A.run('refresh'); }
        else if (k === 'mesh') { if (A) A.run('mesh'); }
        else if (k === 'mode') Live.request(b && b.dataset.m);
        else if (k === 'flat') Flat.run();
        else if (k === 'scan') { U.autoScan = !U.autoScan; save('autoScan', U.autoScan); T('Auto-Scan ' + (U.autoScan ? 'on: Alpha Recs refresh every 2.5 s' : 'paused'), 'acc'); }
        else if (k === 'evolve') Dock.evolve();
        else if (k === 'bridge') Live.poll(true).then(() => T(Live.bridgeText(), U.gates && V183.gate1(Live.state()).ok ? 'acc' : 'amb'));
        else if (k === 'strat') { const s = b.dataset.s; U.strat[s] = !U.strat[s]; save('strat', U.strat); }
      } finally { const ms = performance.now() - t0; U.ctl = (U.ctl || []).concat(ms).slice(-200); Head.paint(); Dock.paint(); }
    },
  };
  const Flat = {
    run() { try { if (typeof V182UI !== 'undefined' && V182UI.Pf) { if (tab() === 'port') V182UI.Pf.flatten(); else if (typeof V179UI !== 'undefined') { V179UI.strip.flatten(); V182UI.Pf.flatten(); } } T('FLATTEN ALL (' + mode() + ' book)', 'amb'); } catch (e) { T('FLATTEN ALL failed: ' + e.message, 'amb'); } },
  };

  /* ══ 3. PAPER TRADING | LIVE TRADING with the 2-gate lock ══ */
  const Labels = {
    paint() {
      const L = V183.labels(mode()), h = $1('.x182-pfh h2'); set(h, L.account);
      const go = $1('#tkGo'); if (go && !go.disabled && go._v163o == null) { if (go.textContent && !go.textContent.startsWith('PLACE ')) go.dataset.x183b = go.textContent; if (go.dataset.x183b) set(go, L.order + ' · ' + go.dataset.x183b); }
    },
    wrap() { if (typeof renderTicketMeta !== 'function' || renderTicketMeta._x183) return; const o = renderTicketMeta; renderTicketMeta = function () { const r = o.apply(this, arguments); try { const go = $1('#tkGo'); if (go) { go.dataset.x183b = go.textContent; Labels.paint(); } } catch (e) { /* ticket */ } return r; }; renderTicketMeta._x183 = true; }, // eslint-disable-line no-func-assign
  };
  const Live = U.live = {
    async poll(force) {
      if (!force && Date.now() - U.gatesAt < 5000) return U.gates; U.gatesAt = Date.now();
      try { U.gates = (await api('/api/v1/live/gates', null, 1500)).out; } catch (e) { U.gates = { err: e.message, bridge: { alive: false }, firewall: false, pinSet: false }; }
      return U.gates;
    },
    signer() { try { const C = typeof V163C !== 'undefined' ? V163C : null; if (!C || !C.hb) return false; const now = Date.now(); return Object.values(C.hb).some((a) => a.length && a[a.length - 1].ok && now - a[a.length - 1].t < 30000); } catch (e) { return false; } },
    state(extra) { const g = U.gates || {}; return Object.assign({ bridgeAlive: !!(g.bridge && g.bridge.alive), signer: this.signer(), vault: typeof KeyVault !== 'undefined' && KeyVault.unlocked(), firewall: !!g.firewall, disclaimer: false, pinOk: false }, extra || {}); },
    bridgeText() { const g = U.gates; if (!g) return 'Grok bridge: checking…'; if (g.err) return 'Grok bridge: launcher offline'; const b = g.bridge || {}; return b.alive ? 'Grok bridge ✓ heartbeat ' + Math.round((b.age || 0)) + ' s ago (v' + (b.version || '?') + ')' : 'Grok bridge ✕ no heartbeat (run grok_exterm_bridge.py)'; },
    async request(m) {
      if (m !== 'LIVE') { if (mode() === 'LIVE' && typeof V179UI !== 'undefined') await V179UI.strip.setMode('PAPER'); Head.paint(); return; }
      if (mode() === 'LIVE') return T('LIVE TRADING is already armed', 'acc');
      await this.poll(true); const g1 = V183.gate1(this.state());
      if (!g1.ok) { Modal.open({ blocked: true, why: g1.why }); return; }
      Modal.open({ blocked: false });
    },
    async arm(pin) {
      const st = this.state({ disclaimer: !!($1('#x183Acc') || {}).checked, pinOk: typeof V179 !== 'undefined' ? V179.pinOk(pin) : /^\d{4,12}$/.test(pin) }), all = V183.canLive(st);
      if (!all.ok) return Modal.say([].concat(all.gate1.why, all.gate2.why).join(' · '), true);
      try {
        const p = $1('#x179Pin');
        if (p && typeof V179UI !== 'undefined') { p.value = pin; await V179UI.strip.setMode('LIVE'); }
        else { const j = await api('/api/lane18/arm', { mode: 'LIVE', pin }); if (typeof V179UI !== 'undefined') V179UI.mode = j.out.mode; }
      } catch (e) { return Modal.say(e.message, true); }
      if (mode() !== 'LIVE') return Modal.say('Lane 18 refused the PIN: still PAPER', true);
      api('/api/lane19/order', { id: 'arm-' + Date.now().toString(36), sym: '*', side: 'arm', type: 'ARM_LIVE', mode: 'LIVE', verdict: 'gates-ok' }).catch(() => {});
      Modal.close(); Head.paint(); T('LIVE TRADING armed · firewall on every order · Lane 19 logged', 'acc');
    },
  };
  const Modal = U.modal = {
    open(o) {
      this.close(); const ov = el('div', 'x183-ov'); ov.id = 'x183Ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Arm LIVE TRADING');
      const box = el('div', 'x183-dlg'); const h = el('h2', null, o.terms ? 'Terms of Use' : 'Arm LIVE TRADING'); box.appendChild(h);
      if (o.terms) { box.appendChild(Terms.node()); }
      else if (o.blocked) { const e = el('p', 'x183-err', 'Gate 1 failed: ' + o.why.join(' · ')); box.append(e, el('p', 'x183-note', 'Start grok_exterm_bridge.py (it sends a heartbeat to this launcher every 5 s) or connect your live signer in Bot Fleet → Bot Bridge, then try again. You stay in PAPER TRADING.')); }
      else {
        const st = Live.state(), g = el('ul', 'x183-gl');
        const row = (ok, t) => { const li = el('li', ok ? 'ok' : 'bad', (ok ? '✓ ' : '✕ ') + t); g.appendChild(li); };
        row(V183.gate1(st).ok, 'Gate 1 · ' + (st.bridgeAlive ? 'Grok bridge heartbeat' : 'live signer connected'));
        row(st.vault, 'Gate 2 · AES-256 key vault unlocked' + (st.vault ? '' : ' (Settings → API keys → unlock)')); row(st.firewall, 'Gate 2 · Lane 18 firewall up');
        const acc = el('label', 'x183-acc'); const cb = el('input'); cb.type = 'checkbox'; cb.id = 'x183Acc'; acc.append(cb, el('span', null, 'I understand ExTerm is software, not financial advice; LIVE orders can lose real money and I am solely responsible for them. I accept the Terms of Use.'));
        const tl = btn('x183-link', 'Read TERMS_OF_USE.md', 'Open the Terms of Use'); tl.dataset.x183d = 'terms';
        const pin = el('input', 'x183-pin mono'); pin.type = 'password'; pin.inputMode = 'numeric'; pin.autocomplete = 'off'; pin.placeholder = 'PIN (4–12 digits)'; pin.id = 'x183PinIn'; pin.setAttribute('aria-label', 'PIN confirmation');
        const go = btn('x183-arm mono', 'ARM LIVE TRADING', 'Arm LIVE (PIN-gated, Lane 18)'); go.dataset.x183d = 'arm';
        const say = el('p', 'x183-say'); say.id = 'x183Say';
        box.append(g, acc, tl, pin, go, say);
      }
      const x = btn('x183-x', '×', 'Close'); x.dataset.x183d = 'close'; box.appendChild(x);
      ov.appendChild(box); document.body.appendChild(ov);
      ov.addEventListener('click', (e) => { if (e.target === ov) return this.close(); const b = e.target.closest('[data-x183d]'); if (!b) return; const k = b.dataset.x183d; if (k === 'close') this.close(); else if (k === 'terms') { this.close(); this.open({ terms: true }); } else if (k === 'arm') Live.arm(($1('#x183PinIn') || {}).value || ''); });
      ov.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); this.close(); } else if (e.key === 'Enter' && e.target.id === 'x183PinIn') Live.arm(e.target.value); });
      const f = $1('#x183PinIn') || x; setTimeout(() => f.focus(), 0);
    },
    say(t, bad) { const s = $1('#x183Say'); if (s) { s.textContent = t; s.classList.toggle('x183-err', !!bad); } },
    close() { const o = $1('#x183Ov'); if (o) o.remove(); },
  };
  const Terms = {
    text() { return typeof TERMS183_SRC !== 'undefined' ? TERMS183_SRC : 'Copyright (c) 2026 ExTerm Labs. All Rights Reserved. ExTerm is software, not financial advice.'; },
    node() { const p = el('pre', 'x183-terms'); p.textContent = this.text(); p.tabIndex = 0; return p; },
    wrapPalette() {
      if (typeof palRender !== 'function' || palRender._x183) return; const pr = palRender;
      palRender = function () { // eslint-disable-line no-func-assign
        pr.apply(this, arguments); const q = (($1('#palIn') || {}).value || '').trim().toLowerCase(); if (typeof palItems === 'undefined') return;
        if (q && !/^(t|te|ter|term|terms|tos|leg|legal|disc|disclaimer|lic|license|live)/.test(q)) return;
        const it = { l: 'Terms of Use (TERMS_OF_USE.md)', r: 'v18.3 · legal', f: () => Modal.open({ terms: true }) };
        if (palItems.some((x) => x.l === it.l)) return; palItems.push(it);
        const L = $1('#palList'); if (L) { const d = el('div', 'it'); d.dataset.i = String(palItems.length - 1); d.append(el('span', null, it.l), el('span', 'note', it.r)); L.appendChild(d); }
      };
      palRender._x183 = true;
    },
  };

  /* ══ 4. 3D Gyroscopic Neural Command Reactor (03 Terminal Brain) ══ */
  const GEO = V183.icosphere(1);
  const Reactor = U.reactorM = {
    cv: null, raf: 0, last: 0, lastDraw: 0, yaw: 0, tilt: { x: 0.35, y: 0, tx: 0.35, ty: 0 }, P: new Float32Array(GEO.v.length * 3), act: {}, prev: { recs: 0, blocked: 0, evo: '' },
    mount() {
      const s = $1('#tab-brain'); if (!s || $1('#x183Rx')) return;
      const wrap = el('div', 'x183-rxw'); const cv = el('canvas', 'x183-rx'); cv.id = 'x183Rx'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '3D Gyroscopic Neural Command Reactor: regime core, Stocks/0DTE and On-Chain/Crypto rings, 5 neural clusters with Transfer Entropy arcs; hover a cluster to isolate its pathways');
      wrap.appendChild(cv); s.insertBefore(wrap, s.firstChild); this.cv = cv; Dock.mount(s);
      cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5; this.tilt.tx = 0.35 + ny * 0.9; this.tilt.ty = nx * 1.2; const P = V183.clusterPos(r.width, r.height); let h = null; for (const c of P) if (Math.hypot(c.x - (e.clientX - r.left), c.y - (e.clientY - r.top)) < 46) h = c.k; U.reactor.hover = h; cv.style.cursor = h ? 'pointer' : 'grab'; });
      cv.addEventListener('pointerleave', () => { U.reactor.hover = null; this.tilt.tx = 0.35; this.tilt.ty = 0; });
      cv.addEventListener('click', () => { const h = U.reactor.hover; if (h === 'alpha' && typeof V182UI !== 'undefined') V182UI.fast.go('alpha'); else if (h === 'exec' && typeof V182UI !== 'undefined') V182UI.fast.go('livebot'); });
      /* the v17.7 brain loop draws the old node map: it stays stopped while the reactor owns the tab */
      if (typeof TABS !== 'undefined' && TABS.brain && !TABS.brain._x183) { const o = TABS.brain; TABS.brain = { show: () => { try { if (typeof V177UI !== 'undefined' && V177UI.brain.L) V177UI.brain.L.stop(); } catch (e) { /* old loop */ } this.start(); }, render: o.render || (() => {}), _x183: true }; }
    },
    start() { if (!this.raf && tab() === 'brain') { this.last = 0; this.raf = requestAnimationFrame((t) => this.frame(t)); } },
    stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; },
    size() { const cv = this.cv, d = DPR(), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return null; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } return { W: w, H: h, d }; },
    signals() {
      const R = typeof V177UI !== 'undefined' ? V177UI.radar : null, h = R && R.hud ? R.hud : {}, A = typeof V180UI !== 'undefined' ? V180UI : null, rows = (A && A.data && A.data.rows) || [];
      const vpin = Math.min(1, Math.abs(+h.pressure || 0) / 100), vol = (() => { try { const c = typeof chart !== 'undefined' && chart && chart.data; if (!c || c.length < 30) return 0.01; let s = 0; for (let i = c.length - 30; i < c.length; i++) { const r = Math.log(c[i].c / c[i - 1].c); s += r * r; } return Math.sqrt(s / 30); } catch (e) { return 0.01; } })();
      const by = (m) => rows.filter((r) => (r.mkt || '') === m).length, blocked = typeof V179UI !== 'undefined' ? (V179UI.blocked || 0) + (V179UI.warned || 0) : 0, evo = typeof V182UI !== 'undefined' && V182UI.evo ? V182UI.evo.stocks.ver + ':' + V182UI.evo.crypto.ver : '';
      this.act = { scalp: U.strat.scalp ? by('stocks') + 1 : 0.2, sniper: U.strat.sniper ? by('onchain') + 1 : 0.2, alpha: U.strat.alpha ? rows.length + 1 : 0.2, evo: (typeof V182UI !== 'undefined' ? V182UI.outcomes || 0 : 0) % 10 + 1, exec: blocked + (typeof V179UI !== 'undefined' ? V179UI.orders || 0 : 0) + 1 };
      /* events: new Alpha / Grok verdicts → gold beams; firewall / rug-shield vetoes → crimson shockwaves */
      if (rows.length > this.prev.recs) U.reactor.beams.push({ from: 'alpha', life: 0.9, t: 0 }); if (blocked > this.prev.blocked) U.reactor.shocks.push({ at: 'exec', life: 1.1, t: 0 }); if (evo && this.prev.evo && evo !== this.prev.evo) U.reactor.beams.push({ from: 'evo', life: 0.9, t: 0 });
      this.prev = { recs: rows.length, blocked, evo }; U.reactor.beams = U.reactor.beams.slice(-24); U.reactor.shocks = U.reactor.shocks.slice(-12);
      return { vpin, vol, setups: rows.length, laneMs: U.laneMs, evo };
    },
    frame(now) {
      this.raf = 0; if (tab() !== 'brain' || document.hidden || !this.cv || !this.cv.isConnected) return;
      this.raf = requestAnimationFrame((t) => this.frame(t)); U.reactor.frames++;
      const idle = Date.now() - U.idleAt; if (!V183.shouldDraw(now, this.lastDraw, idle)) return;
      const dt = this.lastDraw ? Math.min(0.1, (now - this.lastDraw) / 1000) : 0.016; this.lastDraw = now; const t0 = performance.now();
      try { this.draw(now / 1000, dt); } catch (e) { console.warn('v183 reactor', e); }
      U.reactor.drawn++; U.reactor.cost.push(performance.now() - t0); if (U.reactor.cost.length > 240) U.reactor.cost.shift();
      if (!this.fpsAt || now - this.fpsAt >= 1000) { U.reactor.fps = this.fpsN || 0; this.fpsN = 0; this.fpsAt = now; } this.fpsN = (this.fpsN || 0) + 1;
    },
    draw(t, dt) {
      const S = this.size(); if (!S) return; const { W, H, d } = S, g = this.cv.getContext('2d'), sig = (Math.floor(t * 4) !== this.sigT ? (this.sigT = Math.floor(t * 4), this.sig = this.signals()) : this.sig) || this.signals();
      const live = mode() === 'LIVE', od = V183.overdrive(live), GA = (a) => 'rgba(245,200,75,' + a.toFixed(3) + ')', RA = (a) => 'rgba(239,68,68,' + a.toFixed(3) + ')', MONO = 'ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace';
      g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#050608'; g.fillRect(0, 0, W, H);
      const tl = this.tilt; tl.x += (tl.tx - tl.x) * Math.min(1, dt * 4); tl.y += (tl.ty - tl.y) * Math.min(1, dt * 4);
      const spin = V183.spin(sig.vpin, sig.vol) * (live ? 1.6 : 1); this.yaw += spin * dt;
      const cx = W / 2, cy = H * 0.5, R = Math.min(W, H) * 0.2, hv = U.reactor.hover, harm = live ? 0.5 + 0.5 * Math.sin(t * 6.2832 * 0.8) : 0;
      /* rings (behind + front halves drawn in one pass, depth-faded) */
      V183.RINGS.forEach((rg, ri) => { const pts = V183.ring(96, rg.r, rg.tiltX + tl.x * 0.4, rg.tiltZ, t * rg.speed * (live ? 1.5 : 1)).map((p) => V183.proj(V183.rot(p, tl.y, tl.x * 0.3, 0), cx, cy, R)); g.lineWidth = 1.2; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], depth = (a[2] - 0.6) / 0.8; g.strokeStyle = GA(Math.max(0.06, Math.min(0.55, 0.12 + depth * 0.35 + harm * 0.25))); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } const lp = pts[ri ? 70 : 20]; g.font = '600 10.5px ' + MONO; g.fillStyle = GA(0.7); g.textAlign = 'center'; g.fillText(rg.l, lp[0], lp[1] - 8); for (let k = 0; k < 6; k++) { const n = pts.length, p = pts[(((Math.floor(t * 18 * (ri ? -1 : 1)) + k * 16) % n) + n) % n]; g.fillStyle = GA(0.85); g.beginPath(); g.arc(p[0], p[1], 2.2 * p[2], 0, 6.2832); g.fill(); } });
      /* geodesic regime core */
      const P = this.P; for (let i = 0; i < GEO.v.length; i++) { const q = V183.proj(V183.rot(GEO.v[i], this.yaw + tl.y, tl.x, t * 0.13), cx, cy, R * (1 + 0.03 * Math.sin(t * 3))); P[i * 3] = q[0]; P[i * 3 + 1] = q[1]; P[i * 3 + 2] = q[2]; }
      const gl = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6); gl.addColorStop(0, GA(0.18 + harm * 0.12)); gl.addColorStop(1, GA(0)); g.fillStyle = gl; g.fillRect(cx - R * 1.6, cy - R * 1.6, R * 3.2, R * 3.2);
      g.lineWidth = 1; for (const [a, b] of GEO.e) { const z = (P[a * 3 + 2] + P[b * 3 + 2]) / 2; g.strokeStyle = GA(Math.max(0.08, Math.min(0.7, (z - 0.7) * 1.4 + 0.15 + harm * 0.2))); g.beginPath(); g.moveTo(P[a * 3], P[a * 3 + 1]); g.lineTo(P[b * 3], P[b * 3 + 1]); g.stroke(); }
      /* clusters + Transfer Entropy arcs */
      const C = V183.clusterPos(W, H), at = (k) => C.find((c) => c.k === k), arcs = V183.isolate(V183.teArcs(this.act), hv);
      for (const a of arcs) { const p = at(a.from), q = at(a.to), mx = (p.x + q.x) / 2 + (cy - (p.y + q.y) / 2) * 0.25, my = (p.y + q.y) / 2 + ((p.x + q.x) / 2 - cx) * 0.25; g.strokeStyle = GA((a.lit ? 0.15 + a.w * 0.5 : 0.04) + harm * 0.15); g.lineWidth = a.lit ? 1 + a.w * 2 : 0.8; g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(mx, my, q.x, q.y); g.stroke(); if (a.lit) { const u = (t * (0.4 + a.w) + a.w) % 1, bx = (1 - u) * (1 - u) * p.x + 2 * (1 - u) * u * mx + u * u * q.x, by = (1 - u) * (1 - u) * p.y + 2 * (1 - u) * u * my + u * u * q.y; g.fillStyle = GA(0.9); g.beginPath(); g.arc(bx, by, 2.4, 0, 6.2832); g.fill(); } }
      for (const c of C) { const on = !hv || hv === c.k, lv = Math.min(1, (this.act[c.k] || 0) / 10); g.strokeStyle = GA(on ? 0.35 + lv * 0.5 + harm * 0.2 : 0.1); g.lineWidth = 1; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(cx, cy); g.stroke(); g.fillStyle = '#0A0D12'; g.beginPath(); g.arc(c.x, c.y, 15 + lv * 8, 0, 6.2832); g.fill(); g.strokeStyle = GA(on ? 0.9 : 0.25); g.lineWidth = hv === c.k ? 2.4 : 1.4; g.stroke(); g.font = '700 11px ' + MONO; g.textAlign = 'center'; g.fillStyle = GA(on ? 0.95 : 0.35); g.fillText(c.l, c.x, c.y + 34); g.font = '600 10px ' + MONO; g.fillStyle = 'rgba(203,213,225,' + (on ? 0.85 : 0.3) + ')'; g.fillText(Math.round(this.act[c.k] || 0) + ' live', c.x, c.y + 4); }
      /* Grok verdict beams (gold) + firewall / rug-shield shockwaves (crimson) */
      for (const b of U.reactor.beams) { b.t += dt; const p = at(b.from) || at('alpha'), k = Math.max(0, 1 - b.t / b.life); if (!k) continue; g.strokeStyle = GA(0.9 * k); g.lineWidth = 3 * k + 0.5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(cx, cy); g.stroke(); }
      for (const s of U.reactor.shocks) { s.t += dt; const p = at(s.at) || at('exec'), k = Math.max(0, 1 - s.t / s.life); if (!k) continue; g.strokeStyle = RA(0.85 * k); g.lineWidth = 2.5; g.beginPath(); g.arc(p.x, p.y, 18 + (1 - k) * 90, 0, 6.2832); g.stroke(); g.beginPath(); g.arc(cx, cy, R * (1.1 + (1 - k) * 0.8), 0, 6.2832); g.stroke(); }
      U.reactor.beams = U.reactor.beams.filter((b) => b.t < b.life); U.reactor.shocks = U.reactor.shocks.filter((s) => s.t < s.life);
      /* canvas HUD (no DOM boxes) */
      g.textAlign = 'left'; g.font = '600 11px ' + MONO; g.fillStyle = 'rgba(203,213,225,0.85)';
      const hud = ['lanes ' + (U.laneMs != null ? U.laneMs.toFixed(1) + ' ms p50' : '…'), 'setups ' + sig.setups, 'EVO ' + (sig.evo ? 'Δ v' + sig.evo.replace(':', ' / v') : '…'), 'VPIN ' + sig.vpin.toFixed(2) + ' · spin ' + spin.toFixed(2) + ' rad/s', (Date.now() - U.idleAt >= V183.IDLE_MS ? 'ambient 15 fps' : U.reactor.fps + ' fps')];
      hud.forEach((s, i) => g.fillText(s, 14, 22 + i * 15));
      g.textAlign = 'right'; g.font = '800 12px ' + MONO; g.fillStyle = live ? GA(0.6 + harm * 0.4) : 'rgba(148,163,184,0.85)'; g.fillText(od.label, W - 14, 22);
      if (hv) { const c = at(hv), lanes = V183.CLUSTERS.find((x) => x.k === hv).lanes; g.font = '600 10.5px ' + MONO; g.fillStyle = GA(0.9); g.fillText(c.l + ' · lanes ' + lanes.join(' · ') + ' · ' + arcs.filter((a) => a.lit).length + ' TE pathways', W - 14, 40); }
    },
  };
  /* the slim bot dock right under the reactor: visible without scrolling */
  const Dock = U.dock = {
    mount(s) {
      if ($1('#x183Dock')) return; const d = el('div', 'x183-dock mono'); d.id = 'x183Dock'; d.setAttribute('role', 'toolbar'); d.setAttribute('aria-label', 'Bot controls');
      const sc = btn('x183-db', 'Auto-Scan', 'Toggle Alpha Recs auto-scan'); sc.dataset.x183 = 'scan'; sc.id = 'x183Scan';
      const ev = btn('x183-db', 'Evolve Now', 'Run one bounded Auto-Evolution generation (Lane 21, loopback only)'); ev.dataset.x183 = 'evolve';
      const br = btn('x183-db', 'Grok Bridge …', 'Grok bridge status (Gate 1)'); br.dataset.x183 = 'bridge'; br.id = 'x183Br';
      const st = el('span', 'x183-strat'); for (const [k, l] of [['scalp', 'Stocks Scalping'], ['sniper', 'On-Chain Sniper'], ['alpha', 'Alpha Recs']]) { const b = btn('x183-db x183-tg', l, 'Strategy toggle: ' + l); b.dataset.x183 = 'strat'; b.dataset.s = k; st.appendChild(b); }
      const tf = el('span', 'x183-tfs'); tf.dataset.x183tf = 'radar'; for (const v of V183.TF.radar) { const b = btn('x183-tf', v, 'Reactor window ' + v); b.dataset.v = v; tf.appendChild(b); } const up = el('span', 'x183-upd'); tf.appendChild(up);
      d.append(sc, ev, br, st, tf); s.appendChild(d);
      d.addEventListener('click', (e) => { const b = e.target.closest('[data-x183]'); if (b) Act.run(b.dataset.x183, b); });
      this.paint();
    },
    paint() {
      const sc = $1('#x183Scan'); if (sc) { sc.classList.toggle('on', U.autoScan); sc.setAttribute('aria-pressed', String(U.autoScan)); }
      for (const b of $$1('#x183Dock [data-s]')) { const on = !!U.strat[b.dataset.s]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
      const br = $1('#x183Br'); if (br) { const ok = U.gates && U.gates.bridge && U.gates.bridge.alive; set(br, ok ? 'Grok Bridge ✓' : 'Grok Bridge ✕'); br.classList.toggle('on', !!ok); br.classList.toggle('bad', !ok); }
    },
    async evolve() { for (const b of ['stocks', 'crypto']) { try { const j = await api('/api/lane21/evolve', { book: b }, 2000); T((b === 'stocks' ? 'Stocks' : 'Crypto/DEX') + ' EVO → v' + j.out.ver + (j.out.notes && j.out.notes[0] ? ' (' + j.out.notes[0] + ')' : ''), 'acc'); U.reactor.beams.push({ from: 'evo', life: 0.9, t: 0 }); } catch (e) { T('Evolve ' + b + ': ' + e.message, 'amb'); } } if (typeof V182UI !== 'undefined') V182UI.Evo.poll(); },
  };

  /* ══ 5. universal timeframe wiring (one capture listener; frame-0 commit; seq-gated pulse) ══ */
  const SURF = [['#p4Win [data-v]', 'discovery'], ['#p4Den [data-v]', 'density'], ['#heatPeriod button', 'discovery'], ['[data-x183tf="tape"] [data-v]', 'tape'], ['[data-x178w]', 'wallets'], ['#lbWin [data-win]', 'wallets'], ['[data-x183tf="radar"] [data-v]', 'radar']];
  const TF = U.tfM = {
    valOf(b) { return String(b.dataset.v || b.dataset.x178w || b.dataset.win || b.textContent || '').trim().replace(/×$/, '').replace(/^day$/, '24h').replace(/^week$/, '7d').replace(/^month$/, '30d'); },
    bind() {
      if (document._x183tf) return; document._x183tf = true;
      document.addEventListener('click', (e) => {
        if (!e.target.closest) return; let hit = null; for (const [q, s] of SURF) { const b = e.target.closest(q); if (b) { hit = [b, s]; break; } } if (!hit) return;
        const [b, s] = hit, v = this.valOf(b); if (!V183.tfOk(s, v)) return; const t0 = performance.now();
        this.commit(b, s, v); U.tfLog.push({ s, v, ms: performance.now() - t0 }); if (U.tfLog.length > 80) U.tfLog.shift();
      }, true);
    },
    /* frame 0: the pressed pill, the window and the clock flip inside the click; the network answer is seq-gated */
    commit(b, s, v) {
      const seq = U.gate.bump(s); U.tf[s === 'density' ? 'density' : s] = v; save('tf', U.tf);
      const grp = b.parentElement; if (grp) for (const x of grp.children) if (x.tagName === 'BUTTON') { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }
      this.stamp(grp, Date.now(), v);
      if (s === 'density') return seq;
      const t0 = performance.now(); api(V183.pulseUrl(v, seq, s), null, 2500).then((j) => { if (!U.gate.live(s, seq)) { U.stale = (U.stale || 0) + 1; return; } U.pulse[s] = { tf: v, seq, ms: performance.now() - t0, rows: V183.pulseView((j.out || {}).rows), at: Date.now(), serverMs: (j.out || {}).ms }; this.stamp(grp, Date.now(), v); Tape.paint(); }).catch(() => {});
      return seq;
    },
    stamp(grp, ms, v) { if (!grp) return; let u = grp.querySelector(':scope > .x183-upd') || (grp.nextElementSibling && grp.nextElementSibling.classList.contains('x183-upd') ? grp.nextElementSibling : null); if (!u) { u = el('span', 'x183-upd mono'); grp.after(u); } set(u, v + ' · updated ' + V183.clock(ms)); },
  };
  /* Bot Radar: the same 1h · 4h · 1d · 7d window, inside its existing on-canvas pill bar (still zero panels below the canvas) */
  const RadarTf = { mount() { const p = $1('#tab-botradar .x177-pills'); if (!p || $1('#x183RdTf')) return; const w = el('span', 'x183-tfs'); w.id = 'x183RdTf'; w.dataset.x183tf = 'radar'; for (const v of V183.TF.radar) { const b = btn('x183-tf', v, 'Radar window ' + v); b.dataset.v = v; if (v === U.tf.radar) b.classList.add('on'); w.appendChild(b); } p.appendChild(w); } };
  /* Live Tape window pills (10s · 60s · 5m · 15m · 1h) inside the tape's venue strip + buy-pressure for the active symbol */
  const Tape = U.tape = {
    mount() { const vs = $1('#v170Vs') || $1('#v166Tape .v166-strip'); if (!vs || $1('#x183TapeW')) return; const w = el('span', 'x183-tfs x183-tapew'); w.id = 'x183TapeW'; w.dataset.x183tf = 'tape'; for (const v of V183.TF.tape) { const b = btn('x183-tf', v, 'Tape window ' + v); b.dataset.v = v; if (v === U.tf.tape) b.classList.add('on'); w.appendChild(b); } const bp = el('span', 'x183-bp mono'); bp.id = 'x183Bp'; w.appendChild(bp); vs.appendChild(w); },
    paint() { const p = U.pulse.tape, bp = $1('#x183Bp'); if (!bp || !p) return; const r = p.rows.find((x) => x.sym === sel()) || p.rows[0]; set(bp, r ? r.sym + ' ' + r.label + ' · ' + r.bpTxt + ' (' + p.tf + ')' : ''); },
  };

  /* ══ 6. bubble Reset View (0) + the wheel lock lives in the v17.3 engine (V183.clampZoom) ══ */
  const Bub = U.bub = {
    engines() { return typeof V173UI !== 'undefined' && V173UI.engines ? [...V173UI.engines] : []; },
    reset() { let n = 0; for (const E of this.engines()) if (E.cv && E.cv.offsetParent) { E.zoom = 1; if (E.wake) E.wake(); n++; } U.zoomResets++; return n; },
    mount() {
      for (const E of this.engines()) { const host = E.cv && E.cv.parentElement; if (!host || host._x183 || !E.cv.isConnected) continue; host._x183 = true; if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; const b = btn('x183-rv mono', 'Reset View (0)', 'Reset bubble zoom to 1× (key 0)'); b.addEventListener('click', () => { this.reset(); }); host.appendChild(b); }
    },
  };

  /* ══ 7. Alpha Recs: aligned grid + "Why" drawer + Enter / E hotkeys ══ */
  const Grid = U.grid = {
    active: null,
    wrap() {
      const A = typeof V180UI !== 'undefined' ? V180UI.Alpha : null; if (!A || A._x183) return; A._x183 = true; const self = this;
      A.card = function (r, k, eq) {
        const t = V180.tier(r), c = V180.crit(r), lv = V180.levels(r, { equity: eq, riskPct: 1 }), mc = V180.mcOf(r), row = V183.row(Object.assign({}, r, { tier: t }), lv, c, V180.px);
        const a = el('article', 'x183-ar'); a.setAttribute('role', 'row'); a.dataset.k = k; a.tabIndex = 0;
        const c0 = el('span', 'x183-c0'); c0.append(el('span', 'x180-tier ' + V180.tierCls(t), t), el('b', null, V180.label(r)), el('span', r.side === 'sell' ? 'x180-dn' : 'x180-up', row.side), el('span', 'x183-setup', row.setup));
        const cells = [c0, el('span', 'x183-n', String(row.score)), el('span', 'x183-n', row.entry), el('span', 'x183-n x180-dn', row.stop), el('span', 'x183-n x180-up', row.tp1), el('span', 'x183-n', row.rr), el('span', 'x183-st ' + row.status.cls, row.status.t)];
        const acts = el('span', 'x183-acts'); for (const [ak, al, cls] of [['chart', 'Open Chart'], ['copy', 'Copy'], ['mirror', 'Execute']]) { const b = el('button', 'btn xs' + (cls ? ' ' + cls : ''), al); b.type = 'button'; b.dataset.x180a = ak; b.dataset.k = k; b.title = ak === 'chart' ? 'Open on the 1s–1M chart (Enter)' : ak === 'mirror' ? 'Queue the ATR bracket as a paper order (E)' : 'Copy setup (text + JSON)'; acts.appendChild(b); }
        const why = el('details', 'x183-why'); const sm = el('summary', null, 'Why'); why.appendChild(sm); const dl = el('dl'); for (const [n, v] of V183.whyPlain(mc, r)) dl.append(el('dt', null, n), el('dd', null, v)); for (const [n, st, d] of V180.why(r, V180UI.ctx)) dl.append(el('dt', null, n), el('dd', 'x180-w ' + st, d)); why.appendChild(dl);
        for (const x of cells) { x.setAttribute('role', 'cell'); a.appendChild(x); } a.append(acts, why); return a;
      };
      const pt = A.paint; A.paint = function () { pt.apply(this, arguments); self.header(); };
    },
    header() { const f = $1('#x180Feed'); if (!f) return; f.classList.add('x183-grid'); f.setAttribute('role', 'table'); if (!$1('#x183Gh')) { const h = el('div', 'x183-ar x183-gh mono'); h.id = 'x183Gh'; h.setAttribute('role', 'row'); for (const l of V183.COLS) { const c = el('span', null, l); c.setAttribute('role', 'columnheader'); h.appendChild(c); } f.parentElement.insertBefore(h, f); } },
    bind() {
      const f = $1('#x180Feed'); if (!f || f._x183) return; f._x183 = true;
      f.addEventListener('pointerover', (e) => { const r = e.target.closest('.x183-ar'); if (r) this.active = r.dataset.k; });
      f.addEventListener('focusin', (e) => { const r = e.target.closest('.x183-ar'); if (r) this.active = r.dataset.k; });
    },
    key(e) {
      if (tab() !== 'alpha' || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return false; const k = V183.ROW_KEYS[e.key]; if (!k || !this.active) return false;
      const A = typeof V180UI !== 'undefined' ? V180UI : null, r = A && A.rows.get(this.active); if (!r) return false; e.preventDefault(); e.stopImmediatePropagation();
      if (k === 'chart') { U.keys.chart++; A.act.chart(r); } else { U.keys.bracket++; A.act.mirror(r); } return true;
    },
  };

  /* ══ 8. Portfolio ledger (5 columns) + header docks + 2-column EVO grid ══ */
  const Ledger = U.ledger = {
    mount() {
      const pf = $1('#x182Pf'); if (!pf || $1('#x183Led')) return;
      const au = $1('#x182Aud'), ah = au && au.querySelector('h3'); if (!au || !ah) return;
      const hd = el('div', 'x183-lh'); const t = el('h3', null, 'Closed Trades'); const dock = el('span', 'x183-ld mono');
      const sha = el('span', 'x183-sha'); sha.id = 'x183Sha'; set(sha, '✓ SHA-256 Verified');
      for (const [k, l] of [['csv', 'CSV'], ['json', 'JSON'], ['legacy', 'Full Journal']]) { const b = btn('btn xs ghost', l, l); b.dataset.x182pf = k; dock.appendChild(b); }
      dock.insertBefore(sha, dock.firstChild); hd.append(t, dock); ah.replaceWith(hd);
      const tb = el('div', 'x183-led mono'); tb.id = 'x183Led'; tb.setAttribute('role', 'table'); const h = el('div', 'x183-lr x183-lhd'); h.setAttribute('role', 'row'); for (const l of V183.LEDGER_COLS) { const c = el('span', null, l); c.setAttribute('role', 'columnheader'); h.appendChild(c); } tb.appendChild(h); const body = el('div'); body.id = 'x183LedB'; tb.appendChild(body); au.insertBefore(tb, $1('#x182AudB'));
      const fl = pf.querySelector('.x182-flat'); if (fl) set(fl, '⚠ FLATTEN ALL [Shift+Esc]');
      /* the v18.2 console repaints its audit list and EVO block on every render: route both through the v18.3 layouts (no flicker) */
      const P = typeof V182UI !== 'undefined' ? V182UI.Pf : null, E = typeof V182UI !== 'undefined' ? V182UI.Evo : null;
      if (P && !P._x183) { P._x183 = true; const a0 = P.audit; P.audit = function () { a0.apply(this, arguments); Ledger.paint(); }; }
      if (E && !E._x183) { E._x183 = true; E.paint = () => Ledger.evo(); }
      tb.addEventListener('click', (e) => { const p = e.target.closest('[data-x183copy]'); if (!p) return; const s = p.dataset.x183copy; try { navigator.clipboard.writeText(s).then(() => T('Copied ' + s, 'acc'), () => T(s, 'acc')); } catch (x) { T(s, 'acc'); } });
    },
    paint() {
      const B = $1('#x183LedB'); if (!B) return; const book = typeof V182UI !== 'undefined' ? V182UI.pfBook : 'PAPER';
      const tr = book === 'PAPER' ? (() => { try { return ACC.trades.filter((t) => t.pnl != null).slice(-40).reverse(); } catch (e) { return []; } })() : ((typeof V163C !== 'undefined' && V163C.fills) || []).slice(0, 40).map((f) => ({ ts: f.ts, sym: f.sym, side: f.side, qty: f.qty, price: f.price, pnl: f.pnl || 0, slipBps: f.slipBps }));
      const key = book + tr.length + ':' + (tr[0] ? tr[0].ts : 0); if (B._k === key) return; B._k = key; B.textContent = '';
      const name = (s) => { try { return s.startsWith('oc:') && typeof OC !== 'undefined' && OC.meta[s] ? OC.meta[s].s : ''; } catch (e) { return ''; } };
      for (const t of tr.slice(0, 16)) { const r = V183.ledgerRow(t, (p, s) => (typeof V182 !== 'undefined' ? V182.px(p, s && s.startsWith('oc:') ? 'onchain' : '') : p), name(t.sym)), row = el('div', 'x183-lr'); row.setAttribute('role', 'row'); const pill = btn('x183-pill', r.asset, 'Copy ' + r.copy); pill.dataset.x183copy = r.copy; const c = [el('span', null, r.time), el('span'), el('span', null, r.side), el('span', r.pnl < 0 ? 'x182-dn' : 'x182-up', money(r.pnl)), el('span', null, r.impact)]; c[1].appendChild(pill); for (const x of c) { x.setAttribute('role', 'cell'); row.appendChild(x); } B.appendChild(row); }
      if (!tr.length) B.appendChild(el('div', 'x182-note', 'no closed ' + book + ' trades yet'));
      const L = U.ledgerOk = typeof V182UI !== 'undefined' ? V182UI.ledger : null, sh = $1('#x183Sha'); if (sh) { set(sh, L && L.ok ? '✓ SHA-256 Verified' : L ? '✕ SHA-256 chain broken' : '… SHA-256 checking'); sh.classList.toggle('x182-dn', !!L && !L.ok); }
    },
    evo() {
      const e = $1('#x182Evo'), E = typeof V182UI !== 'undefined' ? V182UI.evo : null; if (!e) return; e.classList.add('x183-evo');
      const k = E ? JSON.stringify(E) : 'off'; if (e._x183k === k && e.querySelector('.x183-ec')) return; e._x183k = k; e.textContent = '';
      if (!E) { e.appendChild(el('span', null, 'Auto-Evolution (Lanes 14 & 21): launcher offline')); return; }
      for (const b of ['stocks', 'crypto']) {
        const m = V183.evoCard(b, Object.assign({ inBounds: true }, E[b])), c = el('div', 'x183-ec'); const hd = el('div', 'x183-eh'); const dot = el('i', 'x183-fw ' + (m.firewall ? 'ok' : 'bad')); dot.title = m.firewall ? 'inside the Lane 18 firewall bounds' : 'outside bounds'; hd.append(el('b', null, m.title), el('span', null, m.gen), dot);
        const bar = el('div', 'x183-bar'); const fill = el('u'); fill.style.width = Math.round(m.progress * 100) + '%'; bar.appendChild(fill);
        const g = el('dl'); for (const [n, v] of [['Risk', m.risk + '%'], ['Stop', m.stop + '× ATR'], ['TP2', m.tp2 + 'R'], ['Min Score', String(m.minScore)]]) g.append(el('dt', null, n), el('dd', null, v));
        const rb = btn('btn xs ghost', '↶ Rollback', 'Roll ' + b + ' EVO back one generation'); rb.dataset.x182evo = b; rb.disabled = !m.canRollback;
        c.append(hd, bar, g, rb); e.appendChild(c);
      }
    },
  };

  /* ══ 8b. v18.3.2 navigation history (Alt+← / Alt+→ / mouse Back & Forward) + the Bullion Gold "← Back to origin" pill ══
     Every tab switch, sub-mode switch and drill-down captures the full view first (V183.navSnap); stepping restores it on frame 0:
     sub-states are written before the tab is shown (so its first paint is already right), then the tab, then the scroll offset. */
  const PU = () => (typeof V183PUI !== 'undefined' && V183PUI.mounted ? V183PUI : null);
  const Nav = U.nav = {
    H: V183.navHistory(V183.NAV_MAX), origin: null, restoring: false, steps: 0, restores: [], drills: 0,
    scroller(t) {
      const sec = $1('#tab-' + (t || tab())), ok = (e) => e && e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY);
      if (ok(sec)) return sec; const m = $1('main'); if (ok(m)) return m; return document.scrollingElement || document.documentElement;
    },
    snap() {
      const t = tab(), P = PU(), s = { tabId: t, symbol: sel(), chartTf: typeof ST !== 'undefined' ? ST.tf : '', scrollTop: (() => { try { return this.scroller(t).scrollTop; } catch (e) { return 0; } })() };
      if (P) Object.assign(s, { timeframe: P.tfs.get('pulse'), density: P.tfs.get('density'), assetFilter: P.pulse.cls, viewMode: P.pulse.view, safeOnly: P.pulse.safe, bubbleZoom: P.pulse.zoom, bubblePanX: P.pulse.panX || 0, bubblePanY: P.pulse.panY || 0 });
      if (t === 'botradar') s.subMode = P ? P.pulse.mode : 'radar'; else if (t === 'brain') s.subMode = P ? P.brain : 'reactor'; else if (t === 'fleet') s.subMode = P ? P.fleet : 'pos';
      if (t === 'alpha' && typeof V180UI !== 'undefined') s.assetFilter = V180UI.filter || 'all';
      return V183.navSnap(s);
    },
    capture(s) { if (this.restoring) return null; return this.H.push(s || this.snap()); },
    user() { const ev = typeof window !== 'undefined' ? window.event : null; return !!ev && /^(click|keydown|keyup|pointerup|mouseup|auxclick|touchend|submit)$/.test(ev.type); },
    /* the one place a snapshot becomes the screen again */
    apply(s) {
      const x = V183.navSnap(s), P = PU(), t0 = performance.now(); this.restoring = true;
      try {
        if (P && x.tabId === 'botradar') {
          Object.assign(P.pulse, { cls: x.assetFilter, safe: x.safeOnly, zoom: x.bubbleZoom, panX: x.bubblePanX, panY: x.bubblePanY }); if (x.viewMode) P.pulse.view = x.viewMode;
          if (x.timeframe && P.tfs.get('pulse') !== x.timeframe) P.tfs.set('pulse', x.timeframe); if (x.density && P.tfs.get('density') !== x.density) P.tfs.set('density', x.density);
          for (const [k, v] of [['x183pc', P.pulse.cls], ['x183pv', P.pulse.view]]) for (const b of $$1('#x183pPulse [data-' + k + ']')) { const on = b.dataset[k] === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); }
          if (P.pulseM && P.pulseM.setMode) P.pulseM.setMode(x.subMode || 'radar', true);
        }
        if (P && x.tabId === 'brain' && P.labM && P.labM.setMode && x.subMode && P.brain !== x.subMode) P.labM.setMode(x.subMode);
        if (P && x.tabId === 'fleet' && P.consoleM && P.consoleM.setMode && x.subMode && P.fleet !== x.subMode) P.consoleM.setMode(x.subMode);
        if (x.tabId === 'alpha' && typeof V180UI !== 'undefined' && x.assetFilter) V180UI.filter = x.assetFilter;
        if (x.symbol && sel() !== x.symbol && typeof selectSym === 'function') { try { selectSym(x.symbol, true); } catch (e) { /* symbol gone */ } }
        if (x.chartTf && typeof ST !== 'undefined' && ST.tf !== x.chartTf) { ST.tf = x.chartTf; try { ensureSym(ST.sel); chartRefresh(true); } catch (e) { /* chart not built */ } for (const b of $$1('#tfBtns button')) b.classList.toggle('on', (b.dataset.v || b.dataset.tf) === x.chartTf); if (P) P.tfs.set('copilot', x.chartTf); }
        /* tab: commit the section + rail highlight now, render synchronously (the v18.2 click deferral is bypassed) */
        if (x.tabId !== tab() && document.getElementById('tab-' + x.tabId)) {
          const F = typeof V182UI !== 'undefined' ? V182UI.fast : null; if (F) F.inLater = true;
          try { showTab(x.tabId); } finally { if (F) F.inLater = false; }
          const rk = typeof V177 !== 'undefined' && V177.railOf ? V177.railOf(x.tabId) : x.tabId; document.body.dataset.x177 = rk;
          for (const b of $$1('#x177Rail [data-x177t]')) { const on = b.dataset.x177t === rk; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }
        }
        if (P && x.tabId === 'botradar' && P.pulseM) P.pulseM.paint();
        if (x.tabId === 'alpha' && typeof V180UI !== 'undefined' && V180UI.Alpha) V180UI.Alpha.paint();
        const sc = () => { try { this.scroller(x.tabId).scrollTop = x.scrollTop; } catch (e) { /* detached */ } }; sc(); requestAnimationFrame(sc); setTimeout(sc, 120);
      } finally { this.restoring = false; }
      this.restores.push({ to: V183.navKey(x), ms: performance.now() - t0 }); if (this.restores.length > 60) this.restores.shift();
      if (this.origin && V183.navSame(this.origin, x)) this.origin = null; this.paint(); return x;
    },
    step(dir) { const e = this.H.step(dir, this.snap()); if (!e) { T(dir === 'back' ? 'Nothing to go back to yet' : 'Nothing forward', 'acc'); return null; } this.steps++; return this.apply(e); },
    /* drill-down: remember where the user came from; the pill snaps straight back to it */
    drill(from) { this.capture(from); this.origin = from; this.drills++; this.paint(); },
    back() { const o = this.origin; if (!o) return null; this.capture(); return this.apply(o); },
    paint() {
      const b = $1('#x183Back'); if (!b) return; const o = this.origin, show = !!o && !(o.tabId === tab() && V183.navSame(o, this.snap()));
      if (b.hidden === show) b.hidden = !show; if (show) { const l = V183.navLabel(o); set(b, l); const t = 'Back to ' + l.slice(2) + ' (exact view, filters, timeframe, zoom and scroll) · Alt+← steps through history'; if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); } }
    },
    mount() {
      const sy = $1('#x183Sym'); if (!sy || $1('#x183Back')) return; const b = btn('x183-back mono', '', 'Back to where you drilled down from'); b.id = 'x183Back'; b.dataset.x183 = 'back'; b.hidden = true; sy.after(b);
    },
    /* wrap the switch points once (idempotent; flags copied so older wrappers never re-wrap) */
    wire() {
      if (typeof showTab === 'function' && !showTab._x1832) { const o = showTab; const w = function (name) { if (!Nav.restoring && name && name !== tab() && name !== 'crypto' && name !== 'stocks') Nav.capture(); return o.apply(this, arguments); }; Object.assign(w, o); w._x1832 = true; showTab = w; } // eslint-disable-line no-func-assign
      const F = typeof V182UI !== 'undefined' ? V182UI.fast : null; if (F && !F._x1832) { F._x1832 = true; const g = F.go; F.go = function (k) { const t = typeof V177 !== 'undefined' && V177.ENTRY[k]; if (t && t !== tab()) Nav.capture(); return g.apply(this, arguments); }; }
      const P = PU(); if (P && !P._x1832) {
        P._x1832 = true; P.pulse.panX = P.pulse.panX || 0; P.pulse.panY = P.pulse.panY || 0;
        for (const [m, cur] of [[P.pulseM, () => P.pulse.mode], [P.labM, () => P.brain], [P.consoleM, () => P.fleet]]) { if (!m || !m.setMode) continue; const o = m.setMode; m.setMode = function (k, quiet) { if (!quiet && !Nav.restoring && Nav.user() && k !== cur()) Nav.capture(); return o.apply(this, arguments); }; }
        const kr = P.keysM.run; P.keysM.run = function (k, sym) { const from = k === 'chart' && (sym || P.pulse.hover) ? Nav.snap() : null; const r = kr.apply(this, arguments); if (r && from) Nav.drill(from); return r; };
        const co = P.consoleM.open; P.consoleM.open = function () { const from = Nav.snap(), r = co.apply(this, arguments); if (from.tabId !== 'fleet') Nav.drill(from); return r; };
        /* bubble camera pan: drag the canvas (≥ 4 px), Reset View (0) re-centres zoom and pan */
        const pos = P.pulseM.pos; P.pulseM.pos = function () { const r = pos.apply(this, arguments), dx = P.pulse.panX || 0, dy = P.pulse.panY || 0; if (dx || dy) for (const b of r) { b.x += dx; b.y += dy; } return r; };
        const rs = P.pulseM.reset; P.pulseM.reset = function () { P.pulse.panX = 0; P.pulse.panY = 0; return rs.apply(this, arguments); };
      }
      const A = typeof V180UI !== 'undefined' ? V180UI.act : null; if (A && !A._x1832) { A._x1832 = true; const c0 = A.chart; A.chart = function (r) { const from = Nav.snap(), out = c0.apply(this, arguments); if (from.tabId !== 'markets') Nav.drill(from); return out; }; }
      const st = $1('#x183pStage'); if (st && !st._x1832) {
        st._x1832 = true; let d = null;
        st.addEventListener('pointerdown', (e) => { if (e.button !== 0 || !e.target.closest('#x183pCv')) return; const P2 = PU(); if (!P2) return; d = { x: e.clientX, y: e.clientY, px: P2.pulse.panX || 0, py: P2.pulse.panY || 0, moved: false }; });
        st.addEventListener('pointermove', (e) => { const P2 = PU(); if (!d || !P2 || !(e.buttons & 1)) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.moved && Math.hypot(dx, dy) < 4) return; d.moved = true; P2.pulse.panX = Math.max(-4000, Math.min(4000, d.px + dx)); P2.pulse.panY = Math.max(-4000, Math.min(4000, d.py + dy)); P2.pulseM.draw(); });
        window.addEventListener('pointerup', () => { if (d && d.moved) { st._x1832drag = Date.now(); } d = null; });
        st.addEventListener('click', (e) => { if (st._x1832drag && Date.now() - st._x1832drag < 250) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
      }
    },
    key(e) { const a = V183.navAction(e); if (!a || typing(e.target)) return false; e.preventDefault(); e.stopImmediatePropagation(); this.step(a); return true; },
  };

  /* ══ 8c. Space / middle-click slide-over chart + quick-bracket peek (zero tab switch) ══
     Over 02 Market Bubbles & Surge Pulse and 01 24/7 Alpha Recs: vault candles (SQLite WAL on the launcher) + BUY / SELL / SWAP /
     1.5× ATR bracket. Every order goes through the Lane 18 firewall first (V183PUI.risk.check) and honours PAPER | LIVE. */
  const Peek = U.peek = {
    open: false, sym: null, tf: '1m', bars: [], ms: null, serverMs: null, opens: 0, orders: 0, blocked: 0, seq: 0,
    target() {
      const t = tab(), P = PU();
      if (t === 'botradar' && P && P.pulse.mode === 'pulse') return P.pulse.hover || null;
      if (t === 'alpha' && typeof V180UI !== 'undefined' && Grid.active) { const r = V180UI.rows.get(Grid.active); return r ? r.sym : null; }
      return null;
    },
    symOf(node) {
      if (!node || !node.closest) return null; const P = PU();
      if (node.closest('#x183pCv')) return P ? P.pulse.hover : null;
      const s = node.closest('#x183pStage [data-sym], #x183pPulse [data-sym]'); if (s) return s.dataset.sym;
      const a = node.closest('#x180Feed .x183-ar, #x180Feed [data-k]'); if (a && typeof V180UI !== 'undefined') { const r = V180UI.rows.get(a.dataset.k); return r ? r.sym : null; }
      return null;
    },
    mount() {
      if ($1('#x183Peek')) return;
      const d = el('aside', 'x183-peek mono'); d.id = 'x183Peek'; d.hidden = true; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'false'); d.setAttribute('aria-label', 'Slide-over chart and quick bracket');
      const hd = el('div', 'x183-pk-h'); const sy = el('b', 'x183-pk-sym'); sy.id = 'x183PkSym'; const px = el('span', 'x183-pk-px'); px.id = 'x183PkPx'; const x = btn('x183-pk-x', '✕', 'Close (Esc or Space)'); x.dataset.x183pk = 'close'; hd.append(sy, px, x);
      const tfs = el('div', 'x183-pk-tfs'); tfs.setAttribute('role', 'radiogroup'); tfs.setAttribute('aria-label', 'Peek timeframe'); for (const v of V183.PEEK_TFS) { const b = btn('x183-pk-tf', v, 'Timeframe ' + v); b.dataset.x183pktf = v; b.setAttribute('role', 'radio'); tfs.appendChild(b); }
      const src = el('span', 'x183-pk-src'); src.id = 'x183PkSrc'; tfs.appendChild(src);
      const cv = el('canvas', 'x183-pk-cv'); cv.id = 'x183PkCv'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Peek candles');
      const lv = el('div', 'x183-pk-lv'); lv.id = 'x183PkLv';
      const ac = el('div', 'x183-pk-acts'); for (const [k, l] of V183.PEEK_ACTS) { const b = btn('x183-pk-b x183-pk-' + k, l, l + ' (Lane 18 firewall first)'); b.dataset.x183pk = k; ac.appendChild(b); }
      const nt = el('div', 'x183-pk-nt'); nt.id = 'x183PkNt';
      d.append(hd, tfs, cv, lv, ac, nt); document.body.appendChild(d);
      d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x183pktf) { this.tf = b.dataset.x183pktf; this.load(); } else if (b.dataset.x183pk === 'close') this.close(); else if (b.dataset.x183pk) this.exec(b.dataset.x183pk); });
    },
    show(sym) {
      if (!sym) return false; this.mount(); const d = $1('#x183Peek'); this.sym = sym; this.open = true; this.opens++; d.hidden = false; requestAnimationFrame(() => d.classList.add('on'));
      document.body.classList.add('x183-peeking'); set($1('#x183PkSym'), this.name(sym)); const sw = $1('#x183Peek .x183-pk-swap'); if (sw) sw.hidden = !String(sym).startsWith('oc:');
      const P = PU(), w = P && P.warmM ? P.warmM.bars(sym) : []; this.bars = this.tf === '1m' && w.length ? V183.peekScale(V183.peekBars(w), this.mark()) : []; this.draw(); this.load(); return true;
    },
    close() { const d = $1('#x183Peek'); if (!d || !this.open) return false; this.open = false; d.classList.remove('on'); d.hidden = true; document.body.classList.remove('x183-peeking'); return true; },
    name(s) { try { return s.startsWith('oc:') && typeof OC !== 'undefined' && OC.meta[s] ? OC.meta[s].s : typeof baseOf === 'function' ? baseOf(s) : s; } catch (e) { return s; } },
    async load() {
      const sym = this.sym, tf = this.tf, n = ++this.seq, t0 = performance.now(); for (const b of $$1('#x183Peek [data-x183pktf]')) { const on = b.dataset.x183pktf === tf; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); }
      let rows = null; try { const j = await api('/api/v1/candles?sym=' + encodeURIComponent(sym) + '&tf=' + tf + '&n=120', null, 2500); rows = (j.out || {}).rows || []; this.serverMs = (j.out || {}).ms; } catch (e) { rows = null; }
      if (n !== this.seq || !this.open) return; this.ms = performance.now() - t0;
      if (!rows || !rows.length) { try { rows = (getStore(sym, tf).candles || []).slice(-120); this.serverMs = null; } catch (e) { rows = []; } }
      this.bars = V183.peekScale(V183.peekBars(rows), this.mark()); this.draw();
    },
    draw() {
      const cv = $1('#x183PkCv'); if (!cv || !this.open) return; const d = DPR(), W = cv.clientWidth || 400, H = cv.clientHeight || 220;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#050608'; g.fillRect(0, 0, W, H);
      const G = V183.peekGeom(this.bars, W, H, 8);
      for (const c of G.candles) { const col = c.up ? V183.GOLD : V183.RED; g.strokeStyle = col; g.lineWidth = 1.25; g.beginPath(); g.moveTo(c.x + c.w / 2, c.yH); g.lineTo(c.x + c.w / 2, c.yL); g.stroke(); g.fillStyle = col; g.fillRect(c.x, c.top, c.w, c.h); }
      if (G.candles.length) { g.fillStyle = '#94A3B8'; g.font = '11px ui-monospace, Menlo, Consolas, monospace'; g.textAlign = 'right'; g.fillText(this.fmt(G.hi), W - 6, 18); g.fillText(this.fmt(G.lo), W - 6, H - 8); g.textAlign = 'left'; }
      if (!G.candles.length) { g.fillStyle = '#94A3B8'; g.font = '12px ui-monospace, Menlo, Consolas, monospace'; g.fillText('Loading vault candles…', 12, 22); }
      const last = this.bars.length ? this.bars[this.bars.length - 1].c : 0, mk = this.mark() || last; set($1('#x183PkPx'), mk ? (typeof V182 !== 'undefined' ? V182.px(mk, String(this.sym).startsWith('oc:') ? 'onchain' : '') : String(mk)) : '–');
      set($1('#x183PkSrc'), this.bars.length + ' bars · ' + (this.serverMs != null ? 'vault ' + (+this.serverMs).toFixed(2) + ' ms' : this.ms != null ? 'page store' : 'warming') + ' · ' + mode());
      const o = mk ? V183.peekOrder('bracket', this.sym, mk, this.atr(), { riskUsd: this.risk(), mode: mode() }) : null;
      set($1('#x183PkLv'), o && !o.err ? 'Entry ' + this.fmt(o.entry) + ' · Stop ' + this.fmt(o.stop) + ' · TP1 ' + this.fmt(o.tp1) + ' · size $' + o.usd.toFixed(0) + ' · risk $' + o.riskUsd.toFixed(2) : 'no price yet');
      set($1('#x183PkNt'), 'Lane 18 firewall guards every order · ' + (mode() === 'LIVE' ? 'LIVE: your bot via Lane 19' : 'PAPER: simulated fills') + ' · Esc / Space closes');
    },
    fmt(v) { return typeof V182 !== 'undefined' ? V182.px(v, String(this.sym).startsWith('oc:') ? 'onchain' : '') : (+v).toPrecision(6); },
    mark() { try { return typeof px === 'function' ? +px(this.sym) || 0 : 0; } catch (e) { return 0; } },
    atr() { try { return typeof V183P !== 'undefined' && this.bars.length > 2 ? V183P.atr(this.bars) : 0; } catch (e) { return 0; } },
    risk() { const P = PU(); return (P && P.bot && P.bot.riskUsd) || 100; },
    /* Lane 18 with the order's own mode: a LIVE-tagged order needs LIVE armed through both gates AND a live Gate 1 right now,
       whatever the page mode says (defence in depth: an order object can never smuggle LIVE past a PAPER page) */
    guard(o) { const P = PU(); if (!P) return { ok: false, why: ['v18.3 console not mounted'] }; let g1 = false; try { g1 = V183.gate1(Live.state()).ok; } catch (e) { g1 = false; } return P.risk.check(o, { feedAt: Date.now(), gates: { ok: o.mode !== 'LIVE' || (mode() === 'LIVE' && g1) } }); },
    /* BUY / SELL / SWAP / bracket: build → Lane 18 → PAPER account or LIVE bot (Lane 19) → SHA-256 audit chain */
    exec(kind) {
      const P = PU(), sym = this.sym; if (!P || !sym) { T('Quick orders need the v18.3 console', 'amb'); return null; }
      const last = this.bars.length ? this.bars[this.bars.length - 1].c : 0, mk = this.mark() || last, o = V183.peekOrder(kind, sym, mk, this.atr(), { riskUsd: this.risk(), mode: mode() });
      if (o.err) { T(o.err + ' (' + this.name(sym) + ')', 'amb'); return { err: o.err }; }
      const fw = this.guard(o); if (!fw.ok) { this.blocked++; T('Lane 18 blocked ' + this.name(sym) + ': ' + fw.why.join(' · '), 'amb'); return { blocked: fw.why }; }
      if (o.mode === 'LIVE') {
        const id = 'peek-' + Date.now().toString(36); api('/api/lane19/order', { id, sym, side: o.side, usd: Math.round(o.usd), type: o.type, mode: 'LIVE', stop: o.stop, tp1: o.tp1, verdict: 'fw-ok' }).catch(() => {});
        if (o.type === 'BRACKET') api('/api/v1/brackets', { op: 'add', id, sym, side: o.side === 'buy' ? 'long' : 'short', stop: o.stop, tp1: o.tp1, qty: o.usd / mk }).catch(() => {});
      } else {
        try {
          if (o.side === 'sell') { const p = typeof ACC !== 'undefined' && ACC.pos ? ACC.pos[sym] : null; if (!p || !(p.qty > 0)) { T('No paper long in ' + this.name(sym) + ' to sell: BUY or the 1.5× ATR bracket first', 'amb'); return { err: 'no position' }; } const t = ACC.sell(sym, mk, p.qty, Date.now(), { reason: 'Peek SELL', src: 'peek' }); if (t && typeof tradeToast === 'function') tradeToast(t, 'Paper account'); }
          else { const t = ACC.buy(sym, mk, o.usd, Date.now(), o.type === 'MARKET' && kind !== 'swap' ? { reason: 'Peek BUY', src: 'peek' } : { slPx: o.stop, tpPx: o.tp1, reason: 'Peek ' + (kind === 'swap' ? 'SWAP' : '1.5× ATR bracket'), src: 'peek' }); if (t && typeof tradeToast === 'function') tradeToast(t, 'Paper account'); }
        } catch (e) { T('Paper order failed: ' + e.message, 'amb'); return { err: e.message }; }
      }
      this.orders++; P.risk.audit('PEEK_' + o.type, { sym, side: o.side, entry: mk, stop: o.stop, tp1: o.tp1, usd: Math.round(o.usd) });
      T(o.mode + ' ' + o.type.toLowerCase() + ' ' + o.side.toUpperCase() + ' ' + this.name(sym) + (o.type !== 'MARKET' ? ' · stop ' + this.fmt(o.stop) + ' · TP1 ' + this.fmt(o.tp1) : ''), 'acc'); return o;
    },
    key(e) {
      const a = V183.peekKey(e, typing(e.target), this.open, !this.open && !!this.target()); if (!a) return false;
      e.preventDefault(); e.stopImmediatePropagation(); if (a === 'close') this.close(); else this.show(this.target()); return true;
    },
    bind() {
      if (document._x1832pk) return; document._x1832pk = true;
      document.addEventListener('mousedown', (e) => { if (e.button === 1 && this.symOf(e.target)) e.preventDefault(); /* no autoscroll over peekable rows */ if (e.button === 3 || e.button === 4) e.preventDefault(); }, true);
      document.addEventListener('auxclick', (e) => { if (e.button === 1) { const s = this.symOf(e.target); if (s) { e.preventDefault(); e.stopImmediatePropagation(); this.show(s); } } else if (e.button === 3 || e.button === 4) e.preventDefault(); }, true);
      document.addEventListener('mouseup', (e) => { if (e.button === 3 || e.button === 4) Nav.key(e); }, true);
      window.addEventListener('resize', () => { if (this.open) this.draw(); });
    },
  };

  /* ══ 9. stale service workers off, idle tracking, per-second tick ══ */
  const sw = () => { try { if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) navigator.serviceWorker.getRegistrations().then((rs) => { for (const r of rs) r.unregister().then((ok) => { if (ok) U.swGone++; }); }).catch(() => {}); } catch (e) { /* no SW API */ } };
  const lanePoll = async () => { try { const j = await api('/api/fast', null, 1500), ms = (j.lanes || []).map((l) => +l.p50 || +l.callP50 || 0).filter((x) => x > 0).sort((a, b) => a - b); U.laneMs = ms.length ? ms[ms.length >> 1] : null; } catch (e) { U.laneMs = null; } };
  const tick = () => {
    try { Head.mount(); Head.paint(); Reactor.mount(); Labels.wrap(); Terms.wrapPalette(); TF.bind(); Tape.mount(); RadarTf.mount(); Bub.mount(); Grid.wrap(); Grid.bind(); Grid.header(); Ledger.mount(); Nav.mount(); Nav.wire(); Peek.bind(); if (tab() === 'port') { Ledger.paint(); Ledger.evo(); } Dock.paint(); if (tab() === 'brain') Reactor.start(); else Reactor.stop(); } catch (e) { console.warn('v183', e); }
  };
  U.start = () => {
    if (U.mounted) return; U.mounted = true; document.body.classList.add('x183');
    U.autoScan = load('autoScan', true); U.strat = Object.assign(U.strat, load('strat', {})); U.tf = Object.assign(U.tf, load('tf', {}));
    sw(); tick(); Live.poll(true).then(() => Dock.paint()); lanePoll();
    for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) document.addEventListener(ev, () => { U.idleAt = Date.now(); }, { passive: true, capture: true });
    window.addEventListener('keydown', (e) => {
      if (Nav.key(e) || Peek.key(e)) return;
      if (Grid.key(e)) return;
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.key === '0' && Bub.engines().some((E) => E.cv && E.cv.offsetParent)) { e.preventDefault(); Bub.reset(); }
    }, true);
    /* the v18.0 Alpha refresh honours Auto-Scan */
    const A = typeof V180UI !== 'undefined' ? V180UI.Alpha : null; if (A && !A._x183r) { A._x183r = true; const r0 = A.refresh; A.refresh = function (force) { if (!force && !U.autoScan) return Promise.resolve(); return r0.apply(this, arguments); }; }
    setInterval(tick, 1000); setInterval(() => Live.poll(false).then(() => Dock.paint()), 5000); setInterval(lanePoll, 4000);
  };
  U.Head = Head; U.Reactor = Reactor; U.Dock = Dock; U.TF = TF; U.Tape = Tape; U.Bub = Bub; U.Grid = Grid; U.Ledger = Ledger; U.Live = Live; U.Modal = Modal; U.Terms = Terms; U.Labels = Labels; U.Nav = Nav; U.Peek = Peek;
  return U;
})();
if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof boot === 'function') { const _b183 = boot; boot = async function () { await _b183.apply(this, arguments); try { V183UI.start(); } catch (e) { console.warn('v183 init', e); } }; }
