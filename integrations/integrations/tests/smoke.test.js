/**
 * Smoke tests using Playwright (preferred) or Puppeteer fallback.
 * Assumes a dev server serves project root at http://localhost:5173 (vite default) or env BASE_URL.
 */

const BASE_URL = (typeof process !== 'undefined' && process.env && process.env.BASE_URL) || 'http://localhost:5173';

let hasBrowserLib = false;
let usePlaywright = false;
let usePuppeteer = false;
try { require.resolve('playwright'); hasBrowserLib = true; usePlaywright = true; } catch (_) {}
if (!hasBrowserLib) { try { require.resolve('puppeteer'); hasBrowserLib = true; usePuppeteer = true; } catch (_) {} }

async function withBrowser(testFn) {
  if (!hasBrowserLib) throw new Error('No browser library installed');
  if (usePlaywright) {
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();
    try { await testFn(page); } finally { await browser.close(); }
    return;
  }
  if (usePuppeteer) {
    const puppeteer = require('puppeteer');
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    try { await testFn(page); } finally { await browser.close(); }
  }
}

describe('Integrations smoke', () => {
  const maybe = hasBrowserLib ? test : test.skip;

  maybe('page load keeps original DOM (login form exists)', async () => {
    await withBrowser(async (page) => {
      await page.goto(`${BASE_URL}/integrations/tests/fixtures/index.html`);
      const email = await page.$('#login-form #email');
      const pwd = await page.$('#login-form #password');
      expect(email).toBeTruthy();
      expect(pwd).toBeTruthy();
    });
  }, 30000);

  maybe('placeholder detection', async () => {
    await withBrowser(async (page) => {
      await page.goto(`${BASE_URL}/integrations/tests/fixtures/index.html`);
      const ph = await page.$('#integrations-monument-model');
      expect(ph).toBeTruthy();
    });
  }, 30000);

  maybe('model load flow (mock if backend missing)', async () => {
    await withBrowser(async (page) => {
      await page.route('**/api/integrations/models', (route) => {
        // Mock response: provide a minimal model pointing to a small public GLB
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            { slug: 'konark-sun-temple', file_name: 'DamagedHelmet.glb', file_path: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb' }
          ])
        });
      });

      await page.goto(`${BASE_URL}/integrations/tests/fixtures/index.html`);
      // Wait for model-viewer to be added
      await page.waitForSelector('model-viewer', { timeout: 20000 });

      // Ensure no console errors during render
      const errors = [];
      page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });

      // A small wait to allow initial load
      await page.waitForTimeout(1500);

      expect(errors.length).toBe(0);
    });
  }, 45000);
});


