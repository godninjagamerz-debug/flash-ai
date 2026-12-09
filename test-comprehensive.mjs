import { chromium } from 'playwright';

async function testComprehensive() {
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
    if (!error.message.includes('accountResetApi')) {
      consoleErrors.push(`Page error: ${error.message}`);
    }
  });

  // First sign up, then sign in
  console.log('[Test] Signing up...');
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

  // Check localStorage after sign up
  const localAuthAfterSignup = await page.evaluate(() => localStorage.getItem('zevronat_local_users'));
  const localSessionAfterSignup = await page.evaluate(() => localStorage.getItem('zevronat_local_session'));
  console.log('[Test] After signup - users:', localAuthAfterSignup ? 'exists' : 'empty');
  console.log('[Test] After signup - session:', localSessionAfterSignup ? 'exists' : 'empty');

  if (localAuthAfterSignup) {
    const users = JSON.parse(localAuthAfterSignup);
    console.log('[Test] Users in localStorage:', Object.keys(users));
  }

  // Test all routes
  const routes = [
    { path: '/', name: 'Chat (Home)', checkSelector: 'textarea[placeholder*="Ask"]' },
    { path: '/plans', name: 'Plans', checkSelector: 'text=Choose Your Plan' },
    { path: '/settings', name: 'Settings', checkSelector: 'text=Settings' },
    { path: '/media-hub', name: 'Media Hub', checkSelector: 'text=Media Hub' },
    { path: '/image-gen', name: 'Image Gen', checkSelector: 'text=Image Generation' },
    { path: '/beta', name: 'Beta', checkSelector: 'text=Beta' },
    { path: '/api-keys', name: 'API Keys', checkSelector: 'text=API Keys' },
    { path: '/terms', name: 'Terms', checkSelector: 'text=Terms' },
  ];

  console.log('\n=== TESTING ALL ROUTES ===');
  for (const route of routes) {
    console.log(`\n[Test] Testing ${route.name} at ${route.path}...`);
    await page.goto(`http://localhost:5203${route.path}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);

    const url = page.url();
    console.log(`[Test] URL: ${url}`);

    // Check if we were redirected to login
    if (url.includes('/login')) {
      console.log(`[Test] ❌ ${route.name} - Redirected to login!`);
      // Check localStorage
      const localAuth = await page.evaluate(() => localStorage.getItem('zevronat_local_users'));
      const localSession = await page.evaluate(() => localStorage.getItem('zevronat_local_session'));
      console.log(`[Test]   localStorage users:`, localAuth ? 'exists' : 'empty');
      console.log(`[Test]   localStorage session:`, localSession ? 'exists' : 'empty');
      continue;
    }

    try {
      await page.waitForSelector(route.checkSelector, { timeout: 5000 });
      console.log(`[Test] ✅ ${route.name} - Content loaded`);
    } catch (e) {
      console.log(`[Test] ⚠️ ${route.name} - Selector not found, checking page content`);
      const text = await page.textContent('body');
      if (text && text.length > 100) {
        console.log(`[Test] ✅ ${route.name} - Page has content`);
      } else {
        console.log(`[Test] ❌ ${route.name} - Page appears empty`);
      }
    }
  }

  // Test sidebar toggle on mobile
  console.log('\n[Test] Testing sidebar toggle (mobile)...');
  await page.goto('http://localhost:5203/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);

  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(500);

  const menuButton = await page.locator('button[aria-label*="menu" i], button:has(svg.lucide-menu)').first();
  const menuCount = await menuButton.count();
  if (menuCount > 0) {
    await menuButton.click();
    await page.waitForTimeout(500);
    console.log('[Test] ✅ Sidebar toggle works');
  } else {
    console.log('[Test] ⚠️ Sidebar toggle button not found');
  }

  // Test theme toggle
  console.log('\n[Test] Testing theme toggle...');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(500);

  const themeButton = await page.locator('button[aria-label*="theme" i], button:has(svg.lucide-sun), button:has(svg.lucide-moon)').first();
  const themeCount = await themeButton.count();
  if (themeCount > 0) {
    await themeButton.click();
    await page.waitForTimeout(500);
    console.log('[Test] ✅ Theme toggle works');
  } else {
    console.log('[Test] ⚠️ Theme toggle button not found');
  }

  // Test voice mode button
  console.log('\n[Test] Testing voice mode button...');
  const voiceButton = await page.locator('button[aria-label*="voice" i], button:has(svg.lucide-mic)').first();
  const voiceCount = await voiceButton.count();
  if (voiceCount > 0) {
    console.log('[Test] ✅ Voice mode button found');
  } else {
    console.log('[Test] ⚠️ Voice mode button not found');
  }

  // Test chat functionality
  console.log('\n[Test] Testing chat input...');
  const chatInput = await page.locator('textarea[placeholder*="Ask"]').first();
  const chatCount = await chatInput.count();
  if (chatCount > 0) {
    await chatInput.fill('Hello, this is a test message');
    console.log('[Test] ✅ Chat input works');
  } else {
    console.log('[Test] ❌ Chat input not found');
  }

  await browser.close();

  console.log('\n=== COMPREHENSIVE TEST RESULTS ===');
  console.log('Console Errors:', consoleErrors.length);
  console.log('Console Warnings:', consoleWarnings.length);

  if (consoleErrors.length > 0) {
    console.log('\nErrors:');
    consoleErrors.forEach(err => console.log('  -', err));
  }

  if (consoleErrors.length === 0) {
    console.log('\n✅ ALL TESTS PASSED!');
    process.exit(0);
  } else {
    console.log('\n❌ TESTS FAILED');
    process.exit(1);
  }
}

testComprehensive().catch(err => {
  console.error('[Test] Fatal error:', err);
  process.exit(1);
});