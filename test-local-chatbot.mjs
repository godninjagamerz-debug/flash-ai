// Quick test of the local chatbot with web search
import { localChatbot, getLocalResponse } from './src/services/localChatbot.ts';

async function test() {
  console.log('Testing Local Chatbot MAXIMUM EDITION...\n');
  
  // Test 1: Greeting
  console.log('--- Test 1: Greeting ---');
  let result = await getLocalResponse('Hello!');
  console.log('Response:', result?.text?.substring(0, 100));
  console.log('Source:', result?.source);
  console.log('Confidence:', result?.confidence);
  
  // Test 2: Math
  console.log('\n--- Test 2: Math ---');
  result = await getLocalResponse('What is 15 * 7?');
  console.log('Response:', result?.text);
  console.log('Source:', result?.source);
  
  // Test 3: Definition
  console.log('\n--- Test 3: Definition ---');
  result = await getLocalResponse('What is JavaScript?');
  console.log('Response:', result?.text?.substring(0, 150));
  console.log('Source:', result?.source);
  
  // Test 4: Unit conversion
  console.log('\n--- Test 4: Unit Conversion ---');
  result = await getLocalResponse('Convert 10 km to miles');
  console.log('Response:', result?.text);
  console.log('Source:', result?.source);
  
  // Test 5: Web search trigger - price
  console.log('\n--- Test 5: Price Query (Web Search Trigger) ---');
  result = await getLocalResponse('What is the current price of gold?');
  console.log('Response:', result?.text?.substring(0, 200));
  console.log('Source:', result?.source);
  console.log('Metadata:', JSON.stringify(result?.metadata, null, 2));
  
  // Test 6: Web search trigger - weather
  console.log('\n--- Test 6: Weather Query (Web Search Trigger) ---');
  result = await getLocalResponse('Weather in New York');
  console.log('Response:', result?.text?.substring(0, 200));
  console.log('Source:', result?.source);
  console.log('Metadata:', JSON.stringify(result?.metadata, null, 2));
  
  // Test 7: Force web search
  console.log('\n--- Test 7: Force Web Search ---');
  result = await localChatbot.forceWebSearch('Latest AI news November 2024');
  console.log('Response:', result?.text?.substring(0, 200));
  console.log('Source:', result?.source);
  console.log('Metadata:', JSON.stringify(result?.metadata, null, 2));
  
  // Test 8: Search history
  console.log('\n--- Test 8: Search History ---');
  const history = localChatbot.getSearchHistory();
  console.log('Search history count:', history.length);
  history.forEach(h => console.log(' -', h.query, '|', h.sources.length, 'sources'));
  
  // Test 9: Cache stats
  console.log('\n--- Test 9: Cache Stats ---');
  console.log(localChatbot.getCacheStats());
  
  console.log('\n✅ All tests completed!');
}

test().catch(console.error);
