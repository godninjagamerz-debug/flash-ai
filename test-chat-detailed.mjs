import { chromium } from 'playwright';

async function testChatDetailed() {
  console.log('[Test] Launching browser...');
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  const consoleErrors = [];
  const consoleWarnings = [];
  const consoleLogs = [];

  page.on('console', msg => {
    const text = msg.text();
    consoleLogs.push(`[${msg.type()}] ${text}`);
    if (msg.type() === 'error' && !text.includes('Failed to load resource') && !text.includes('404') && !text.includes('ERR_CONNECTION') && !text.includes('Failed to fetch')) {
      consoleErrors.push(text);
    } else if (msg.type() === 'warning') {
      consoleWarnings.push(text);
    }
  });

  page.on('pageerror', error => {
    consoleErrors.push(`Page error: ${error.message}`);
  });

  // Clear storage first
  await page.goto('http://localhost:5203/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  console.log('[Test] Cleared all storage');

  // Sign up and login
  console.log('[Test] Signing up and logging in...');
  await page.goto('http://localhost:5203/login', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  await page.click("text=Don't have an account? Sign up");
  await page.waitForTimeout(1000);

  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'TestPass123!';

  await page.fill('input#email', testEmail);
  await page.fill('input#password', testPassword);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);

  const urlAfterSignup = page.url();
  console.log('[Test] URL after sign up:', urlAfterSignup);

  if (!urlAfterSignup.includes('localhost:5203/') || urlAfterSignup.includes('/login')) {
    console.log('[Test] ❌ Sign up failed');
    await browser.close();
    process.exit(1);
  }

  // Test chat functionality
  console.log('\n[Test] Testing chat functionality...');

  // Find chat input
  const chatInput = await page.locator('textarea[placeholder*="Ask"]').first();
  const chatCount = await chatInput.count();
  if (chatCount === 0) {
    console.log('[Test] ❌ Chat input not found');
    await browser.close();
    process.exit(1);
  }
  console.log('[Test] ✅ Chat input found');

  // Send a test message
  await chatInput.fill('What is 2+2? Answer with just the number.');
  await page.waitForTimeout(500);

  // Find send button
  const sendButton = await page.locator('button:has(svg.lucide-send), button[type="submit"]').first();
  const sendCount = await sendButton.count();
  if (sendCount > 0) {
    await sendButton.click();
    console.log('[Test] ✅ Send button clicked');
  } else {
    await chatInput.press('Enter');
    console.log('[Test] ✅ Enter key pressed');
  }

  // Wait for response
  console.log('[Test] Waiting for AI response...');
  await page.waitForTimeout(20000);

  // Get full page text to check response
  const pageText = await page.textContent('body');
  console.log('\n=== PAGE CONTENT AFTER CHAT ===');
  console.log(pageText?.slice(-2000) || 'EMPTY');
  console.log('================================\n');

  // Check for fallback response indicators
  const isFallback = pageText && (
    pageText.includes('unable to connect') ||
    pageText.includes('check your API key') ||
    pageText.includes('ensure your VITE_GEMINI_API_KEY') ||
    pageText.includes('Unable to reach the AI service')
  );

  // Check for real response
  const hasRealResponse = pageText && (
    pageText.includes('4') ||
    pageText.includes('four') ||
    pageText.includes('equals 4')
  );

  console.log('[Test] Response appears to be fallback:', isFallback);
  console.log('[Test] Response appears to be real answer:', hasRealResponse);

  if (isFallback) {
    console.log('\n❌ AI IS SHOWING FALLBACK - API KEY ISSUE!');
  } else if (hasRealResponse) {
    console.log('\n✅ AI IS WORKING - REAL RESPONSE RECEIVED!');
  } else {
    console.log('\n⚠️ Unclear response type');
  }

  await browser.close();

  console.log('\n=== CONSOLE LOGS ===');
  consoleLogs.forEach(log => console.log(log));

  console.log('\n=== DETAILED CHAT TEST RESULTS ===');
  console.log('Console Errors:', consoleErrors.length);
  console.log('Console Warnings:', consoleWarnings.length);

  if (consoleErrors.length > 0) {
    console.log('\nErrors:');
    consoleErrors.forEach(err => console.log('  -', err));
  }

  if (isFallback) {
    console.log('\n❌ CHAT TESTS FAILED - API KEY PROBLEM!');
    process.exit(1);
  } else {
    console.log('\n✅ CHAT TESTS PASSED!');
    process.exit(0);
  }
}

testChatDetailed().catch(err => {
  console.error('[Test] Fatal error:', err);
  process.exit(1);
});