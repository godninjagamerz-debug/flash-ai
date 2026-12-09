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

  // Wait for splash screen + background model download
  console.log('⏳ Waiting for splash screen and background model download (30s)...');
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
      // Test cached query
      const testMessage = 'What is the capital of France?';
      console.log(`📝 Sending cached test message: "${testMessage}"`);
      await chatInput.fill(testMessage);
      await page.click('button.bg-indigo-600, button:has(svg.lucide-send)');

      console.log('⏳ Waiting for AI response...');
      await page.waitForTimeout(10000);

      // Better selectors for messages
      const messageDivs = await page.locator('.group.flex.gap-3, .group.flex.gap-4').count();
      console.log('📝 Message wrapper count:', messageDivs);
      
      const userMessages = await page.locator('text=You').count();
      console.log('👤 User message count:', userMessages);
      
      const aiMessages = await page.locator('text=Zevzenith').count();
      console.log('🤖 AI message count:', aiMessages);

      // Check for any text content in messages
      const allText = await page.locator('.flex.flex-col.gap-1.5').allTextContents();
      console.log('📄 All message text content:', allText);

      // Check for response content
      const responseDivs = await page.locator('.flex.flex-col.gap-1.5 >> nth=1').allTextContents();
      console.log('📄 Response divs:', responseDivs);

      await page.screenshot({ path: 'after-cached.png', fullPage: true });
      console.log('📸 Screenshot: after-cached.png');

      // Check for response
      const pageContent = await page.textContent('body');
      if (pageContent?.includes('Paris')) {
        console.log('✅ Response contains "Paris"!');
      } else {
        console.log('❌ Response does not contain expected answer');
      }
    }
  }

  console.log('\n⏸️ Browser staying open for manual inspection...');
  await page.waitForTimeout(60000);
  await browser.close();
}

testApp().catch(console.error);
