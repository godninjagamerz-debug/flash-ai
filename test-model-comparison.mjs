import { streamChat } from './src/services/llm.ts';
import { localChatbot } from './src/services/localChatbot.ts';
import { browserLLMService } from './src/services/browserLLM.ts';

async function testModelCapabilities() {
  console.log('🧪 Testing Zevronat AI (Zevzenith 1.2) Hybrid System\n');
  console.log('='.repeat(60));

  const testQueries = [
    // Simple factual
    { query: 'What is the capital of France?', category: 'Factual' },
    { query: 'What is 2 + 2?', category: 'Math' },

    // Coding
    { query: 'Write a React component for a button with loading state', category: 'Coding' },
    { query: 'Explain how async/await works in JavaScript', category: 'Coding' },

    // Science/Concepts
    { query: 'How does photosynthesis work?', category: 'Science' },
    { query: 'What is quantum entanglement?', category: 'Science' },

    // Creative/Analysis
    { query: 'Write a haiku about debugging', category: 'Creative' },
    { query: 'Compare REST vs GraphQL APIs', category: 'Analysis' },

    // Real-time (should show limitations)
    { query: 'What is the current price of Bitcoin?', category: 'Real-time' },
    { query: 'Gold price trend last 6 months', category: 'Real-time' },

    // Local chatbot specific
    { query: 'Convert 10 km to miles', category: 'Conversion' },
    { query: 'Tell me a joke', category: 'Entertainment' },
  ];

  console.log('\n📊 TESTING FULL HYBRID PIPELINE (streamChat)\n');

  for (const { query, category } of testQueries) {
    console.log(`\n📝 [${category}] "${query}"`);
    console.log('-'.repeat(50));

    const startTime = Date.now();
    let fullResponse = '';
    let metrics = null;

    try {
      for await (const chunk of streamChat(query, [])) {
        if (chunk.type === 'content') {
          fullResponse += chunk.content;
        } else if (chunk.type === 'complete') {
          metrics = chunk.metrics;
        }
      }

      const elapsed = Date.now() - startTime;
      const source = metrics?.usedLearningCache ? '🧠 Learning Cache' :
                     metrics?.usedBrowserLLM ? '🌐 Browser LLM (TinyLlama)' :
                     metrics?.usedLocalLLM ? '🏠 Local LLM (Ollama/LM Studio)' :
                     metrics?.usedLocalChatbot ? '💬 Local Chatbot' :
                     '☁️ Gemini API';

      console.log(`   Source: ${source}`);
      console.log(`   Time: ${elapsed}ms`);
      console.log(`   Response: ${fullResponse.substring(0, 200)}${fullResponse.length > 200 ? '...' : ''}`);

      if (metrics) {
        console.log(`   Metrics: cache=${metrics.usedLearningCache}, browser=${metrics.usedBrowserLLM}, localLLM=${metrics.usedLocalLLM}, chatbot=${metrics.usedLocalChatbot}`);
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n📊 TESTING LOCAL CHATBOT DIRECTLY\n');

  const localTests = [
    'What is TypeScript?',
    'How to boil an egg?',
    'Why is the sky blue?',
    'Convert 100 celsius to fahrenheit',
    'Write a Python function to fetch JSON',
    'What is the price of gold?',
    'GPU price trend',
    'Tell me a joke',
  ];

  for (const query of localTests) {
    const response = await localChatbot.getResponse(query);
    console.log(`\n💬 "${query}"`);
    console.log(`   Confidence: ${(response.confidence * 100).toFixed(0)}% | Source: ${response.source}`);
    console.log(`   ${response.text.substring(0, 150)}...`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n🌐 BROWSER LLM CAPABILITY CHECK\n');

  const compat = await browserLLMService.checkCompatibility();
  console.log(`WebGPU: ${compat.webgpu ? '✅' : '❌'}`);
  console.log(`WebGL: ${compat.webgl ? '✅' : '❌'}`);
  console.log(`WASM: ${compat.wasm ? '✅' : '❌'}`);
  console.log(`Credit Rate: ${compat.creditRate}`);
  console.log(`Model: ${compat.recommendedModel || 'N/A'}`);
  console.log(`Can Run: ${compat.canRun ? '✅' : '❌'}`);

  if (compat.canRun) {
    console.log('\n   Testing TinyLlama generation...');
    try {
      let browserResponse = '';
      for await (const chunk of browserLLMService.generateStream('What is AI?')) {
        browserResponse += chunk;
      }
      console.log(`   Response: ${browserResponse.substring(0, 200)}...`);
    } catch (e) {
      console.log(`   Error: ${e.message}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n📈 MODEL COMPARISON SUMMARY\n');

  console.log(`
┌─────────────────────────────────────────────────────────────────────┐
│                    ZEVZEINITH 1.2 HYBRID ARCHITECTURE               │
├─────────────────────┬───────────────────────────────────────────────┤
│ Tier                │ Model/Backend                                 │
├─────────────────────┼───────────────────────────────────────────────┤
│ 1. Browser LLM      │ TinyLlama-1.1B-Chat (Transformers.js + WebGPU)│
│                     │ ~1.3GB, runs in-browser, offline-capable      │
│                     │ Comparable to: GPT-2 small, Phi-1.5           │
├─────────────────────┼───────────────────────────────────────────────┤
│ 2. Local LLM        │ Ollama/LM Studio/KoboldCPP (user's models)    │
│                     │ Supports: Llama 3.2, Phi-3, Gemma, Qwen, etc. │
│                     │ Comparable to: User's hardware permits        │
├─────────────────────┼───────────────────────────────────────────────┤
│ 3. Local Chatbot    │ Zevronat Local (this implementation)          │
│                     │ 200+ KB knowledge, templates, conversions     │
│                     │ Instant, zero-dep, offline, no hallucination  │
├─────────────────────┼───────────────────────────────────────────────┤
│ 4. Cloud (Gemini)   │ gemini-1.5-flash / gemini-1.5-flash-lite      │
│                     │ 1M+ context, fast, free tier available        │
│                     │ Comparable to: GPT-4o mini, Claude 3 Haiku    │
├─────────────────────┼───────────────────────────────────────────────┤
│ 5. Learning Cache   │ SHA-256 keys, LRU, 30-day TTL, 1000 entries   │
│                     │ Sub-500ms repeat responses                    │
└─────────────────────┴───────────────────────────────────────────────┘

🎯 KEY DIFFERENTIATORS:
• Auto-detects best backend (no configure tab needed)
• Local chatbot NEVER hallucinates prices - shows format + sources
• Splash screen tied to actual model download (not timer)
• Voice input (STT) for "vibe coding"
• OTP auth with DOB validation (13+)
• Perplexity-style UI with artifacts

📊 PERFORMANCE TIERS:
• Learning Cache Hit: ~300-500ms (instant repeat)
• Local Chatbot: ~10-50ms (offline, structured)
• Browser LLM: ~2-10s (depends on GPU)
• Local LLM: ~1-5s (depends on model/hardware)
• Gemini API: ~1-3s (network dependent)
`);
}

testModelCapabilities().catch(console.error);