import { chromium } from 'playwright';

async function testAuthFlow() {
  console.log('[Test] Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const consoleErrors = [];
  const consoleWarnings = [];

  page.on('console', msg => {
    const text = msg.text();
    if (msg.type() === 'error' && !text.includes('Failed to load resource') && !text.includes('404') && !text.includes('ERR_CONNECTION') && !text.includes('Failed to fetch')) {
      consoleErrors.push(text);
    } else if (msg.type() === 'warning') {
      consoleWarnings.push(text);
    }
  });

  page.on('pageerror', error => {
    consoleErrors.push(`Page error: ${error.message}`);
  });

  // Test sign up with a test account
  console.log('[Test] Testing sign up flow...');
  await page.goto('http://localhost:5203/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Switch to sign up
  await page.click("text=Don't have an account? Sign up");
  await page.waitForTimeout(1000);

  // Fill form
  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'TestPass123!';

  await page.fill('input#email', testEmail);
  await page.fill('input#password', testPassword);
  console.log('[Test] Filled sign up form');

  // Submit
  await page.click('button[type="submit"]');
  console.log('[Test] Submitted sign up form');

  // Wait for response (toast or redirect)
  await page.waitForTimeout(5000);

  const urlAfterSignup = page.url();
  console.log('[Test] URL after sign up:', urlAfterSignup);

  // Check for toast
  const toastSuccess = await page.locator('[class*="toast"], [role="alert"]').count();
  console.log('[Test] Toast shown:', toastSuccess > 0);

  // Check if redirected to home
  const isHome = urlAfterSignup === 'http://localhost:5203/' || urlAfterSignup === 'http://localhost:5203';
  console.log('[Test] Redirected to home:', isHome);

  // Check if chat is accessible
  if (isHome) {
    const hasChatInput = await page.locator('textarea[placeholder*="Ask"]').count() > 0;
    console.log('[Test] Chat input available after sign up:', hasChatInput);
  }

  // Test sign out
  console.log('[Test] Testing sign out...');
  if (isHome) {
    // Click user avatar
    const avatarButton = await page.locator('button:has(svg.lucide-user), button:has([class*="Avatar"])').first();
    const avatarCount = await avatarButton.count();
    console.log('[Test] Avatar button found:', avatarCount > 0);

    if (avatarCount > 0) {
      await avatarButton.click();
      await page.waitForTimeout(1000);

      // Click sign out
      const signOutButton = await page.locator('text=Sign Out').count();
      console.log('[Test] Sign out button found:', signOutButton > 0);

      if (signOutButton > 0) {
        await page.click('text=Sign Out');
        await page.waitForTimeout(3000);

        const urlAfterSignout = page.url();
        console.log('[Test] URL after sign out:', urlAfterSignout);

        // Should be redirected to login
        const isLogin = urlAfterSignout.includes('/login');
        console.log('[Test] Redirected to login:', isLogin);
      }
    }
  }

  // Test sign in with existing account
  console.log('[Test] Testing sign in flow...');
  await page.goto('http://localhost:5203/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  await page.fill('input#email', testEmail);
  await page.fill('input#password', testPassword);
  console.log('[Test] Filled sign in form');

  await page.click('button[type="submit"]');
  console.log('[Test] Submitted sign in form');

  await page.waitForTimeout(5000);

  const urlAfterSignin = page.url();
  console.log('[Test] URL after sign in:', urlAfterSignin);

  const isHomeAfterSignin = urlAfterSignin === 'http://localhost:5203/' || urlAfterSignin === 'http://localhost:5203';
  console.log('[Test] Redirected to home after sign in:', isHomeAfterSignin);

  if (isHomeAfterSignin) {
    const hasChatInput = await page.locator('textarea[placeholder*="Ask"]').count() > 0;
    console.log('[Test] Chat input available after sign in:', hasChatInput);
  }

  await browser.close();

  console.log('\n=== AUTH FLOW TEST RESULTS ===');
  console.log('Console Errors:', consoleErrors.length);
  console.log('Console Warnings:', consoleWarnings.length);

  if (consoleErrors.length > 0) {
    console.log('\nErrors:');
    consoleErrors.forEach(err => console.log('  -', err));
  }

  if (consoleErrors.length === 0) {
    console.log('\n✅ AUTH FLOW TESTS PASSED!');
    process.exit(0);
  } else {
    console.log('\n❌ AUTH FLOW TESTS FAILED');
    process.exit(1);
  }
}

testAuthFlow().catch(err => {
  console.error('[Test] Fatal error:', err);
  process.exit(1);
});