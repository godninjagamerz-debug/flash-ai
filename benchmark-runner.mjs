#!/usr/bin/env node
/**
 * Zevzenith 1.1 Benchmark Runner
 * 
 * Runs the benchmark suite against the local Zevzenith 1.1 model
 * and outputs structured results for comparison with Claude Sonnet 4.6
 */

import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Add project root to module resolution
process.chdir(__dirname);

// Dynamic import of the benchmark service
async function runBenchmark() {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║       Zevzenith 1.1 Benchmark Suite v1.0.0                  ║');
  console.log('║       Comparing against Claude Sonnet 4.6 baseline          ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');

  try {
    // Import the built module
    const { runBenchmarkSuite, ALL_BENCHMARK_TASKS, exportBenchmarkResults } = 
      await import('./dist/assets/engine-7aPgaDB3.js');
    
    console.log(`📋 Loaded ${ALL_BENCHMARK_TASKS.length} benchmark tasks:`);
    
    // Group by category
    const byCategory = ALL_BENCHMARK_TASKS.reduce((acc, task) => {
      if (!acc[task.category]) acc[task.category] = [];
      acc[task.category].push(task);
      return acc;
    }, {} as Record<string, typeof ALL_BENCHMARK_TASKS>);
    
    for (const [cat, tasks] of Object.entries(byCategory)) {
      console.log(`  ${cat}: ${tasks.length} tasks`);
      for (const t of tasks) {
        console.log(`    - ${t.id}: ${t.name} (${t.difficulty})`);
      }
    }
    console.log('');

    // Run full benchmark
    console.log('🚀 Starting benchmark run...');
    const startTime = Date.now();
    
    const run = await runBenchmarkSuite('zevzenith-1.1');
    
    const totalTime = Date.now() - startTime;
    console.log(`\n✅ Benchmark completed in ${totalTime}ms\n`);

    // Print summary
    console.log('📊 RESULTS SUMMARY');
    console.log('══════════════════');
    console.log(`Model: ${run.model}`);
    console.log(`Tasks: ${run.summary.totalTasks}`);
    console.log(`Passed: ${run.summary.passedTasks}/${run.summary.totalTasks} (${(run.summary.passedTasks/run.summary.totalTasks*100).toFixed(1)}%)`);
    console.log(`Average Score: ${(run.summary.averageScore*100).toFixed(1)}%`);
    console.log(`Total Latency: ${run.summary.totalLatencyMs}ms`);
    console.log(`Total Tokens: ${run.summary.totalTokens.toLocaleString()}`);
    console.log('');

    console.log('📈 BY CATEGORY:');
    for (const [cat, data] of Object.entries(run.summary.categoryScores)) {
      if (data.count > 0) {
        console.log(`  ${cat}: ${(data.avg*100).toFixed(1)}% avg (${data.count} tasks)`);
      }
    }
    console.log('');

    console.log('📝 PER-TASK RESULTS:');
    for (const result of run.results) {
      const task = ALL_BENCHMARK_TASKS.find(t => t.id === result.taskId);
      const status = result.passed ? '✅ PASS' : '❌ FAIL';
      console.log(`  ${status} ${result.taskId} (${task?.category}): ${(result.totalScore*100).toFixed(1)}% - ${result.latencyMs}ms`);
      if (result.errors?.length) {
        console.log(`      Error: ${result.errors[0]}`);
      }
    }

    // Export results
    const outputPath = resolve(__dirname, `benchmark-results-zevzenith-${Date.now()}.json`);
    await import('fs').then(fs => fs.promises.writeFile(outputPath, exportBenchmarkResults(run)));
    console.log(`\n💾 Results exported to: ${outputPath}`);

    // Print comparison template
    console.log('\n📋 COMPARISON TEMPLATE FOR CLAUDE SONNET 4.6:');
    console.log('═══════════════════════════════════════════════');
    console.log('Run the SAME prompts through Claude Sonnet 4.6 and record:');
    console.log('');
    for (const result of run.results) {
      const task = ALL_BENCHMARK_TASKS.find(t => t.id === result.taskId);
      console.log(`Task: ${result.taskId} (${task?.category})`);
      console.log(`Prompt: ${task?.prompt.substring(0, 100)}...`);
      console.log(`Expected capabilities: ${task?.expectedCapabilities.join(', ')}`);
      console.log(`Evaluation criteria: ${task?.evaluationCriteria.map(c => c.name).join(', ')}`);
      console.log(`Zevzenith score: ${(result.totalScore*100).toFixed(1)}%`);
      console.log(`Claude score: [FILL IN]`);
      console.log('---');
    }

    return run;

  } catch (error) {
    console.error('❌ Benchmark failed:', error);
    process.exit(1);
  }
}

// Run if executed directly
runBenchmark();