import { test, expect } from '@playwright/test';

test.setTimeout(120000);

test('Zevronat AI - should load chat interface', async ({ page }) => {
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 60000 });

  // If splash screen appears, wait for it to complete
  const splash = page.locator('text=Setting up Zevronat AI');
  if (await splash.isVisible({ timeout: 5000 }).catch(() => false)) {
    await expect(splash).toBeHidden({ timeout: 30000 });
  }

  // Wait for chat to be ready
  await page.waitForSelector('textarea[placeholder*="Message"], textarea[placeholder*="Ask"]', { timeout: 30000 });

  // Verify chat interface is visible
  await expect(page.locator('textarea')).toBeVisible();
  // Send button has a Send icon (lucide-react), not text - use class selector
  await expect(page.locator('button[class*="bg-indigo-600"]').last()).toBeVisible();
});

test('Zevronat AI - should send message and receive response', async ({ page }) => {
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 60000 });

  const splash = page.locator('text=Setting up Zevronat AI');
  if (await splash.isVisible({ timeout: 5000 }).catch(() => false)) {
    await expect(splash).toBeHidden({ timeout: 30000 });
  }

  await page.waitForSelector('textarea[placeholder*="Message"], textarea[placeholder*="Ask"]', { timeout: 30000 });

  const textarea = page.locator('textarea').first();
  // Send button is the last button in the input composer (has Send icon, bg-indigo-600)
  const sendButton = page.locator('button[class*="bg-indigo-600"]').last();

  // Type a simple message
  await textarea.fill('Hello, what is the capital of France?');
  await sendButton.click();

  // Wait for response to appear - assistant message has flex-row (not flex-row-reverse) and indigo-purple-blue gradient avatar
  const response = page.locator('div.group.flex.flex-row').last();
  await expect(response).toBeVisible({ timeout: 60000 });

  // Wait for streaming to complete (Thinking... indicator to disappear)
  await expect(response.locator('text=Thinking…')).toBeHidden({ timeout: 60000 });

  // Verify response contains expected content
  const responseText = await response.textContent();
  console.log('Response:', responseText);
  expect(responseText).toContain('Paris');
});

test('Zevronat AI - should handle XAUUSD price query (web search trigger)', async ({ page }) => {
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 60000 });

  const splash = page.locator('text=Setting up Zevronat AI');
  if (await splash.isVisible({ timeout: 5000 }).catch(() => false)) {
    await expect(splash).toBeHidden({ timeout: 30000 });
  }

  await page.waitForSelector('textarea[placeholder*="Message"], textarea[placeholder*="Ask"]', { timeout: 30000 });

  const textarea = page.locator('textarea').first();
  const sendButton = page.locator('button[class*="bg-indigo-600"]').last();

  // Type XAUUSD price query (triggers web search)
  await textarea.fill('What is the current price of XAUUSD?');
  await sendButton.click();

  // Wait for response - this may take longer due to web search
  const response = page.locator('div.group.flex.flex-row').last();
  await expect(response).toBeVisible({ timeout: 90000 });

  // Wait for streaming to complete (Thinking... indicator to disappear)
  await expect(response.locator('text=Thinking…')).toBeHidden({ timeout: 90000 });

  const responseText = await response.textContent();
  console.log('XAUUSD Response:', responseText);

  // Should contain price-related info
  expect(responseText?.toLowerCase()).toMatch(/gold|price|\$|usd|xau/);
});