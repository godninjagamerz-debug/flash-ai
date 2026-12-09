import { chromium } from 'playwright';

async function testApp() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('❌ CONSOLE ERROR:', msg.text());
    } else if (msg.type() === 'warning') {
      console.log('⚠️ CONSOLE WARN:', msg.text());
    } else if (msg.type() === 'log' && (msg.text().includes('[BrowserLLM]') || msg.text().includes('[Zevronat AI]') || msg.text().includes('[Learning Cache]'))) {
      console.log('🔍 LOG:', msg.text());
    }
  });

  page.on('pageerror', error => {
    console.log('💥 PAGE ERROR:', error.message);
  });

  console.log('🌐 Navigating to http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Wait for splash screen + background model download (longer wait)
  console.log('⏳ Waiting for splash screen and background model download (60s)...');
  await page.waitForTimeout(60000);

  const loginVisible = await page.locator('text=Welcome to Zevronat AI').isVisible().catch(() => false);
  console.log('🔐 Login page visible:', loginVisible);

  if (!loginVisible) {
    console.log('✅ Already logged in, testing chat...');
    await page.waitForTimeout(2000);

    const chatInput = page.locator('textarea, [contenteditable="true"]').first();
    const chatVisible = await chatInput.isVisible().catch(() => false);
    console.log('💬 Chat input visible:', chatVisible);

    if (chatVisible) {
      // First, test a simple question that might hit the learning cache
      const testMessage = 'What is the capital of France?';
      console.log(`📝 Sending cached test message: "${testMessage}"`);
      await chatInput.fill(testMessage);
      await page.click('button.bg-indigo-600, button:has(svg.lucide-send)');

      console.log('⏳ Waiting for AI response...');
      await page.waitForTimeout(15000);

      let messages = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').count();
      console.log('📝 Total message bubbles after cached query:', messages);

      if (messages > 0) {
        const lastResponse = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').last().textContent().catch(() => '');
        console.log('📄 Response preview:', lastResponse.substring(0, 300));
      }

      await page.screenshot({ path: 'after-cached.png', fullPage: true });
      console.log('📸 Screenshot: after-cached.png');

      // Now test a code request
      const testMessage2 = 'Create a React component for a modern dashboard with charts';
      console.log(`\n📝 Sending code request: "${testMessage2}"`);
      await chatInput.fill(testMessage2);
      await page.click('button.bg-indigo-600, button:has(svg.lucide-send)');

      console.log('⏳ Waiting for AI response (model may still be downloading)...');
      await page.waitForTimeout(180000);

      messages = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').count();
      console.log('📝 Total message bubbles after code request:', messages);

      if (messages > 0) {
        const lastResponse = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').last().textContent().catch(() => '');
        console.log('📄 Response preview:', lastResponse.substring(0, 500));
      }

      await page.screenshot({ path: 'after-code.png', fullPage: true });
      console.log('📸 Screenshot: after-code.png');
    }
  }

  console.log('\n⏸️ Browser staying open for manual inspection...');
  await page.waitForTimeout(60000);
  await browser.close();
}

testApp().catch(console.error);
