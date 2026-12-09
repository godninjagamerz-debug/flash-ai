import { chromium } from 'playwright';

async function testApp() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') console.log('❌ CONSOLE ERROR:', msg.text());
    else if (msg.type() === 'warning') console.log('⚠️ CONSOLE WARN:', msg.text());
    else if (msg.type() === 'log' && (msg.text().includes('[Zevronat AI]') || msg.text().includes('[Learning Cache]'))) console.log('🔍 LOG:', msg.text());
  });

  page.on('pageerror', error => console.log('💥 PAGE ERROR:', error.message));

  console.log('🌐 Navigating to http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(15000);

  const loginVisible = await page.locator('text=Welcome to Zevronat AI').isVisible().catch(() => false);
  console.log('🔐 Login page visible:', loginVisible);

  if (!loginVisible) {
    console.log('✅ Already logged in');
    await page.waitForTimeout(2000);

    const chatInput = page.locator('textarea').first();
    await chatInput.fill('What is the capital of France?');
    await page.click('button.bg-indigo-600, button:has(svg.lucide-send)');

    await page.waitForTimeout(5000);

    // Get all text content from the page
    const pageText = await page.textContent('body');
    
    // Check for key elements
    console.log('📄 Page contains "Paris":', pageText?.includes('Paris'));
    console.log('📄 Page contains "capital":', pageText?.includes('capital'));
    console.log('📄 Page contains "France":', pageText?.includes('France'));
    
    // Get message elements more specifically
    const messageGroups = await page.locator('[class*="group"][class*="flex"]').count();
    console.log('📝 Message group count:', messageGroups);
    
    // Check for specific message content
    const userMsgElements = await page.locator('text=What is the capital').count();
    console.log('👤 User message elements:', userMsgElements);
    
    // Check for AI response elements
    const aiMsgElements = await page.locator('text=Zevzenith').count();
    console.log('🤖 AI label elements:', aiMsgElements);
    
    // Get the actual response content
    const responseDivs = await page.locator('[class*="flex"][class*="flex-col"][class*="gap"]').allTextContents();
    console.log('📄 Response divs:', responseDivs);

    // Get all text from message bubbles - target the actual content divs
    const messageContentDivs = await page.locator('[class*="prose"], [class*="whitespace-pre-wrap"], [class*="break-words"]').allTextContents();
    console.log('📄 Message content divs:', messageContentDivs);

    // Get text from all elements that look like message bubbles
    const bubbles = await page.locator('div[class*="group"][class*="flex"]').allTextContents();
    console.log('📄 Group flex divs:', bubbles);

    // Get the page HTML for debugging
    const pageHtml = await page.content();
    const aiMessageSection = pageHtml.substring(pageHtml.indexOf('Zevzenith'), pageHtml.indexOf('Zevzenith') + 2000);
    console.log('📄 HTML around Zevzenith:', aiMessageSection);

    // More specific: find message bubbles by their structure
    const userBubbles = await page.locator('div[class*="rounded-tr-sm"]').allTextContents();
    console.log('📄 User bubbles (rounded-tr-sm):', userBubbles);

    const aiBubbles = await page.locator('div[class*="rounded-tl-sm"]').allTextContents();
    console.log('📄 AI bubbles (rounded-tl-sm):', aiBubbles);

    // Check for ReactMarkdown content
    const markdownContent = await page.locator('[class*="prose"]').allTextContents();
    console.log('📄 Prose content:', markdownContent);

    // Get all text from the chat area
    const chatArea = await page.locator('main, [class*="flex-1"][class*="flex"]').first().textContent();
    console.log('📄 Chat area text (first 500 chars):', chatArea?.substring(0, 500));

    await page.screenshot({ path: 'verify-response.png', fullPage: true });
    console.log('📸 Screenshot: verify-response.png');
  }

  console.log('\n⏸️ Browser staying open...');
  await page.waitForTimeout(30000);
  await browser.close();
}

testApp().catch(console.error);
