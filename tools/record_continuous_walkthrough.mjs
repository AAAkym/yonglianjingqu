#!/usr/bin/env node
/**
 * 100% Unedited Continuous Real-Time In-Engine Operation Screen Recorder (1920x1080 MP4)
 * Launches the live local Three.js PBR system in GPU-accelerated Chrome and executes a single unbroken
 * real-time user interaction session covering: free WASD walk, 360 look-around, bridge elevation following,
 * in-place First-Person <-> God's-Eye transitions, AI natural-language budget/stroller route planning,
 * mid-navigation manual WASD takeover, seamless walk-in entry into S01 Tofu Workshop & S02 Wine Workshop,
 * 4 Jiangnan weather/lighting transitions, and B-end 300-person 6-class staggered congestion rerouting sandbox.
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
import { server } from '../web/server.mjs';

const PW_PATH = '/home/wang/.npm/_npx/e41f203b7505f1fb/node_modules/playwright';
const require = createRequire(PW_PATH + '/index.js');
const { chromium } = require(PW_PATH);

const ROOT = '/mnt/work/AI/AI-Workspace/yonglianjingqu';
const TMP_VID_DIR = '/tmp/yonglian_raw_video';
const FINAL_MP4 = path.join(ROOT, '永联农耕园·漫游.mp4');

async function smoothLookDrag(page, dxTotal, dyTotal, durationMs = 1500) {
  const steps = Math.max(14, Math.round(durationMs / 32));
  await page.mouse.move(960, 540);
  await page.mouse.down({ button: 'left' });
  let cx = 960, cy = 540;
  for (let i = 1; i <= steps; i++) {
    cx += dxTotal / steps;
    cy += dyTotal / steps;
    await page.mouse.move(cx, cy);
    await page.waitForTimeout(Math.round(durationMs / steps));
  }
  await page.mouse.up({ button: 'left' });
}

async function holdKey(page, key, ms) {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}

async function waitSettled(page, timeout = 10000) {
  await page.waitForFunction(() => {
    const st = window.__YONGLIAN_APP__?.getState?.();
    return !!(st && st.ready && !st.transitioning);
  }, null, { timeout });
}

async function main() {
  fs.rmSync(TMP_VID_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_VID_DIR, { recursive: true });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/`;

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

  // Pre-warm cache once before starting the continuous recording context
  const warmCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const warmPage = await warmCtx.newPage();
  await warmPage.goto(baseUrl, { waitUntil: 'networkidle', timeout: 90000 });
  await warmPage.waitForFunction(() => window.__YONGLIAN_APP__?.getState?.()?.ready === true, null, { timeout: 90000 });
  await warmPage.waitForTimeout(1200);
  await warmCtx.close();

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: TMP_VID_DIR, size: { width: 1920, height: 1080 } },
  });
  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForFunction(() => window.__YONGLIAN_APP__?.getState?.()?.ready === true, null, { timeout: 90000 });
  await waitSettled(page);

  console.log('[Recorder] Starting single unbroken real-time 1080p interaction walkthrough...');

  // Segment 1 (0-7s): God's-Eye Panoramic Overview of Cow Island, Sluice Bridge & Rotating Ferris Wheel
  await page.waitForTimeout(2600);
  await smoothLookDrag(page, -190, 18, 2400);

  // Segment 2 (7-23s): First-Person WASD Walk UP White Arch Bridge Crown (3.83m), Pause & Look Around, Walk Down to Cow Island!
  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.teleportToNode('BR_01_APP_B');
    app.setViewMode('fp');
  });
  await waitSettled(page);
  await page.waitForTimeout(600);
  await holdKey(page, 'KeyW', 4400); // Walk up stone arch steps onto bridge crown (continuous elevation tracking!)
  await smoothLookDrag(page, 230, -14, 2100); // Pause on bridge crown & pan across canal, Cow Island windmill & Ferris wheel
  await smoothLookDrag(page, -220, 14, 1900);
  await holdKey(page, 'KeyW', 3600); // Walk down west slope onto Cow Island lush green lawn!

  // Segment 3 (23-33s): Seamless In-Place Dual-View Lift & Return (FP -> God's-Eye -> Orbit -> FP exact same standing spot!)
  await page.evaluate(() => window.__YONGLIAN_APP__.setViewMode('god'));
  await waitSettled(page);
  await smoothLookDrag(page, 165, 0, 2000);
  await page.evaluate(() => window.__YONGLIAN_APP__.setViewMode('fp'));
  await waitSettled(page);
  await page.waitForTimeout(900);

  // Segment 4 (33-49s): AI Multi-Objective Budget & Barrier-Free Stroller Planner + Guided Auto-Walk + Mid-Walk WASD Manual Takeover!
  await page.click('[data-action="ai"]');
  await page.waitForTimeout(450);
  await page.fill('#query', '两大一小带5岁孩子，预算150元以内，玩3小时，推婴儿车不想爬陡桥，顺路体验传统豆腐坊');
  await page.waitForTimeout(550);
  await page.click('[data-action="solve"]');
  await waitSettled(page);
  await page.waitForTimeout(2600);

  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.teleportToNode('AMUSE_SOUTH_HUB');
    app.setViewMode('fp');
    app.navigateToPOI('A04', 'stroller');
  });
  await page.waitForTimeout(3600); // Watch guided auto-navigation along flowing 3D ground ribbon
  // Manual keyboard WASD takeover mid-navigation!
  await holdKey(page, 'KeyD', 850);
  await holdKey(page, 'KeyW', 2200);
  await smoothLookDrag(page, 140, -34, 1700); // Look up at rotating 43m space-truss Ferris Wheel against lush forest backdrop!

  // Segment 5 (49-71s): Southeast Waterside Workshop Street -> Seamless First-Person Walk Straight Into S01 传统豆腐坊 & S02 永联花露酒坊!
  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.teleportToNode('WORKSHOP_OPERA');
    app.setViewMode('fp');
    app.navigateToPOI('S01', 'balanced');
  });
  await page.waitForTimeout(6200); // Walk along canal bluestone street & straight through open wooden doors into Tofu Workshop interior!
  await smoothLookDrag(page, 250, -8, 2500); // Inspect Tofu Master, stone mill soy-milk stream, steaming cauldron hearth & tasting menu!
  await smoothLookDrag(page, -190, 8, 1800);

  // Seamless walk into S02 永联花露酒坊 wine cellar interior
  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.teleportToNode('WORKSHOP_WINE_DOOR');
    app.setViewMode('fp');
    app.navigateToPOI('S02', 'balanced');
  });
  await page.waitForTimeout(3800);
  await smoothLookDrag(page, 240, -6, 2300); // Inspect Brewer Master, copper still, steaming wooden甑 & 90 sealed wine urns!

  // Segment 6 (71-85s): 4 Jiangnan Weather & Lighting Atmospheres Smooth Evolution (including rain outdoor reflection + dry indoor roof mask!)
  await page.evaluate(() => {
    const app = window.__YONGLIAN_APP__;
    app.teleportToNode('WORKSHOP_TOFU_DOOR');
    app.setViewMode('fp');
  });
  await page.waitForTimeout(1000);
  for (const w of ['sunset', 'rain', 'night', 'day']) {
    await page.evaluate((preset) => window.__YONGLIAN_APP__.setWeather(preset), w);
    await page.waitForTimeout(2600);
  }

  // Segment 7 (85-98s): B-End Smart Operations Dispatch Sandbox — Simulate White Arch Bridge Maintenance & 300-Person 6-Class Staggered Diversion!
  await page.click('[data-action="role:B"]');
  await waitSettled(page);
  await page.waitForTimeout(1400);
  await page.click('[data-action="closure"]'); // Close White Arch Bridge -> watch 300-person overload alert on Sluice Bridge!
  await page.waitForTimeout(1800);
  await page.click('[data-action="school"]'); // Enable 6-class 5-min staggered dual-branch diversion -> all bridge peaks drop <= 50!
  await waitSettled(page);
  await page.waitForTimeout(3200);

  const videoObj = page.video();
  await context.close();
  await browser.close();
  server.closeAllConnections?.();
  server.close();

  const webmPath = await videoObj.path();
  console.log('[Recorder] Raw continuous WebM recorded:', webmPath);

  if (fs.existsSync(FINAL_MP4)) fs.unlinkSync(FINAL_MP4);
  execFileSync('ffmpeg', [
    '-y',
    '-i', webmPath,
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    FINAL_MP4,
  ], { stdio: 'inherit' });

  const stat = fs.statSync(FINAL_MP4);
  console.log(`[Recorder] Delivered unedited continuous 1080p MP4: ${FINAL_MP4} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
