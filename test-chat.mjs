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
    } else if (msg.type() === 'log') {
      console.log('📝 CONSOLE LOG:', msg.text());
    }
  });

  page.on('pageerror', error => {
    console.log('💥 PAGE ERROR:', error.message);
  });

  // Navigate to the app
  console.log('🌐 Navigating to http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Wait for splash screen to complete 
  console.log('⏳ Waiting for splash screen to complete...');
  await page.waitForTimeout(10000);

  // Check if login page is shown
  const loginVisible = await page.locator('text=Welcome to Zevronat AI').isVisible().catch(() => false);
  console.log('🔐 Login page visible:', loginVisible);

  if (loginVisible) {
    console.log('📝 Not logged in, skipping chat test');
  } else {
    console.log('✅ Already logged in, testing chat...');
    await page.waitForTimeout(2000);

    const chatInput = page.locator('textarea, [contenteditable="true"]').first();
    const chatVisible = await chatInput.isVisible().catch(() => false);
    console.log('💬 Chat input visible:', chatVisible);

    if (chatVisible) {
      const testMessage = 'Hello, how are you?';
      console.log(`📝 Sending test message: "${testMessage}"`);
      await chatInput.fill(testMessage);
      await page.click('button.bg-indigo-600, button:has(svg.lucide-send)');

      // Wait for response
      console.log('⏳ Waiting for AI response...');
      await page.waitForTimeout(20000);

      // Check for messages
      const messages = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').count();
      console.log('📝 Message bubbles count:', messages);

      if (messages > 0) {
        const lastResponse = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').last().textContent().catch(() => '');
        console.log('📄 Last response preview:', lastResponse.substring(0, 300));
      }

      await page.screenshot({ path: 'after-message.png', fullPage: true });
      console.log('📸 Screenshot: after-message.png');

      // Also check for any user message
      const userMessages = await page.locator('[class*="user"], [class*="User"]').count();
      console.log('👤 User message bubbles:', userMessages);
    }
  }

  console.log('\n⏸️ Browser staying open for manual inspection...');
  await page.waitForTimeout(60000);
  await browser.close();
}

testApp().catch(console.error);
