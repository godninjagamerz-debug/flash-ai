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
    }
  });

  page.on('pageerror', error => {
    console.log('💥 PAGE ERROR:', error.message);
  });

  // Navigate to the app
  console.log('🌐 Navigating to http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Wait for splash screen to complete (model download can take 60+ seconds)
  console.log('⏳ Waiting for splash screen to complete (model download)...');
  await page.waitForTimeout(120000);

  // Take screenshot after splash
  await page.screenshot({ path: 'after-splash.png', fullPage: true, timeout: 60000 });
  console.log('📸 Screenshot: after-splash.png');

  // Check if login page is shown
  const loginVisible = await page.locator('text=Welcome to Zevronat AI').isVisible().catch(() => false);
  console.log('🔐 Login page visible:', loginVisible);

  if (loginVisible) {
    // Test OTP flow - sign up
    console.log('\n📝 Testing OTP Signup flow...');

    // Click sign up
    await page.click('text=Don\'t have an account? Sign up');
    await page.waitForTimeout(500);

    // Fill email
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.fill('input[id="name"]', 'Test User');

    // Set date of birth (must be 13+)
    const dob = '2000-01-01';
    await page.fill('input[type="date"]', dob);

    // Submit to send OTP
    await page.click('button:has-text("Create Account & Send OTP")');
    await page.waitForTimeout(2000);

    // Check for OTP step
    const otpStepVisible = await page.locator('text=Verify Your Email').isVisible().catch(() => false);
    console.log('📨 OTP step visible:', otpStepVisible);

    if (otpStepVisible) {
      // Check console for OTP code
      console.log('✅ OTP step reached - check console above for OTP code');

      // Get OTP from localStorage
      const otpData = await page.evaluate(() => {
        const store = JSON.parse(localStorage.getItem('zevronat_otp_codes') || '{}');
        return store['test@example.com'];
      });
      console.log('🔑 OTP from localStorage:', otpData);

      if (otpData && otpData.code) {
        // Enter OTP
        await page.fill('input[id="otp"]', otpData.code);
        await page.click('button:has-text("Verify & Continue")');
        await page.waitForTimeout(3000);

        // Check if redirected to chat
        const chatVisible = await page.locator('textarea, [contenteditable="true"]').isVisible().catch(() => false);
        console.log('💬 Chat input visible after OTP:', chatVisible);

        if (chatVisible) {
          // Test sending a longer message (code request)
          console.log('\n🧪 Testing longer message (code request)...');
          const testMessage = 'Create a React component for a modern dashboard with charts';

          await page.fill('textarea, [contenteditable="true"]', testMessage);
          // Send button is an icon button with Send icon (bg-indigo-600 when not loading)
          await page.click('button.bg-indigo-600, button:has(svg.lucide-send)');

          // Wait for response
          await page.waitForTimeout(15000);

          // Check for blank screen / response
          const messages = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').count();
          console.log('📝 Message bubbles count:', messages);

          await page.screenshot({ path: 'after-message.png', fullPage: true });
          console.log('📸 Screenshot: after-message.png');

          // Check for any errors in the last response
          const lastResponse = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').last().textContent().catch(() => '');
          console.log('📄 Last response preview:', lastResponse.substring(0, 200));
        }
      }
    }
  } else {
    // Already logged in - check chat directly
    console.log('✅ Already logged in, testing chat...');
    await page.waitForTimeout(1000);

    const chatInput = page.locator('textarea, [contenteditable="true"]').first();
    const chatVisible = await chatInput.isVisible().catch(() => false);
    console.log('💬 Chat input visible:', chatVisible);

    if (chatVisible) {
      const testMessage = 'Create a React component for a modern dashboard with charts';
      await chatInput.fill(testMessage);
      // Send button is an icon button with Send icon (bg-indigo-600 when not loading)
      await page.click('button.bg-indigo-600, button:has(svg.lucide-send)');

      await page.waitForTimeout(15000);

      await page.screenshot({ path: 'after-message.png', fullPage: true });
      console.log('📸 Screenshot: after-message.png');

      const messages = await page.locator('[role="article"], .prose, [class*="MessageBubble"]').count();
      console.log('📝 Message bubbles count:', messages);
    }
  }

  // Keep browser open for manual inspection
  console.log('\n⏸️ Browser staying open for manual inspection...');
  await page.waitForTimeout(60000);

  await browser.close();
}

testApp().catch(console.error);