const { test, expect } = require('@playwright/test');

async function expectWebGLDraws(canvas) {
  await expect(canvas).toBeVisible();

  await expect
    .poll(
      async () => Number((await canvas.getAttribute('data-render-draw-calls')) || 0),
      { message: 'The WebGL renderer should submit at least one draw call.' }
    )
    .toBeGreaterThan(0);

  await expect
    .poll(
      async () => (await canvas.getAttribute('data-webgl-context-lost')) || 'unknown',
      { message: 'The WebGL context should remain available.' }
    )
    .toBe('false');

  const contextInfo = await canvas.evaluate((element) => {
    const gl = element.getContext('webgl2');
    if (!gl) return null;
    return {
      version: gl.getParameter(gl.VERSION),
      lost: gl.isContextLost(),
    };
  });

  expect(contextInfo, 'A live WebGL 2 context should be attached to the canvas.').not.toBeNull();
  expect(contextInfo.lost).toBe(false);
  expect(contextInfo.version).toContain('WebGL 2');
}

test('renderer diagnostics submits real WebGL draw calls in supported layers', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/?rendererDiagnostic=1');

  const canvas = page.locator('#renderer-diagnostic-canvas');
  await expectWebGLDraws(canvas);

  await page.getByTestId('diagnostic-mode-character').click();
  await expectWebGLDraws(canvas);

  await page.getByTestId('diagnostic-mode-environment').click();
  await expectWebGLDraws(canvas);

  await page.screenshot({ path: 'test-results/renderer-diagnostics.png', fullPage: true });
  expect(pageErrors, 'The renderer diagnostics page should not throw uncaught page errors.').toEqual([]);
});

test('main menu and prologue render a live 3D scene', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.getByTestId('main-menu')).toBeVisible();
  await expect(page.locator('#menu-start-new-game')).toBeVisible();

  await page.locator('#menu-start-new-game').click();

  await expect(page.locator('#game-render-canvas')).toBeVisible();
  await expectWebGLDraws(page.locator('#game-render-canvas'));
  await expect(page.getByText(/To seek the treasure is to renounce the world/i)).toBeVisible();

  await page.screenshot({ path: 'test-results/prologue-scene.png', fullPage: true });
  expect(pageErrors, 'The prologue should not throw uncaught page errors.').toEqual([]);
});

test('Chapter 01 loads a scene that submits WebGL draw calls', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await page.locator('#menu-chapter-select').click();
  await page.locator('#chapter-select-1').click();

  await expect(page.getByText(/The Dream of the Flute/i).first()).toBeVisible();
  const canvas = page.locator('#game-render-canvas');
  await expectWebGLDraws(canvas);

  await page.screenshot({ path: 'test-results/chapter-01-scene.png', fullPage: true });
  expect(pageErrors, 'Chapter 01 should not throw uncaught page errors.').toEqual([]);
});
