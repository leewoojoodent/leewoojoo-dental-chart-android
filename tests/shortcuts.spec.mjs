import { test, expect } from '@playwright/test';
import path from 'node:path';

const shortcutScript = path.resolve('app/src/main/assets/clinic_patch_v15_shortcuts.js');

async function setupChart(page) {
  await page.goto('about:blank');
  await page.setContent('<html><body><iframe id="chartFrame" title="Mock chart"></iframe></body></html>');
  await page.evaluate(() => {
    const frame = document.querySelector('#chartFrame');
    const d = frame.contentDocument;
    d.open();
    d.write('<!doctype html><html><head><style id="ljwChartV15Style"></style></head><body>'
      + '<div class="workspace"><div class="page active" data-page="3"></div></div>'
      + '<div id="pageButtons"></div><button id="saveHtml" type="button">Mock save</button>'
      + '<script type="application/json" id="ljwTypedRecordData">{"version":4,"entries":[]}</script>'
      + '</body></html>');
    d.close();
    frame.contentWindow.__qaSaveCount = 0;
    d.querySelector('#saveHtml').addEventListener('click', () => frame.contentWindow.__qaSaveCount++);
  });
  await page.addScriptTag({ path: shortcutScript });
  const frame = page.frameLocator('#chartFrame');
  await expect(frame.locator('#ljwShortcutToggleV15')).toBeVisible();
  return frame;
}

async function getEntries(frame) {
  return JSON.parse(await frame.locator('#ljwTypedRecordData').textContent()).entries;
}

test('FDI selection and shortcut button create a chart record', async ({ page }) => {
  const frame = await setupChart(page);
  await frame.locator('#ljwShortcutToggleV15').click();
  await expect(frame.locator('#ljwFdiGridV15 button[data-tooth]')).toHaveCount(32);
  await frame.locator('#ljwFdiGridV15 button[data-tooth="14"]').click();
  await frame.locator('#ljwFdiGridV15 button[data-tooth="24"]').click();
  await frame.locator('#ljwShortcutBodyV15 button').filter({ hasText: /^기본진료$/ }).click();
  await expect.poll(async () => (await getEntries(frame)).length).toBe(1);
  const [entry] = await getEntries(frame);
  expect(entry.location).toBe('#14,#24');
  expect(entry.treatment).toBe('기본진료');
  expect(entry.source).toBe('shortcut');
  await expect.poll(async () => page.frames()[1].evaluate(() => window.__qaSaveCount)).toBe(1);
});

test('sequential treatment buttons append without removing prior record', async ({ page }) => {
  const frame = await setupChart(page);
  await frame.locator('#ljwShortcutToggleV15').click();
  await frame.locator('#ljwFdiGridV15 button[data-tooth="36"]').click();
  await frame.locator('#ljwShortcutBodyV15 button').filter({ hasText: /^기본진료$/ }).click();
  await frame.locator('#ljwShortcutBodyV15 button').filter({ hasText: /^치근단$/ }).click();
  const entries = await getEntries(frame);
  expect(entries).toHaveLength(2);
  expect(entries.map(e => e.location)).toEqual(['#36', '#36']);
  expect(entries.map(e => e.treatment)).toEqual(['기본진료', '치근단']);
});

test('implant shortcut and tooth selection clear action work', async ({ page }) => {
  const frame = await setupChart(page);
  await frame.locator('#ljwShortcutToggleV15').click();
  await frame.locator('#ljwFdiGridV15 button[data-tooth="46"]').click();
  await frame.locator('#ljwFdiClearV15').click();
  await expect(frame.locator('#ljwFdiSelectedV15')).toHaveText('치식 선택 없음');
  await frame.locator('#ljwFdiGridV15 button[data-tooth="46"]').click();
  await frame.locator('#ljwShortcutTabsV15 button').filter({ hasText: /^임플란트$/ }).click();
  await frame.locator('#ljwShortcutBodyV15 button').filter({ hasText: /^TSIII SA$/ }).first().click();
  const entries = await getEntries(frame);
  expect(entries).toHaveLength(1);
  expect(entries[0].location).toBe('#46');
  expect(entries[0].treatment).toMatch(/TSIII SA/);
});

test('quick chart tab inserts treatment once and undo removes only the last shortcut', async ({ page }) => {
  const frame = await setupChart(page);
  await frame.locator('#ljwShortcutToggleV15').click();
  await expect(frame.locator('#ljwShortcutTabsV15 button').first()).toHaveText('빠른 차팅');
  await frame.locator('#ljwFdiGridV15 button[data-tooth="14"]').click();
  await frame.locator('#ljwShortcutBodyV15 button').filter({ hasText: /^Crown prep$/ }).click();
  await frame.locator('#ljwShortcutBodyV15 button').filter({ hasText: /^Crown prep$/ }).click();
  expect((await getEntries(frame)).map(e=>e.treatment)).toEqual(['Crown prep']);
  await frame.locator('#ljwShortcutUndoV15').click();
  expect(await getEntries(frame)).toHaveLength(0);
});
