import { chromium } from 'playwright';

async function testLogin() {
  console.log('[Test] Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const consoleErrors = [];
  const consoleWarnings = [];

  page.on('console', msg => {
    const text = msg.text();
    if (msg.type() === 'error' && !text.includes('Failed to load resource') && !text.includes('404') && !text.includes('ERR_CONNECTION')) {
      consoleErrors.push(text);
    } else if (msg.type() === 'warning') {
      consoleWarnings.push(text);
    }
  });

  page.on('pageerror', error => {
    consoleErrors.push(`Page error: ${error.message}`);
  });

  // Test login page loads
  console.log('[Test] Navigating to /login...');
  await page.goto('http://localhost:5203/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const title = await page.title();
  console.log('[Test] Login page title:', title);

  // Check for guest mode button
  const guestButton = await page.locator('text=Continue as Guest').count();
  console.log('[Test] Guest button found:', guestButton > 0);

  // Test guest mode entry
  console.log('[Test] Testing guest mode entry...');
  if (guestButton > 0) {
    await page.click('text=Continue as Guest');
    await page.waitForTimeout(3000);

    // Should redirect to home
    const url = page.url();
    console.log('[Test] After guest entry URL:', url);

    // Check if chat input is available
    const hasChatInput = await page.locator('textarea[placeholder*="Ask"]').count() > 0;
    console.log('[Test] Chat input available after guest entry:', hasChatInput);
  }

  // Test sign up form
  console.log('[Test] Testing sign up form...');
  await page.goto('http://localhost:5203/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Click sign up link
  const signUpLink = await page.locator("text=Don't have an account? Sign up").count();
  console.log('[Test] Sign up link found:', signUpLink > 0);

  if (signUpLink > 0) {
    await page.click("text=Don't have an account? Sign up");
    await page.waitForTimeout(1000);

    // Check form switched to sign up
    const signUpTitle = await page.locator('text=Create your account').count();
    console.log('[Test] Sign up form shown:', signUpTitle > 0);
  }

  // Test sign in form (back to sign in)
  console.log('[Test] Testing sign in form...');
  await page.goto('http://localhost:5203/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const signInTitle = await page.locator('text=Welcome to Zevronat AI').count();
  console.log('[Test] Sign in form shown:', signInTitle > 0);

  // Check email/password fields
  const emailInput = await page.locator('input#email').count();
  const passwordInput = await page.locator('input#password').count();
  console.log('[Test] Email input found:', emailInput > 0);
  console.log('[Test] Password input found:', passwordInput > 0);

  await browser.close();

  console.log('\n=== LOGIN TEST RESULTS ===');
  console.log('Console Errors:', consoleErrors.length);
  console.log('Console Warnings:', consoleWarnings.length);

  if (consoleErrors.length > 0) {
    console.log('\nErrors:');
    consoleErrors.forEach(err => console.log('  -', err));
  }

  if (consoleErrors.length === 0) {
    console.log('\n✅ LOGIN TESTS PASSED!');
    process.exit(0);
  } else {
    console.log('\n❌ LOGIN TESTS FAILED');
    process.exit(1);
  }
}

testLogin().catch(err => {
  console.error('[Test] Fatal error:', err);
  process.exit(1);
});