#!/usr/bin/env node
/**
 * Tier-1 Automated Hard-Gate Verification Suite for Yonglian Park 2026 (Adversarial Museum-Grade Edition)
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { Park } from '../web/src/spatial.mjs';
import { server } from '../web/server.mjs';

const PW_PATH = '/home/wang/.npm/_npx/e41f203b7505f1fb/node_modules/playwright';
const require = createRequire(PW_PATH + '/index.js');
const { chromium } = require(PW_PATH);

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'web/public');
const OUT_DIR = path.join(ROOT, 'renders/2026_realtime');
const CONTRACT = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data/park_spatial_contract.json'), 'utf8'));

const HD_AERIAL_VIEWS = CONTRACT.aerial_cameras;

async function viewport(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.waitForFunction(([w, h]) => {
    const { width, height } = window.__YONGLIAN_APP__.getPerfMetrics();
    return width === w && height === h;
  }, [width, height], { timeout: 12000 });
  const frame = await page.evaluate(() => window.__YONGLIAN_APP__.getPerfMetrics().frame);
  await page.waitForFunction((n) => window.__YONGLIAN_APP__.getPerfMetrics().frame >= n + 3, frame);
}

function strollerAudit() {
  const park = new Park(CONTRACT);
  const stops = CONTRACT.pois.filter(p => p.is_public);
  const failed = stops.filter(p => {
    const route = park.route('GATE_WEST', [p.id], 'stroller');
    return !route || route.edges.some(e => !e.stroller_ok || e.retreat || e.bridge_id === 'BR_01_WHITE_ARCH');
  }).map(p => p.id);
  return { total: stops.length, reached: stops.length - failed.length, failed };
}

async function measureEngineFps(page, durationMs = 3200) {
  return page.evaluate(async (ms) => {
    const app = window.__YONGLIAN_APP__;
    const m0 = app.getPerfMetrics();
    const frameTimes = [];
    let last = performance.now();
    const t0 = last;
    await new Promise((resolve) => {
      function step(now) {
        frameTimes.push(now - last);
        last = now;
        if (now - t0 < ms) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
    const t1 = performance.now();
    const m1 = app.getPerfMetrics();
    const elapsed = (t1 - t0) / 1000;
    const engineFrames = (m1.frame ?? 0) - (m0.frame ?? 0);
    const engineFps = +(engineFrames / elapsed).toFixed(2);
    const sorted = frameTimes.slice(1).sort((a, b) => a - b);
    const p95Ms = sorted.length ? +sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))].toFixed(2) : 0;
    return { measuredFps: engineFps, engineFrames, p95Ms, elapsed: +elapsed.toFixed(2), enginePerf: m1 };
  }, durationMs);
}

async function waitSettled(page, timeout = 12000) {
  await page.waitForFunction(() => {
    const st = window.__YONGLIAN_APP__?.getState?.();
    return !!(st && st.ready && !st.transitioning);
  }, null, { timeout });
}

async function main() {
  const tag = process.argv[2] || 'M3';
  const shotDir = path.join(OUT_DIR, tag);
  fs.mkdirSync(shotDir, { recursive: true });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/`;
  console.log(`[GateCheck ${tag}] Local engine server started at ${baseUrl}`);

  const browser = await chromium.launch({
    executablePath: '/opt/google/chrome/google-chrome',
    headless: true,
    args: [
      '--no-sandbox',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-gpu-rasterization',
      '--use-gl=angle',
      '--use-angle=gl-egl',
      '--window-size=1920,1080',
    ],
  });

  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  async function capture(name) {
    const img = await page.screenshot({ type: 'png' });
    const perf = await page.evaluate(() => window.__YONGLIAN_APP__.getPerfMetrics());
    const width = name.startsWith('AERIAL_') ? 1600 : 1920;
    const height = name.startsWith('AERIAL_') ? 1200 : 1080;
    if (img.readUInt32BE(16) !== width || img.readUInt32BE(20) !== height ||
        img.length < 20000 || perf.errors.length || perf.fallback.length) {
      throw new Error('Invalid screenshot ' + name + ' bytes=' + img.length + ' ' + JSON.stringify(perf));
    }
    fs.writeFileSync(path.join(shotDir, name), img);
  }
  const consoleErrors = [];
  const pageErrors = [];
  const externalRequests = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('requestfailed', (req) => {
    if (!req.url().includes('favicon')) failedRequests.push(`${req.url()} -> ${req.failure()?.errorText}`);
  });
  await page.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith(baseUrl) || /^(blob:|data:)/.test(u)) return route.continue();
    externalRequests.push(u);
    return route.abort();
  });

  await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForFunction(() => window.__YONGLIAN_APP__?.getState?.()?.ready === true, null, { timeout: 90000 });
  await waitSettled(page);
  await page.waitForTimeout(1600);

  await capture('00_ui_overview.png');

  // 1. Capture all 8 Calibrated Benchmark Cameras + 6 Ultra-HD Aerial Verification Views in Clean 3D Mode
  await page.evaluate(() => window.__YONGLIAN_APP__?.setCleanUI?.(true));
  await page.waitForTimeout(300);

  if (HD_AERIAL_VIEWS.length !== 6) throw new Error('Expected six aerial cameras');
  await viewport(page, 1600, 1200);
  for (const hv of HD_AERIAL_VIEWS) {
    await page.evaluate((v) => window.__YONGLIAN_APP__.setCameraPose(v.eye, v.look, v.fov), hv);
    await waitSettled(page);
    await page.waitForTimeout(700);
    await capture(`${hv.id}.png`);
  }

  await viewport(page, 1920, 1080);
  for (const cam of CONTRACT.benchmark_cameras) {
    await page.evaluate((c) => window.__YONGLIAN_APP__.setCameraPose(c.three_eye, c.three_look, c.fov_deg), cam);
    await waitSettled(page);
    await page.waitForTimeout(750);
    await capture(`${cam.id}.png`);
  }

  // 4 Jiangnan Weather Presets
  for (const w of ['day', 'sunset', 'rain', 'night']) {
    const view = CONTRACT.benchmark_cameras[w === 'rain' || w === 'night' ? 5 : 0];
    // Leave a strip of uncovered paving in both street weather shots.
    const cam = (w === 'rain' || w === 'night')
      ? { ...view, three_eye: view.three_eye.map((x, i) => i === 1 ? x : x + (x - view.three_look[i]) * 0.23) }
      : view;
    await page.evaluate(({ w, cam }) => {
      const app = window.__YONGLIAN_APP__;
      app.setWeather(w);
      app.setCameraPose(cam.three_eye, cam.three_look, cam.fov_deg);
    }, { w, cam });
    await page.waitForTimeout(1900);
    await capture(`weather_${w}.png`);
    if (w === 'rain') {
      const room = CONTRACT.walkin_interiors.find(r => r.id === 'S01');
      const door = CONTRACT.nav_graph.nodes.WORKSHOP_TOFU_DOOR.three;
      const [cx, , cz] = room.three_pos;
      const len = Math.hypot(door[0] - cx, door[2] - cz);
      const dx = (door[0] - cx) / len, dz = (door[2] - cz) / len;
      const eye = [cx + 1.2 * dx - 0.78 * dz, 2.17, cz + 1.2 * dz + 0.78 * dx];
      const look = [cx + 9 * dx, 1.87, cz + 9 * dz];
      await page.evaluate(([e, l]) => window.__YONGLIAN_APP__.setCameraPose(e, l, 61), [eye, look]);
      await waitSettled(page);
      await page.waitForTimeout(1500);
      await capture('weather_rain_indoor_window.png');
    }
  }

  await page.evaluate((cam) => {
    const app = window.__YONGLIAN_APP__;
    app.setWeather('night');
    app.setCameraPose(cam.three_eye, cam.three_look, cam.fov_deg);
  }, CONTRACT.benchmark_cameras[2]);
  await page.waitForTimeout(1400);
  await capture('weather_night_park_overview.png');

  await page.evaluate(() => {
    window.__YONGLIAN_APP__.setWeather('day');
    window.__YONGLIAN_APP__.setCleanUI(false);
  });
  await page.waitForTimeout(500);

  if (process.argv.includes('--captures-only')) {
    await browser.close();
    server.closeAllConnections?.();
    server.close();
    if (consoleErrors.length || pageErrors.length) throw Error(JSON.stringify({ consoleErrors, pageErrors }));
    console.log('Static captures complete. No gate report written.');
    return;
  }

  // 2. Multi-Angle Real Engine-Frame 1920x1080 FPS Sampling (continuous 4.2s walk on North Gate!)
  const perfSamples = {};

  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.teleportToNode('GATE_NORTH');
    app.setViewMode('fp');
    app.navigateToPOI('F03', 'balanced');
  });
  await page.waitForTimeout(800);
  perfSamples.northGateFullParkWalk = await measureEngineFps(page, 4200);
  await page.keyboard.press('w');

  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.teleportToNode('COW_CENTER');
    app.setViewMode('fp');
  });
  await page.waitForTimeout(500);
  perfSamples.cowIslandFirstPerson = await measureEngineFps(page, 2400);

  await page.evaluate((c) => {
    window.__YONGLIAN_APP__.setCameraPose(c.three_eye, c.three_look, c.fov_deg);
  }, CONTRACT.benchmark_cameras[4]);
  await page.waitForTimeout(500);
  perfSamples.workshopCanalAerial = await measureEngineFps(page, 2400);

  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.teleportToNode('WORKSHOP_TOFU_INDOOR');
    app.setViewMode('fp');
  });
  await page.waitForTimeout(600);
  perfSamples.tofuWorkshopIndoor = await measureEngineFps(page, 2200);

  // 3. Adversarial Logic, West Gate Stroller, Mid-Bridge Dynamic Closure & Spoken Child Height Checks
  const logicChecks = await page.evaluate(async () => {
    const app = window.__YONGLIAN_APP__;
    const out = {};

    out.logisticsBlocked = ['S07', 'P20', 'C06'].every((id) => app.teleportToPOI(id) === false);

    // Bridge crown elevation & dual-view continuity
    app.teleportToNode('BR_01_WHITE_ARCH_CROWN');
    app.setViewMode('fp');
    await new Promise((r) => setTimeout(r, 300));
    const beforeSwitch = app.getState();
    app.setViewMode('god');
    while (app.getState().transitioning) await new Promise((r) => setTimeout(r, 80));
    app.setViewMode('fp');
    while (app.getState().transitioning) await new Promise((r) => setTimeout(r, 80));
    const afterSwitch = app.getState();

    out.viewContinuityDeltaM = +(Math.hypot(
      beforeSwitch.position[0] - afterSwitch.position[0],
      beforeSwitch.position[2] - afterSwitch.position[2]
    )).toFixed(4);
    out.bridgeCrownFootY = +beforeSwitch.position[1].toFixed(3);
    out.bridgeCrownEyeY = +(beforeSwitch.position[1] + beforeSwitch.eyeHeight).toFixed(3);

    // West Gate Stroller reachability (must reach S01 Tofu Workshop without steep bridges!)
    app.teleportToNode('GATE_WEST');
    const westStrollerRoute = app.navigateToPOI('S01', 'stroller');
    out.westGateStrollerOk = !!(westStrollerRoute && westStrollerRoute.maxSlope <= 8.5 && !westStrollerRoute.bridges.includes('BR_01_WHITE_ARCH'));

    // Mid-bridge dynamic closure while walking across BR_01_WHITE_ARCH (must retreat to nearer bank & keep moving!)
    app.setBridgeClosed('BR_01_WHITE_ARCH', false);
    app.teleportToNode('BR_01_WHITE_ARCH_B');
    app.setViewMode('fp');
    app.navigateToPOI('F03', 'balanced');
    await new Promise((r) => setTimeout(r, 1100)); // Walk partway up east stairs onto bridge span
    const midPosBefore = app.getState().position;
    app.setBridgeClosed('BR_01_WHITE_ARCH', true);
    await new Promise((r) => setTimeout(r, 1400)); // Must actively retreat toward BR_01_WHITE_ARCH_B, NOT freeze!
    const midPosAfter = app.getState().position;
    out.midBridgeRetreatMovedM = +Math.hypot(midPosAfter[0] - midPosBefore[0], midPosAfter[2] - midPosBefore[2]).toFixed(3);
    app.setBridgeClosed('BR_01_WHITE_ARCH', false);

    // Spoken child height adversarial test: "2大2小，孩子身高1米1和1米5，预算120元"
    app.teleportToNode('GATE_NORTH');
    const mixedHeightPlan = await app.planWithAI('2大2小，孩子身高1米1和1米5，预算120元，玩2小时');
    out.mixedHeightGateMin = mixedHeightPlan?.gateMin ?? 0;
    out.mixedHeightRejected120 = (mixedHeightPlan?.gateMin > 120) || (mixedHeightPlan?.stops?.length === 0) || (mixedHeightPlan?.warnings?.length > 0);

    // Standard family AI budget + stroller itinerary from GATE_NORTH
    const aiPlan = await app.planWithAI('两大一小带5岁孩子，预算150元以内，玩3小时，推婴儿车不想爬陡桥');
    while (app.getState().transitioning) await new Promise((r) => setTimeout(r, 80));
    out.aiPlan = {
      stops: aiPlan?.stops ?? [],
      conditional: aiPlan?.conditional,
      costMin: aiPlan?.costMin,
      costMax: aiPlan?.costMax,
      gateMin: aiPlan?.gateMin,
      gateMax: aiPlan?.gateMax,
      bridges: aiPlan?.route?.bridges ?? [],
      maxSlope: aiPlan?.route?.maxSlope ?? null,
      solverMs: aiPlan?.solverMs ?? null,
      warnings: aiPlan?.warnings ?? [],
    };
    return out;
  });
  await waitSettled(page);
  await page.waitForTimeout(450);
  await capture('08_c_role_ai_planner.png');

  // 4. B-End Operations Dispatch Sandbox (test overload on closure, then 6-class stagger all <= capacity_warn!)
  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.setRole('B');
    app.setBridgeClosed('BR_01_WHITE_ARCH', true);
  });
  await waitSettled(page);
  await page.waitForTimeout(500);
  const opsUnstaggered = await page.evaluate(() => window.__YONGLIAN_APP__.getState());
  await page.click('[data-action="school"]');
  await waitSettled(page);
  await page.waitForTimeout(700);
  const opsStaggered = await page.evaluate(() => window.__YONGLIAN_APP__.getState());
  logicChecks.opsState = {
    role: opsStaggered.role,
    transitioning: opsStaggered.transitioning,
    closedBridges: opsStaggered.closedBridges,
    unstaggeredExecutable: opsUnstaggered.executable,
    staggeredExecutable: opsStaggered.executable,
    operations: opsStaggered.operations,
  };
  await capture('09_b_role_ops_dispatch.png');

  // 5. True Browser Offline Mode
  await context.setOffline(true);
  const offlineCheck = await page.evaluate(async () => {
    const app = window.__YONGLIAN_APP__;
    app.setRole('C');
    app.setBridgeClosed('BR_01_WHITE_ARCH', false);
    app.teleportToNode('GATE_NORTH');
    const res = await app.planWithAI('带老人避晒清凉漫游2小时，想去传统豆腐坊看石磨豆花');
    return {
      offlineSuccess: !!(res && res.route && res.stops?.length >= 2),
      stopCount: res?.stops?.length ?? 0,
      stops: res?.stops ?? [],
      solverMs: res?.solverMs ?? null,
    };
  });
  await context.setOffline(false);

  // 6. Full Swept-Capsule Navigation Graph Physical Audit
  const navAudit = await page.evaluate(() => window.__YONGLIAN_APP__.auditNavigation());

  const perfList = Object.values(perfSamples);
  const minMeasuredFps = Math.min(...perfList.map((s) => s.measuredFps));
  const ep = perfSamples.northGateFullParkWalk.enginePerf;

  const stroller = strollerAudit();
  const checks = {
    zeroConsoleErrors: consoleErrors.length === 0,
    zeroPageErrors: pageErrors.length === 0,
    zeroExternalRequests: externalRequests.length === 0,
    zeroFailedRequests: failedRequests.length === 0,
    zeroEngineErrors: Array.isArray(ep.errors) && ep.errors.length === 0,
    allFiveFormalGlbsLoaded: Array.isArray(ep.models) && new Set(ep.models).size === 5 && Array.isArray(ep.fallback) && ep.fallback.length === 0,
    fpsAbove30Everywhere: minMeasuredFps >= 30.0 && perfList.every((s) => s.engineFrames >= 45),
    zeroBadNodes: navAudit.badNodes.length === 0,
    zeroBlockedEdges: navAudit.blocked.length === 0,
    zeroUnguardedBridges: navAudit.unguarded.length === 0,
    maxStepWithinAccessibleBound: navAudit.maxStep > 0 && navAudit.maxStep <= 0.16,
    viewContinuityExact: logicChecks.viewContinuityDeltaM !== null && logicChecks.viewContinuityDeltaM < 0.05,
    bridgeCrownElevationAccurate: Math.abs(logicChecks.bridgeCrownFootY - 3.83) < 0.3,
    logisticsIntercepted: logicChecks.logisticsBlocked === true,
    westGateStrollerReachable: logicChecks.westGateStrollerOk === true && stroller.reached === 103 && !stroller.failed.length,
    midBridgeDynamicClosureRetreats: logicChecks.midBridgeRetreatMovedM >= 0.4,
    spokenMixedChildHeightAccurate: logicChecks.mixedHeightGateMin > 120 && logicChecks.mixedHeightRejected120 === true,
    aiTicketBoundsValid:
      logicChecks.aiPlan.stops.length >= 3 &&
      logicChecks.aiPlan.gateMin === 120 &&
      logicChecks.aiPlan.gateMax === 180 &&
      !logicChecks.aiPlan.bridges.includes('BR_01_WHITE_ARCH'),
    bRoleDispatchVerified:
      logicChecks.opsState.role === 'B' &&
      logicChecks.opsState.transitioning === false &&
      logicChecks.opsState.closedBridges.includes('BR_01_WHITE_ARCH') &&
      Array.isArray(logicChecks.opsState.operations) &&
      logicChecks.opsState.operations.length >= 4 &&
      logicChecks.opsState.unstaggeredExecutable === false &&
      logicChecks.opsState.staggeredExecutable === true &&
      logicChecks.opsState.operations.every((b) => b.after <= b.capacity_warn),
    offlineMultiStopPlanner: offlineCheck.offlineSuccess === true && offlineCheck.stopCount >= 2,
  };

  const passed = Object.values(checks).every(Boolean);

  const gateReport = {
    tag,
    timestamp: new Date().toISOString(),
    passed,
    checks,
    minMeasuredFps,
    captureSizes: { aerial: [1600, 1200], benchmark: [1920, 1080] },
    perfSamples,
    navAudit: {
      stroller,
      badNodes: navAudit.badNodes,
      blocked: navAudit.blocked,
      unguarded: navAudit.unguarded,
      detourCount: navAudit.detours.length,
      maxStep: +navAudit.maxStep.toFixed(4),
    },
    logicChecks,
    offlineCheck,
    consoleErrors,
    pageErrors,
    externalRequests,
    failedRequests,
  };

  const reportFile = path.join(ROOT, `evidence/validation/gate_${tag}_2026.json`);
  fs.writeFileSync(reportFile, JSON.stringify(gateReport, null, 2));
  console.log(`[GateCheck ${tag}] SUMMARY:`, JSON.stringify({
    passed,
    minMeasuredFps,
    fpsByView: Object.fromEntries(Object.entries(perfSamples).map(([k, v]) => [k, { fps: v.measuredFps, p95Ms: v.p95Ms }])),
    checks,
    navAudit: gateReport.navAudit,
  }, null, 2));

  await browser.close();
  server.closeAllConnections?.();
  server.close();

  if (!passed) {
    console.error(`[GateCheck ${tag}] FAILED HARD GATES:`, Object.entries(checks).filter(([, v]) => !v));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
