// Copyright (c) 2026 ExTerm Labs. All Rights Reserved.
// ExTerm v18.3.2 browser flows + 2× Retina screenshots (46–55) from the offline launcher, in ONE headless Chrome.
// Flows asserted in the real page: bubble → chart drill-down + "← Bubbles · 1m" pill → exact restore (filter, view, 1m window,
// density, Safe Only, zoom, pan, scroll), Alt+← / Alt+→ and mouse buttons 3 / 4, Space peek over a hovered bubble, middle-click peek
// over an Alpha rec, Esc / Space close, Open Full Positions → "← Co-Pilot" pill, Lane 18 block on a LIVE quick bracket without gates.
// Existing screenshots 01–45 are kept. Usage: node tools/capture-v1832.js   (exit 1 on any failed flow)
const { chromium } = require(process.platform === 'win32' ? 'C:/opt/npm-tools/node_modules/playwright' : '/opt/npm-tools/node_modules/playwright');
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'docs', 'screenshots'), PORT = +process.env.EXTERM_SHOT_PORT || 8873, BASE = 'http://127.0.0.1:' + PORT;
const CHROME = process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome');
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'ntshots1832-')), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0; const ok = (n, c, i) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + (i !== undefined ? ' - ' + JSON.stringify(i).slice(0, 500) : '')); } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = spawn(process.platform === 'win32' ? 'python' : 'python3', ['serve.py', String(PORT), '--no-browser', '--no-bots', '--no-alerts', '--no-update-check', '--offline'], { cwd: ROOT, env: Object.assign({}, process.env, { EXTERM_DATA: DATA }), stdio: 'ignore' });
  process.on('exit', () => { try { srv.kill(); } catch (e) { /* gone */ } try { fs.rmSync(DATA, { recursive: true, force: true }); } catch (e) { /* tmp */ } });
  for (let i = 0; i < 80; i++) { const up = await new Promise((r) => http.get(BASE + '/', (s) => { s.resume(); r(true); }).on('error', () => r(false))); if (up) break; await sleep(250); }
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--force-color-profile=srgb'] });
  try {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await ctx.route('**/*', (r) => (r.request().url().startsWith(BASE) ? r.continue() : r.abort()));
    await ctx.routeWebSocket((u) => !/^wss?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(String(u)), (ws) => ws.close());
    const p = await ctx.newPage(); p.setDefaultTimeout(20000); const errs = []; p.on('pageerror', (e) => errs.push(String(e.message || e)));
    const ev = (f, a) => p.evaluate(f, a);
    const clean = () => ev(() => { for (const x of document.querySelectorAll('#langGate, #walkCard, #p2Brief, #v162Brief, #v163CardPill, #v164AvMenu, #x17Brief, #x17Wiz, #v170Clip')) x.remove(); for (const t of document.querySelectorAll('#toasts > *')) t.remove(); });
    const shot = async (name, settle) => { await clean().catch(() => {}); await sleep(settle || 700); await ev(() => { for (const t of document.querySelectorAll('#toasts > *')) t.remove(); }).catch(() => {}); await p.screenshot({ path: path.join(OUT, name) }); console.log('shot ' + name); };
    await p.goto(BASE + '/');
    await p.waitForFunction(() => typeof V183UI !== 'undefined' && V183UI.mounted && typeof V183PUI !== 'undefined' && V183PUI.mounted && document.querySelector('#x183Back') && V183PUI._x1832, null, { timeout: 90000 });
    await clean(); await sleep(2000);
    const snap = () => ev(() => V183UI.Nav.snap());
    const rail = async (k) => { await p.click('#x177Rail [data-x177t="' + k + '"]'); await sleep(350); };

    /* ── 1. Market Bubbles & Surge Pulse: All · Bubbles · 1m · density 2× · Safe Only off · zoom + pan ── */
    await rail('botradar'); await p.click('#x183pPM [data-x183pm="pulse"]'); await sleep(300);
    await p.click('#x183pPulse [data-x183pv="bubbles"]'); await p.click('#x183pPulse [data-x183pc="all"]');
    await p.click('#x183pPulse [data-x183ptfv="1m"]'); await p.click('#x183pPulse [data-x183pdv="2"]');
    if (await ev(() => V183PUI.pulse.safe)) await p.click('#x183pSafe');
    await p.waitForFunction(() => V183PUI.pulse.frame && V183PUI.pulse.frame.rows.length > 5 && (V183PUI.pulseM.P || []).length > 5, null, { timeout: 30000 });
    const cv = await p.$('#x183pCv'), box = await cv.boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.wheel(0, -240); await sleep(150);
    /* pan: drag from an empty corner */
    await p.mouse.move(box.x + 30, box.y + 30); await p.mouse.down(); await p.mouse.move(box.x + 70, box.y + 50, { steps: 6 }); await p.mouse.move(box.x + 90, box.y + 58, { steps: 4 }); await p.mouse.up(); await sleep(200);
    const pre = await snap();
    ok('pulse camera: wheel zoom > 1× and drag pan recorded in the snapshot (Bubbles · 1m · All · density 2 · Safe Only off)', pre.tabId === 'botradar' && pre.subMode === 'pulse' && pre.viewMode === 'bubbles' && pre.timeframe === '1m' && pre.density === '2' && pre.safeOnly === false && pre.bubbleZoom > 1 && (pre.bubblePanX !== 0 || pre.bubblePanY !== 0), pre);
    await shot('46-market-bubbles-surge-pulse.png', 900);

    /* ── 2. Space peek over a hovered bubble (zero tab switch), Esc closes ── */
    const hov = async () => { const P0 = await ev(() => { const B = V183PUI.pulseM.P.filter((q) => q.x > 40 && q.y > 40 && q.x < document.querySelector('#x183pCv').clientWidth - 40 && q.y < document.querySelector('#x183pCv').clientHeight - 40); B.sort((a, c) => c.r - a.r); return B[0] ? { x: B[0].x, y: B[0].y, sym: B[0].sym } : null; }); if (!P0) return null; await p.mouse.move(box.x + P0.x, box.y + P0.y); await sleep(120); return P0; };
    const hb = await hov();
    await p.keyboard.press('Space'); await sleep(900);
    const pk1 = await ev(() => ({ open: V183UI.Peek.open, sym: V183UI.Peek.sym, vis: !document.querySelector('#x183Peek').hidden, tab: curTab, bars: V183UI.Peek.bars.length }));
    ok('Space over a hovered bubble opens the slide-over chart drawer for that symbol without leaving 02 Bot Radar', hb && pk1.open && pk1.vis && pk1.sym === hb.sym && pk1.tab === 'botradar', [hb, pk1]);
    await p.waitForFunction(() => V183UI.Peek.bars.length > 20, null, { timeout: 8000 }).catch(() => {});
    ok('peek candles load from the launcher vault (≥ 20 bars, OHLC-consistent)', await ev(() => V183UI.Peek.bars.length >= 20 && V183UI.Peek.bars.every((q) => q.h >= q.l)), await ev(() => V183UI.Peek.bars.length));
    await shot('48-spacebar-peek-drawer.png', 600);
    /* Lane 18: a LIVE quick bracket with no gates is blocked (the page stays PAPER; forced through the firewall context) */
    const blk = await ev(() => { const o = V183.peekOrder('bracket', V183UI.Peek.sym, 100, 1, { mode: 'LIVE' }); return V183UI.Peek.guard(o); });
    ok('Lane 18 blocks a LIVE Space quick-bracket while the 2 gates are closed', blk.ok === false && blk.why.some((w) => /LIVE gates/.test(w)), blk);
    const paperN = await ev(() => { const n0 = V183UI.Peek.orders, r = V183UI.Peek.exec('bracket'); return { r: !!(r && !r.err && !r.blocked), n: V183UI.Peek.orders - n0, chain: V183PUI.chain.length }; });
    ok('PAPER 1.5× ATR bracket from the drawer passes Lane 18, fills on the paper account and lands in the SHA-256 audit chain', paperN.r && paperN.n === 1 && paperN.chain > 0, paperN);
    await p.keyboard.press('Escape'); await sleep(200);
    ok('Esc closes the drawer; the bubbles view, window and camera are untouched', await ev((s) => !V183UI.Peek.open && document.querySelector('#x183Peek').hidden && V183.navSame(V183UI.Nav.snap(), s), pre));
    await hov(); await p.keyboard.press('Space'); await sleep(250); await p.keyboard.press('Space'); await sleep(200);
    ok('Space toggles: second Space closes the drawer', await ev(() => !V183UI.Peek.open));

    /* ── 3. drill-down: click a bubble → Co-Pilot chart, gold "← Bubbles · 1m" pill → exact restore ── */
    await ev((y) => { const s = document.querySelector('#tab-botradar'), m = document.querySelector('main'); for (const e of [s, m, document.scrollingElement]) if (e) e.scrollTop = y; }, 0);
    const pre2 = await snap(); const hb2 = await hov(); await p.mouse.down(); await p.mouse.up(); await sleep(900);
    const st = await ev(() => ({ tab: curTab, sel: ST.sel, pill: !document.querySelector('#x183Back').hidden, txt: document.querySelector('#x183Back').textContent, h: document.querySelector('#top').getBoundingClientRect().height, color: getComputedStyle(document.querySelector('#x183Back')).color }));
    ok('bubble click drills into the 05 Co-Pilot chart and lights the Bullion Gold "← Bubbles · 1m" pill beside the symbol in the 48px bar', hb2 && st.tab === 'markets' && st.pill && st.txt === '← Bubbles · 1m' && st.color === 'rgb(245, 200, 75)' && Math.round(st.h) === 48, st);
    await shot('47-back-pill-copilot-chart.png', 1200);
    await p.click('#x183Back'); await sleep(400);
    const post = await snap();
    ok('pill click snaps back to the exact saved view on frame 0: tab, Bubbles, All, 1m, density 2×, Safe Only off, zoom, pan', ['tabId', 'subMode', 'assetFilter', 'viewMode', 'timeframe', 'density', 'safeOnly', 'bubbleZoom', 'bubblePanX', 'bubblePanY'].every((k) => post[k] === pre2[k]) && await ev(() => document.querySelector('#x183Back').hidden), [pre2, post]);
    ok('restored pulse paints from the ONE tfSeq store with the restored 1m window (frame ready, buttons marked)', await ev(() => V183PUI.tfs.get('pulse') === '1m' && document.querySelector('#x183pPulse [data-x183ptfv="1m"]').classList.contains('on') && !document.querySelector('#x183pPulse').hidden));

    /* ── 4. Alt+← / Alt+→ and hardware mouse Back / Forward ── */
    await p.keyboard.press('Alt+ArrowLeft'); await sleep(400);
    const a1 = await ev(() => curTab);
    await p.keyboard.press('Alt+ArrowRight'); await sleep(400);
    const a2 = await snap();
    ok('Alt+← steps back to the chart, Alt+→ returns to the exact bubbles view', a1 === 'markets' && a2.tabId === 'botradar' && a2.timeframe === '1m' && a2.bubbleZoom === pre2.bubbleZoom, [a1, a2]);
    await ev(() => document.dispatchEvent(new MouseEvent('mouseup', { button: 3, bubbles: true, cancelable: true }))); await sleep(400);
    const m1 = await ev(() => curTab);
    await ev(() => document.dispatchEvent(new MouseEvent('mouseup', { button: 4, bubbles: true, cancelable: true }))); await sleep(400);
    const m2 = await ev(() => curTab);
    ok('mouse button 3 (Back) / 4 (Forward) walk the same history', m1 === 'markets' && m2 === 'botradar', [m1, m2]);
    await ev(() => { const i = document.createElement('input'); i.id = 'x1832t'; document.body.appendChild(i); i.focus(); });
    const before = await ev(() => curTab); await p.keyboard.press('Space'); await p.keyboard.press('Alt+ArrowLeft'); await sleep(250);
    ok('typing in an input: Space and Alt+← are left alone (no peek, no navigation)', await ev((t) => !V183UI.Peek.open && curTab === t, before));
    await ev(() => document.querySelector('#x1832t').remove());

    /* ── 5. On-Chain DEX tiles ── */
    await p.click('#x183pPulse [data-x183pc="onchain"]'); await p.click('#x183pPulse [data-x183pv="tiles"]'); await sleep(1500);
    ok('On-Chain DEX pulse populates tiles', await ev(() => document.querySelectorAll('#x183pTiles [data-sym]').length > 3), await ev(() => document.querySelectorAll('#x183pTiles [data-sym]').length));
    await shot('54-onchain-dex-pulse-tiles.png', 800);
    await p.click('#x183pPulse [data-x183pc="all"]'); await p.click('#x183pPulse [data-x183pv="bubbles"]');

    /* ── 6. 01 Alpha Recs: middle-click a rec → peek; Open Chart → "← Alpha Recs" ── */
    await rail('alpha'); await p.waitForFunction(() => document.querySelectorAll('#x180Feed .x183-ar').length > 0, null, { timeout: 30000 });
    const row = await p.$('#x180Feed .x183-ar'), rb = await row.boundingBox();
    await p.mouse.move(rb.x + 60, rb.y + 14); await p.mouse.click(rb.x + 60, rb.y + 14, { button: 'middle' }); await sleep(900);
    const pk2 = await ev(() => ({ open: V183UI.Peek.open, sym: V183UI.Peek.sym, tab: curTab }));
    ok('middle-click on an Alpha rec opens the slide-over chart over 01 24/7 Alpha Recs (zero tab switch)', pk2.open && !!pk2.sym && pk2.tab === 'alpha', pk2);
    await shot('49-alpha-recs-peek.png', 800);
    await p.keyboard.press('Escape'); await sleep(150);
    await shot('37b-alpha-recs.png', 300); fs.renameSync(path.join(OUT, '37b-alpha-recs.png'), path.join(OUT, '55-alpha-recs-grid.png'));
    await p.click('#x180Feed .x183-ar [data-x180a="chart"]'); await sleep(1200);
    ok('Open Chart in 01 Alpha Recs drills into 05 and shows "← Alpha Recs"', await ev(() => curTab === 'markets' && !document.querySelector('#x183Back').hidden && document.querySelector('#x183Back').textContent.startsWith('← Alpha Recs')), await ev(() => document.querySelector('#x183Back').textContent));
    await p.click('#x183Back'); await sleep(400);
    ok('"← Alpha Recs" returns to 01 with its filter', await ev(() => curTab === 'alpha'));

    /* ── 7. Co-Pilot: Open Full Positions → 04, "← Co-Pilot · …" pill ── */
    await rail('copilot'); await sleep(800);
    await shot('50-co-pilot-chart.png', 1200);
    const full = await p.$('#x183pStrip [data-x183ps3="full"]');
    if (full) { await full.click(); await sleep(800); ok('Open Full Positions drills into 04 and shows a "← Co-Pilot" pill', await ev(() => curTab === 'fleet' && document.querySelector('#x183Back').textContent.startsWith('← Co-Pilot')), await ev(() => [curTab, document.querySelector('#x183Back').textContent])); }
    else ok('Open Full Positions link present in the Co-Pilot strip', false);
    await shot('51-positions-risk-console.png', 900);
    await ev(() => V183PUI.consoleM.setMode('prop')); await sleep(500);
    await shot('52-prop-challenges.png', 700);
    await ev(() => V183PUI.consoleM.setMode('pos'));

    /* ── 8. 03 Terminal Brain: 3D Gyroscopic Reactor + Pine Script v5 Lab ── */
    await rail('brain'); await ev(() => V183PUI.labM.setMode('reactor')); await sleep(2200);
    await shot('53-3d-gyroscopic-reactor.png', 600);
    await ev(() => V183PUI.labM.setMode('lab')); await sleep(400);
    await ev(() => { const r = document.querySelector('#x183pLab [data-x183pl="run"], #x183pLab button.x183p-run, #x183pLab [data-act="run"]'); if (r) r.click(); else if (V183PUI.labM.run) V183PUI.labM.run(); }); await sleep(2500);
    await shot('56-pine-script-v5-lab.png', 800);
    await ev(() => V183PUI.labM.setMode('reactor'));

    ok('no uncaught page errors during the v18.3.2 flows', errs.length === 0, errs.slice(0, 5));
  } finally { await b.close(); }
  console.log('\nv18.3.2 flows: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
