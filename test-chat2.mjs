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
    } else if (msg.type() === 'log' && msg.text().includes('[BrowserLLM]')) {
      console.log('🧠 BROWSER LLM:', msg.text());
    } else if (msg.type() === 'log' && msg.text().includes('[Zevronat AI]')) {
      console.log('🤖 ZEVRONAT:', msg.text());
    }
  });

  page.on('pageerror', error => {
    console.log('💥 PAGE ERROR:', error.message);
  });

  console.log('🌐 Navigating to http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Wait for splash screen + background model download
  console.log('⏳ Waiting for splash screen and background model download...');
  await page.waitForTimeout(30000);

  const loginVisible = await page.locator('text=Welcome to Zevronat AI').isVisible().catch(() => false);
  console.log('🔐 Login page visible:', loginVisible);

  if (!loginVisible) {
    console.log('✅ Already logged in, testing chat...');
    await page.waitForTimeout(2000);

    const chatInput = page.locator('textarea, [contenteditable="true"]').first();
    const chatVisible = await chatInput.isVisible().catch(() => false);
    console.log('💬 Chat input visible:', chatVisible);

    if (chatVisible) {
      const testMessage = 'Create a React component for a modern dashboard with charts';
      console.log(`📝 Sending test message: "${testMessage}"`);
      await chatInput.fill(testMessage);
      await page.click('button.bg-indigo-600, button:has(svg.lucide-send)');

      // Wait for response - model might still be downloading
      console.log('⏳ Waiting for AI response (this may take 60-300+ seconds for first message)...');
      await page.waitForTimeout(120000);

      // Check for messages
      const messages = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').count();
      console.log('📝 Total message bubbles count:', messages);

      if (messages > 0) {
        const lastResponse = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').last().textContent().catch(() => '');
        console.log('📄 Last response preview:', lastResponse.substring(0, 500));
      }

      const userMessages = await page.locator('[class*="user"], [class*="User"]').count();
      console.log('👤 User message bubbles:', userMessages);

      await page.screenshot({ path: 'after-message.png', fullPage: true });
      console.log('📸 Screenshot: after-message.png');
    }
  }

  console.log('\n⏸️ Browser staying open for manual inspection...');
  await page.waitForTimeout(60000);
  await browser.close();
}

testApp().catch(console.error);
