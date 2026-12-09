#!/usr/bin/env node
/**
 * Benchmark Comparison Tool
 * 
 * Compares Zevzenith 1.1 results with Claude Sonnet 4.6 results
 * Generates detailed comparison report
 */

import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { promises as fs } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface BenchmarkRun {
  suiteName: string;
  suiteVersion: string;
  model: string;
  startTime: number;
  endTime: number;
  results: Array<{
    taskId: string;
    model: string;
    timestamp: number;
    response: string;
    latencyMs: number;
    tokensUsed: number;
    scores: Record<string, number>;
    totalScore: number;
    passed: boolean;
    details: Array<{ criterion: string; score: number; reasoning: string }>;
    errors?: string[];
  }>;
  summary: {
    totalTasks: number;
    passedTasks: number;
    averageScore: number;
    categoryScores: Record<string, { avg: number; count: number }>;
    totalLatencyMs: number;
    totalTokens: number;
  };
}

async function compareBenchmarks() {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║       Zevzenith 1.1 vs Claude Sonnet 4.6 Comparison         ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');

  // Find latest Zevzenith results
  const files = await fs.readdir(__dirname);
  const zevzenithFiles = files
    .filter(f => f.startsWith('benchmark-results-zevzenith-') && f.endsWith('.json'))
    .sort()
    .reverse();

  if (zevzenithFiles.length === 0) {
    console.log('❌ No Zevzenith benchmark results found. Run benchmark-runner.mjs first.');
    process.exit(1);
  }

  const zevzenithPath = resolve(__dirname, zevzenithFiles[0]);
  console.log(`📂 Loading Zevzenith results: ${zevzenithFiles[0]}`);
  const zevzenithRun: BenchmarkRun = JSON.parse(await fs.readFile(zevzenithPath, 'utf-8'));

  // Check for Claude results
  const claudeFiles = files
    .filter(f => f.startsWith('benchmark-results-claude-') && f.endsWith('.json'))
    .sort()
    .reverse();

  if (claudeFiles.length === 0) {
    console.log('\n⚠️  No Claude Sonnet 4.6 results found.');
    console.log('Please run the same benchmark tasks through Claude and save as:');
    console.log('  benchmark-results-claude-<timestamp>.json');
    console.log('\nExpected format:');
    console.log(JSON.stringify({
      suiteName: 'Zevzenith 1.1 Benchmark Suite',
      suiteVersion: '1.0.0',
      model: 'claude-sonnet-4.6',
      startTime: Date.now(),
      endTime: Date.now(),
      results: [{
        taskId: 'coding-react-component',
        model: 'claude-sonnet-4.6',
        timestamp: Date.now(),
        response: '[Claude response here]',
        latencyMs: 0,
        tokensUsed: 0,
        scores: { type_safety: 1, accessibility: 1, functionality: 1, code_quality: 1, testing: 1 },
        totalScore: 1,
        passed: true,
        details: []
      }],
      summary: { totalTasks: 1, passedTasks: 1, averageScore: 1, categoryScores: {}, totalLatencyMs: 0, totalTokens: 0 }
    }, null, 2));
    process.exit(1);
  }

  const claudePath = resolve(__dirname, claudeFiles[0]);
  console.log(`📂 Loading Claude results: ${claudeFiles[0]}`);
  const claudeRun: BenchmarkRun = JSON.parse(await fs.readFile(claudePath, 'utf-8'));

  // Load task definitions
  const { ALL_BENCHMARK_TASKS } = await import('./dist/assets/engine-7aPgaDB3.js');

  // Compare
  console.log('\n📊 COMPARISON RESULTS');
  console.log('══════════════════════\n');

  const comparisons = [];
  let zevzenithWins = 0;
  let claudeWins = 0;
  let ties = 0;

  for (const zResult of zevzenithRun.results) {
    const cResult = claudeRun.results.find(r => r.taskId === zResult.taskId);
    if (!cResult) {
      console.log(`⚠️  No Claude result for ${zResult.taskId}`);
      continue;
    }

    const task = ALL_BENCHMARK_TASKS.find(t => t.id === zResult.taskId);
    const zScore = zResult.totalScore;
    const cScore = cResult.totalScore;
    const diff = zScore - cScore;
    
    let winner = 'TIE';
    if (diff > 0.05) { winner = 'Zevzenith'; zevzenithWins++; }
    else if (diff < -0.05) { winner = 'Claude'; claudeWins++; }
    else { ties++; }

    comparisons.push({
      taskId: zResult.taskId,
      taskName: task?.name,
      category: task?.category,
      zevzenithScore: zScore,
      claudeScore: cScore,
      difference: diff,
      winner
    });

    const zStatus = zResult.passed ? '✅' : '❌';
    const cStatus = cResult.passed ? '✅' : '❌';
    const winnerIcon = winner === 'Zevzenith' ? '🟢' : winner === 'Claude' ? '🔵' : '⚪';
    
    console.log(`${winnerIcon} ${zResult.taskId} (${task?.category})`);
    console.log(`   Zevzenith: ${(zScore*100).toFixed(1)}% ${zStatus} | Claude: ${(cScore*100).toFixed(1)}% ${cStatus} | Diff: ${(diff*100).toFixed(1)}%`);
  }

  console.log('\n🏆 OVERALL SUMMARY');
  console.log('══════════════════');
  console.log(`Tasks compared: ${comparisons.length}`);
  console.log(`Zevzenith wins: ${zevzenithWins}`);
  console.log(`Claude wins: ${claudeWins}`);
  console.log(`Ties: ${ties}`);
  console.log(`\nZevzenith avg: ${(zevzenithRun.summary.averageScore*100).toFixed(1)}%`);
  console.log(`Claude avg: ${(claudeRun.summary.averageScore*100).toFixed(1)}%`);

  const overallWinner = zevzenithWins > claudeWins ? 'Zevzenith 1.1' : claudeWins > zevzenithWins ? 'Claude Sonnet 4.6' : 'TIE';
  console.log(`\n🏅 Overall: ${overallWinner}`);

  // By category
  console.log('\n📈 BY CATEGORY:');
  const categories = [...new Set(comparisons.map(c => c.category))];
  for (const cat of categories) {
    const catComps = comparisons.filter(c => c.category === cat);
    const zAvg = catComps.reduce((s, c) => s + c.zevzenithScore, 0) / catComps.length;
    const cAvg = catComps.reduce((s, c) => s + c.claudeScore, 0) / catComps.length;
    const catWinner = zAvg > cAvg ? 'Zevzenith' : cAvg > zAvg ? 'Claude' : 'Tie';
    console.log(`  ${cat}: Zevzenith ${(zAvg*100).toFixed(1)}% vs Claude ${(cAvg*100).toFixed(1)}% → ${catWinner}`);
  }

  // Export comparison report
  const report = {
    benchmarkSuite: zevzenithRun.suiteName,
    suiteVersion: zevzenithRun.suiteVersion,
    models: ['zevzenith-1.1', 'claude-sonnet-4.6'],
    timestamp: Date.now(),
    taskComparisons: comparisons,
    summary: {
      totalCompared: comparisons.length,
      zevzenithWins,
      claudeWins,
      ties,
      zevzenithAvgScore: zevzenithRun.summary.averageScore,
      claudeAvgScore: claudeRun.summary.averageScore,
      overallWinner
    }
  };

  const outputPath = resolve(__dirname, `comparison-report-${Date.now()}.json`);
  await fs.writeFile(outputPath, JSON.stringify(report, null, 2));
  console.log(`\n💾 Comparison report saved: ${outputPath}`);
}

// Run
compareBenchmarks().catch(console.error);