import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';

/*
 * End-to-end checks for Parley's browser flows.
 *
 * Speech recognition, speech synthesis, and both AI providers are replaced by
 * tests/browser-mocks.js, loaded before the app scripts. No real microphone,
 * speaker, Gemini key, or Groq key is used here. Unit tests cover the pure
 * prompt, parsing, guard, and search logic separately.
 *
 * Run with: npm run test:e2e
 */

const ROOT = process.cwd();
const MOCKS = path.resolve(ROOT, 'tests/browser-mocks.js');
const FIXTURES = path.resolve(ROOT, 'tests/fixtures');

interface MockWindow {
  __mock: {
    spoken: string[];
    cancelled: number;
    recs: unknown[];
    aiCalls: { kind: string; provider: string; body?: unknown; userText?: string }[];
    failGemini: boolean;
    failGroq: boolean;
  };
  __lastRec: () => { emitInterim: (text: string) => void; emitFinal: (text: string) => void };
  __finishAllSpeech: () => void;
}

interface StoredSession {
  status: string;
  board: { author: string; kind: string }[];
  turns: { role: string; text: string }[];
  uploadIds: string[];
  practiceSets: { problems: { attempts: { correct: boolean }[] }[] }[];
  summary?: { title: string; generatedByAI: boolean };
}

async function readStoredSession(page: Page, sessionId: string): Promise<StoredSession | undefined> {
  return page.evaluate(async (id) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('parley-db');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise<StoredSession | undefined>((resolve, reject) => {
        const tx = db.transaction('sessions', 'readonly');
        const get = tx.objectStore('sessions').get(id);
        get.onsuccess = () => resolve(get.result as StoredSession | undefined);
        get.onerror = () => reject(get.error);
      });
    } finally {
      db.close();
    }
  }, sessionId);
}

async function finishSpeech(page: Page): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as MockWindow).__finishAllSpeech();
  });
}

async function createProfile(
  page: Page,
  options: { name: string; role: 'student' | 'guardian'; pin?: string },
): Promise<void> {
  await page.locator('#profile-name').fill(options.name);
  await page.locator('.role-option', { hasText: options.role === 'student' ? 'Student' : 'Guardian' }).click();
  if (options.pin) await page.locator('#profile-pin').fill(options.pin);
  await page.getByRole('button', { name: /Create profile & continue/i }).click();
}

test.describe('Parley end-to-end (mocked speech and AI)', () => {
  test.describe.configure({ mode: 'serial' });
  test.slow();

  test('public pages render without horizontal overflow on desktop and phone widths', async ({ page }) => {
    const routes = [
      '/',
      '/ai-tutor',
      '/voice-ai-tutor',
      '/sat-tutor',
      '/act-tutor',
      '/math-tutor',
      '/subjects',
      '/pricing',
      '/research',
      '/safety',
      '/about',
      '/sign-in',
    ];
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      for (const route of routes) {
        await page.goto(route);
        await expect(page.locator('h1').first(), `${route} heading`).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${route} overflows at ${width}px`).toBeLessThanOrEqual(1);
      }
    }

    await page.goto('/subjects');
    await expect(page.getByText('177 subjects & courses')).toBeVisible();
    await page.getByPlaceholder(/Search 177 subjects/).fill('calculus');
    await expect(page.locator('main').getByText('Calculus', { exact: true }).first()).toBeVisible();

    await page.goto('/pricing');
    await expect(page.locator('main')).toContainText('$0');
  });

  test('first-run setup, key validation, session, uploads, practice, recap, and history', async ({ page }) => {
    await page.addInitScript({ path: MOCKS });
    await page.goto('/');

    // A new visitor goes to the local sign-in page, then first-run setup. No fake tutor appears.
    await page.goto('/app');
    await page.waitForURL(/\/sign-in/, { timeout: 10_000 });
    await createProfile(page, { name: 'Alex Rivera', role: 'student' });
    await page.waitForURL(/\/app$/, { timeout: 10_000 });
    await expect(page.getByRole('heading', { name: "One small setup. Then you're learning." })).toBeVisible();
    await expect(page.locator('[data-testid="composer-input"]')).toHaveCount(0);

    // Key validation calls the provider's model list (mocked) and stores the key only in localStorage.
    await page.locator('[data-testid="api-key-input"]').fill('AIzaSyTEST-KEY-NOT-REAL-000000000000');
    await page.getByRole('button', { name: /Test & save key/i }).click();
    await expect(page.locator('.start-form')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('heading', { name: 'Connect your AI provider' })).toHaveCount(0);
    const savedKey = await page.evaluate(() => localStorage.getItem('parley.keys.v1') ?? '');
    expect(savedKey).toContain('AIzaSyTEST-KEY-NOT-REAL-000000000000');
    expect(savedKey).toContain('gemini-2.5-flash');

    // Start a Geometry session from the dashboard.
    const combo = page.getByRole('combobox', { name: 'Subject' });
    await combo.click();
    await combo.fill('Geometry');
    await page.getByRole('option', { name: /^Geometry/ }).click();
    await page.locator('#dash-grade').selectOption('Grade 9');
    await page.locator('#dash-goal').fill('Right triangles and the Pythagorean theorem');
    await page.getByRole('button', { name: /Start session/i }).click();
    await page.waitForURL(/\/app\/tutor\?session=session_/, { timeout: 10_000 });
    await expect(page.locator('.tutor-grid')).toBeVisible();
    const sessionId = new URL(page.url()).searchParams.get('session') ?? '';
    expect(sessionId).toMatch(/^session_/);

    // Typed message: mocked tutor reply is shown, read aloud, and drawn on the board.
    await page.locator('[data-testid="composer-input"]').fill('I am stuck on right triangles.');
    await page.locator('[data-testid="send-button"]').click();
    await expect(page.getByText('which side is across from the 90° angle')).toBeVisible({ timeout: 10_000 });
    expect(await page.evaluate(() => (window as unknown as MockWindow).__mock.spoken.length)).toBeGreaterThan(0);
    await expect.poll(async () => (await readStoredSession(page, sessionId))?.board.length ?? 0).toBeGreaterThanOrEqual(8);
    await finishSpeech(page);

    // Student drawing is added to the same board as a pen stroke.
    await page.locator('.workbench-tabs').getByRole('tab', { name: 'Whiteboard' }).click();
    const canvas = page.locator('[data-testid="whiteboard-canvas"]');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.45);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.6, { steps: 6 });
      await page.mouse.up();
    }
    await expect
      .poll(async () => {
        const stored = await readStoredSession(page, sessionId);
        return stored?.board.some((item) => item.author === 'student' && item.kind === 'pen') ?? false;
      })
      .toBe(true);

    // Uploads: a PDF is chunked and searched; an image is kept for vision.
    await page
      .locator('[data-testid="composer-file-input"]')
      .setInputFiles([path.join(FIXTURES, 'algebra-textbook.pdf'), path.join(FIXTURES, 'homework.png')]);
    await page.locator('.workbench-tabs').getByRole('tab', { name: /Files|Materials/ }).click();
    await expect(page.getByText('algebra-textbook.pdf').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText('homework.png').first()).toBeVisible({ timeout: 10_000 });

    await page.locator('[data-testid="composer-input"]').fill('Look at page 2 of my textbook and the photo.');
    await page.locator('[data-testid="send-button"]').click();
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const mock = (window as unknown as MockWindow).__mock;
            const last = [...mock.aiCalls].reverse().find((call) => call.kind === 'generate');
            if (!last) return 'none';
            const body = JSON.stringify(last.body ?? {});
            const hasImage = /inlineData/.test(body);
            const hasPage = /Pythagorean theorem/.test(body);
            return `${hasImage}:${hasPage}`;
          }),
        { timeout: 10_000 },
      )
      .toBe('true:true');
    await expect(page.getByText('the hypotenuse is across from the right angle')).toBeVisible({ timeout: 10_000 });
    await finishSpeech(page);

    // Hands-free voice: a final transcript is submitted, sent to the tutor, and answered aloud.
    const beforeVoice = await page.evaluate(
      () => (window as unknown as MockWindow).__mock.aiCalls.filter((call) => call.kind === 'generate').length,
    );
    await page.locator('.voice-modes').getByRole('button', { name: 'Hands-free' }).click();
    await page.locator('[data-testid="mic-button"]').click();
    await expect
      .poll(async () => page.evaluate(() => (window as unknown as MockWindow).__mock.recs.length))
      .toBeGreaterThan(0);
    await page.evaluate(() => {
      const w = window as unknown as MockWindow;
      w.__lastRec().emitFinal('Is it the side opposite the right angle?');
    });
    await expect
      .poll(async () =>
        page.evaluate(
          () => (window as unknown as MockWindow).__mock.aiCalls.filter((call) => call.kind === 'generate').length,
        ),
      )
      .toBeGreaterThan(beforeVoice);
    await expect(page.getByText('Is it the side opposite the right angle?')).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as MockWindow).__mock.spoken.length)).toBeGreaterThan(0);
    await finishSpeech(page);
    await page.locator('[data-testid="mic-button"]').click();

    // Practice: a wrong answer gets a nudge without the final result; the right answer is confirmed.
    await page.locator('.workbench-tabs').getByRole('tab', { name: /Practice/ }).click();
    await page.getByRole('button', { name: /Generate 4 practice problems/i }).click();
    await expect(page.getByText('Problem 1 of 4')).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: /Need a nudge\?/i }).click();
    await expect(page.locator('.hint-box')).toContainText('What should you undo first on the left side?');
    await page.locator('.answer-form input').fill('x = 5');
    await page.getByRole('button', { name: /Check answer/i }).click();
    await expect(page.locator('.attempt-box--wrong')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('.attempt-box--wrong')).not.toContainText('x = 9');
    await page.locator('.answer-form input').fill('x = 9');
    await page.getByRole('button', { name: /Check answer/i }).click();
    await expect(page.locator('.attempt-box--correct')).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: /Next problem/i }).click();
    await expect(page.getByText('Problem 2 of 4')).toBeVisible();

    // End session: recap, whiteboard snapshot, practice, and uploads are saved together.
    await page.getByRole('button', { name: /^End session$/i }).click();
    await page.getByRole('button', { name: /End & save recap/i }).click();
    await page.waitForURL(/\/app\/session\/session_/, { timeout: 20_000 });
    await expect(page.locator('.review-head h1')).toHaveText('Solving two-step equations', { timeout: 10_000 });
    await expect(page.getByRole('button', { name: /Download PNG/i })).toBeVisible();
    await expect(page.locator('.review-page')).toContainText('algebra-textbook.pdf');
    await expect(page.locator('.review-page')).toContainText('x = 9');
    expect(await page.getByRole('button', { name: /Regenerate/i }).count()).toBe(0);

    const stored = await readStoredSession(page, sessionId);
    expect(stored?.status).toBe('ended');
    expect(stored?.summary?.generatedByAI).toBe(true);
    expect(stored?.uploadIds.length).toBeGreaterThanOrEqual(2);
    expect(stored?.practiceSets[0]?.problems[0]?.attempts.map((attempt) => attempt.correct)).toEqual([false, true]);
    expect(stored?.turns.some((turn) => turn.role === 'safety')).toBe(false);

    // History, progress, and settings reflect the saved session.
    await page.goto('/app/history');
    await expect(page.locator('h1')).toHaveText('Every session, kept in this browser.');
    await expect(page.locator('.history-list')).toContainText('Solving two-step equations');
    await expect(page.locator('.history-list')).toContainText('Open recap');

    await page.goto('/app/progress');
    await expect(page.locator('h1')).toHaveText('A clear view of practice, on this device.');
    await expect(page.locator('.progress-page')).toContainText('Two-step equations');
    await expect(page.locator('.guardian-bar')).toHaveCount(0);

    await page.goto('/app/settings');
    await expect(page.locator('.key-connected')).toContainText('Google Gemini is connected');
    await expect(page.locator('.key-connected')).toContainText('••••••••0000');
    await expect(page.locator('.key-connected')).toContainText('gemini-2.5-flash');
  });

  test('local profiles: PIN lock, guardian view, and role limits', async ({ page }) => {
    await page.goto('/sign-in');
    await createProfile(page, { name: 'Alex Rivera', role: 'student', pin: '1234' });
    await page.waitForURL(/\/app$/, { timeout: 10_000 });

    // Switch profile, then add a guardian profile on the same browser.
    await page.goto('/sign-in');
    await page.getByRole('button', { name: /Switch profile or sign out/i }).click();
    await page.getByRole('button', { name: /Create a new profile/i }).click();
    await createProfile(page, { name: 'Jordan Rivera', role: 'guardian', pin: '5678' });
    await page.waitForURL(/\/app\/progress/, { timeout: 10_000 });
    await expect(page.locator('h1')).toHaveText('A clear view of practice, on this device.');
    await expect(page.locator('.guardian-bar')).toContainText('Alex Rivera');
    await expect(page.locator('.app-nav a')).toHaveText(['Progress']);

    // A guardian cannot open the student desk, even by typing the URL.
    await page.goto('/app');
    await page.waitForURL(/\/app\/progress/, { timeout: 10_000 });
    await expect(page.locator('.start-form')).toHaveCount(0);

    // Sign out of the guardian and unlock the student profile with the PIN.
    await page.goto('/sign-in');
    await expect(page.locator('.signin-card')).toContainText('Guardian profile · PIN protected');
    await page.getByRole('button', { name: /Switch profile or sign out/i }).click();
    await expect(page.locator('.profile-pick')).toHaveCount(2);
    await page.locator('.profile-pick', { hasText: 'Alex Rivera' }).click();
    await page.locator('.pin-form input').fill('0000');
    await page.getByRole('button', { name: /Unlock/i }).click();
    await expect(page.locator('.form-error')).toHaveText('That PIN is not right. Try again.');
    await page.locator('.pin-form input').fill('1234');
    await page.getByRole('button', { name: /Unlock/i }).click();
    await page.waitForURL(/\/app$/, { timeout: 10_000 });
    await expect(page.getByRole('heading', { name: "One small setup. Then you're learning." })).toBeVisible();
  });
});
