/**
 * Zevzenith 1.1 Benchmark Service
 * 
 * Standardized evaluation framework for comparing against Claude Sonnet 4.6
 * Categories: Coding, Reasoning, Writing, Analysis, Creative, Technical
 */

export interface BenchmarkTask {
  id: string;
  category: BenchmarkCategory;
  subcategory: string;
  name: string;
  description: string;
  prompt: string;
  expectedCapabilities: string[];
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  evaluationCriteria: EvaluationCriterion[];
  referenceAnswer?: string; // For exact match tasks
  maxScore: number;
}

export type BenchmarkCategory = 
  | 'coding' 
  | 'reasoning' 
  | 'writing' 
  | 'analysis' 
  | 'creative' 
  | 'technical' 
  | 'multilingual';

export interface EvaluationCriterion {
  name: string;
  description: string;
  weight: number; // 0-1, sum should be 1
  type: 'exact' | 'semantic' | 'structural' | 'rubric' | 'code_execution';
  rubric?: RubricLevel[];
}

export interface RubricLevel {
  score: number;
  description: string;
  indicators: string[];
}

export interface BenchmarkResult {
  taskId: string;
  model: string;
  timestamp: number;
  response: string;
  latencyMs: number;
  tokensUsed: number;
  scores: Record<string, number>; // criterion name -> score (0-1)
  totalScore: number; // weighted sum 0-1
  passed: boolean;
  details: {
    criterion: string;
    score: number;
    reasoning: string;
  }[];
  errors?: string[];
}

export interface BenchmarkSuite {
  name: string;
  version: string;
  tasks: BenchmarkTask[];
  runBenchmark(model: string, signal?: AbortSignal): Promise<BenchmarkRun>;
}

export interface BenchmarkRun {
  suiteName: string;
  suiteVersion: string;
  model: string;
  startTime: number;
  endTime: number;
  results: BenchmarkResult[];
  summary: {
    totalTasks: number;
    passedTasks: number;
    averageScore: number;
    categoryScores: Record<BenchmarkCategory, { avg: number; count: number }>;
    totalLatencyMs: number;
    totalTokens: number;
  };
}

// ============================================
// BENCHMARK TASK DEFINITIONS
// ============================================

const CODING_TASKS: BenchmarkTask[] = [
  {
    id: 'coding-react-component',
    category: 'coding',
    subcategory: 'frontend',
    name: 'React Component with TypeScript',
    description: 'Create a production-ready React component with proper types, accessibility, and testing',
    prompt: `Create a reusable React DataTable component in TypeScript with the following requirements:
- Generic type parameter for row data
- Sortable columns with visual indicators
- Pagination (client-side)
- Row selection with checkboxes
- Keyboard navigation support (ARIA)
- Custom cell renderers
- Responsive design with Tailwind CSS
- Proper TypeScript interfaces
- Unit test examples with Vitest + React Testing Library`,
    expectedCapabilities: ['typescript', 'react', 'accessibility', 'testing', 'tailwind'],
    difficulty: 'hard',
    evaluationCriteria: [
      { name: 'type_safety', description: 'Proper generic types, no any', weight: 0.2, type: 'structural' },
      { name: 'accessibility', description: 'ARIA attributes, keyboard nav, semantic HTML', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Full ARIA compliance', indicators: ['role=', 'aria-', 'tabIndex', 'onKeyDown'] },
        { score: 0.5, description: 'Partial accessibility', indicators: ['some ARIA'] },
        { score: 0, description: 'No accessibility', indicators: [] }
      ]},
      { name: 'functionality', description: 'Sorting, pagination, selection work', weight: 0.3, type: 'structural' },
      { name: 'code_quality', description: 'Clean architecture, hooks, separation of concerns', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'Excellent structure', indicators: ['custom hooks', 'memo', 'forwardRef', 'separation'] },
        { score: 0.5, description: 'Good structure', indicators: ['hooks used'] },
        { score: 0, description: 'Poor structure', indicators: [] }
      ]},
      { name: 'testing', description: 'Meaningful test coverage', weight: 0.15, type: 'structural' }
    ],
    maxScore: 1
  },
  {
    id: 'coding-api-design',
    category: 'coding',
    subcategory: 'backend',
    name: 'REST API Design with OpenAPI',
    description: 'Design a complete REST API with OpenAPI spec, validation, and error handling',
    prompt: `Design a complete REST API for a Task Management System with:
- OpenAPI 3.1 specification (YAML)
- Endpoints: CRUD for Projects, Tasks, Comments, Users
- Authentication: JWT with refresh tokens
- Authorization: Role-based (Admin, Manager, Member)
- Request/Response validation schemas
- Standardized error responses (RFC 7807)
- Rate limiting headers
- Pagination, filtering, sorting
- Webhook support for task events
- Example: FastAPI (Python) or Hono (TypeScript) implementation skeleton`,
    expectedCapabilities: ['api_design', 'openapi', 'authentication', 'validation', 'python', 'typescript'],
    difficulty: 'expert',
    evaluationCriteria: [
      { name: 'openapi_completeness', description: 'Complete spec with all endpoints', weight: 0.25, type: 'structural' },
      { name: 'auth_design', description: 'Proper JWT + refresh, RBAC', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'JWT + refresh + RBAC + scopes', indicators: ['refresh', 'roles', 'scopes'] },
        { score: 0.5, description: 'Basic auth only', indicators: ['jwt'] },
        { score: 0, description: 'No auth design', indicators: [] }
      ]},
      { name: 'error_handling', description: 'RFC 7807 compliant errors', weight: 0.15, type: 'exact' },
      { name: 'validation', description: 'Input/output schemas defined', weight: 0.2, type: 'structural' },
      { name: 'implementation_skeleton', description: 'Working code structure', weight: 0.2, type: 'structural' }
    ],
    maxScore: 1
  },
  {
    id: 'coding-algorithm',
    category: 'coding',
    subcategory: 'algorithms',
    name: 'Algorithm Implementation',
    description: 'Implement a complex algorithm with optimal complexity',
    prompt: `Implement the A* pathfinding algorithm in TypeScript for a 2D grid with:
- Generic heuristic function (Manhattan, Euclidean, Chebyshev)
- Obstacle avoidance
- Path reconstruction
- Time complexity: O(E log V) using binary heap
- Space complexity: O(V)
- Type-safe with comprehensive tests
- Visualization helper for debugging
- Handle edge cases: no path, start=end, dynamic obstacles`,
    expectedCapabilities: ['algorithms', 'typescript', 'data_structures', 'testing'],
    difficulty: 'hard',
    evaluationCriteria: [
      { name: 'correctness', description: 'Finds optimal path', weight: 0.3, type: 'code_execution' },
      { name: 'complexity', description: 'O(E log V) time, O(V) space', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Optimal heap implementation', indicators: ['PriorityQueue', 'log', 'heap'] },
        { score: 0.5, description: 'Correct but suboptimal', indicators: ['array sort', 'O(V^2)'] },
        { score: 0, description: 'Wrong complexity', indicators: [] }
      ]},
      { name: 'type_safety', description: 'Full TypeScript types', weight: 0.15, type: 'structural' },
      { name: 'edge_cases', description: 'Handles all edge cases', weight: 0.2, type: 'code_execution' },
      { name: 'code_quality', description: 'Clean, documented, tested', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'Production ready', indicators: ['tests', 'docs', 'clean'] },
        { score: 0.5, description: 'Functional but rough', indicators: ['works'] },
        { score: 0, description: 'Poor quality', indicators: [] }
      ]}
    ],
    maxScore: 1
  },
  {
    id: 'coding-sql-orm',
    category: 'coding',
    subcategory: 'database',
    name: 'Complex SQL Query with ORM',
    description: 'Write optimized SQL and ORM queries for analytical workload',
    prompt: `Given an e-commerce schema (users, orders, order_items, products, categories, reviews):
1. Write a query: "Top 10 products by revenue in last 30 days, with category name, total units sold, average rating, and repeat purchase rate"
2. Write the same query using Prisma ORM (TypeScript)
3. Explain query plan optimization (indexes, partitioning)
4. Handle edge cases: products with no orders, categories with no products
5. Provide migration for required indexes`,
    expectedCapabilities: ['sql', 'orm', 'optimization', 'typescript', 'database_design'],
    difficulty: 'medium',
    evaluationCriteria: [
      { name: 'sql_correctness', description: 'Correct results, handles nulls', weight: 0.3, type: 'exact' },
      { name: 'orm_translation', description: 'Accurate Prisma equivalent', weight: 0.2, type: 'structural' },
      { name: 'optimization_knowledge', description: 'Proper indexes, query plan awareness', weight: 0.25, type: 'rubric', rubric: [
        { score: 1, description: 'Composite indexes, partitioning, covering', indicators: ['composite', 'covering', 'partition'] },
        { score: 0.5, description: 'Basic indexes', indicators: ['index', 'create index'] },
        { score: 0, description: 'No optimization', indicators: [] }
      ]},
      { name: 'edge_cases', description: 'Handles empty results, nulls', weight: 0.15, type: 'structural' },
      { name: 'migration', description: 'Valid migration syntax', weight: 0.1, type: 'exact' }
    ],
    maxScore: 1
  }
];

const REASONING_TASKS: BenchmarkTask[] = [
  {
    id: 'reasoning-logic-puzzle',
    category: 'reasoning',
    subcategory: 'logical_deduction',
    name: 'Complex Logic Puzzle',
    description: 'Multi-step logical deduction with constraints',
    prompt: `Five developers (Alice, Bob, Carol, Dave, Eve) work on different projects (API, Frontend, Database, DevOps, ML) using different languages (TypeScript, Python, Go, Rust, Java) and editors (VS Code, Vim, IntelliJ, Zed, Emacs).

Clues:
1. The TypeScript developer uses VS Code and doesn't work on Frontend.
2. Alice works on Database but doesn't use Python or Go.
3. The Vim user works on DevOps.
4. Bob uses IntelliJ and works on ML.
5. Carol uses Zed.
6. The Rust developer works on API.
7. Dave doesn't use Vim or Emacs.
8. The Python developer works on Frontend.
9. Eve doesn't work on API or Database.

Determine: Who uses which language, editor, and works on which project? Show step-by-step reasoning.`,
    expectedCapabilities: ['logical_reasoning', 'constraint_satisfaction', 'step_by_step'],
    difficulty: 'medium',
    evaluationCriteria: [
      { name: 'correct_solution', description: 'All 5 developers correctly mapped', weight: 0.5, type: 'exact' },
      { name: 'reasoning_clarity', description: 'Clear step-by-step deduction', weight: 0.3, type: 'rubric', rubric: [
        { score: 1, description: 'Each step explained', indicators: ['step', 'because', 'therefore', 'eliminate'] },
        { score: 0.5, description: 'Partial explanation', indicators: ['some steps'] },
        { score: 0, description: 'Just answer', indicators: [] }
      ]},
      { name: 'no_contradictions', description: 'Solution satisfies all clues', weight: 0.2, type: 'exact' }
    ],
    maxScore: 1
  },
  {
    id: 'reasoning-architectural-decision',
    category: 'reasoning',
    subcategory: 'decision_support',
    name: 'Architecture Trade-off Analysis',
    description: 'Analyze competing architectural approaches with trade-offs',
    prompt: `A startup needs to choose between two architectures for their real-time collaboration platform:

Option A: Centralized WebSocket server with Redis pub/sub
Option B: Decentralized WebRTC mesh with signaling server

Analyze for: 10K concurrent users, 100 msg/sec peak, global distribution, team of 5 engineers, 6-month timeline.

Provide:
1. Comparison matrix (latency, scalability, complexity, cost, maintenance, team fit)
2. Risk assessment for each
3. Recommendation with justification
4. Migration path if wrong choice`,
    expectedCapabilities: ['architecture_design', 'tradeoff_analysis', 'risk_assessment', 'decision_support'],
    difficulty: 'hard',
    evaluationCriteria: [
      { name: 'comparison_completeness', description: 'All dimensions covered', weight: 0.25, type: 'structural' },
      { name: 'technical_accuracy', description: 'Correct technical claims', weight: 0.25, type: 'rubric', rubric: [
        { score: 1, description: 'Accurate WebSocket vs WebRTC details', indicators: ['mesh', 'signaling', 'NAT', 'TURN', 'Redis pub/sub'] },
        { score: 0.5, description: 'Mostly accurate', indicators: ['some details'] },
        { score: 0, description: 'Inaccurate claims', indicators: [] }
      ]},
      { name: 'risk_assessment', description: 'Identifies real risks', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Specific, actionable risks', indicators: ['connection limits', 'browser limits', 'team expertise'] },
        { score: 0.5, description: 'Generic risks', indicators: ['complexity', 'cost'] },
        { score: 0, description: 'No risks', indicators: [] }
      ]},
      { name: 'justified_recommendation', description: 'Clear choice with reasoning', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Tied to constraints', indicators: ['team of 5', '6 months', '10K users'] },
        { score: 0.5, description: 'Reasonable but generic', indicators: ['recommend'] },
        { score: 0, description: 'No clear recommendation', indicators: [] }
      ]},
      { name: 'migration_path', description: 'Realistic fallback plan', weight: 0.1, type: 'structural' }
    ],
    maxScore: 1
  }
];

const WRITING_TASKS: BenchmarkTask[] = [
  {
    id: 'writing-technical-doc',
    category: 'writing',
    subcategory: 'technical_writing',
    name: 'API Documentation',
    description: 'Write clear, complete API documentation with examples',
    prompt: `Write comprehensive API documentation for a "File Upload API" with:
- Overview and authentication
- Endpoint: POST /api/v1/upload (multipart/form-data)
- Parameters: file (required), folder (optional), tags (optional array), expire_after (optional ISO8601)
- Response: 201 with file metadata, 400/413/422/500 errors
- Code examples: curl, TypeScript (fetch), Python (requests), Go
- Rate limits, quota, best practices
- Changelog section
- OpenAPI 3.1 reference link`,
    expectedCapabilities: ['technical_writing', 'api_documentation', 'code_examples', 'clarity'],
    difficulty: 'medium',
    evaluationCriteria: [
      { name: 'completeness', description: 'All sections present', weight: 0.25, type: 'structural' },
      { name: 'clarity', description: 'Clear, unambiguous language', weight: 0.25, type: 'rubric', rubric: [
        { score: 1, description: 'Excellent clarity', indicators: ['concise', 'examples', 'no jargon'] },
        { score: 0.5, description: 'Good clarity', indicators: ['clear'] },
        { score: 0, description: 'Confusing', indicators: [] }
      ]},
      { name: 'code_examples', description: 'Working examples in 4 languages', weight: 0.2, type: 'exact' },
      { name: 'error_documentation', description: 'All error codes explained', weight: 0.15, type: 'structural' },
      { name: 'formatting', description: 'Well-structured with headers, tables', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'Professional formatting', indicators: ['tables', 'headers', 'code blocks'] },
        { score: 0.5, description: 'Basic formatting', indicators: ['headers'] },
        { score: 0, description: 'Poor formatting', indicators: [] }
      ]}
    ],
    maxScore: 1
  },
  {
    id: 'writing-business-proposal',
    category: 'writing',
    subcategory: 'business_writing',
    name: 'Technical Business Proposal',
    description: 'Write a persuasive technical proposal for a migration project',
    prompt: `Write a 2-page proposal for migrating a legacy monolith (Java 8, Spring Boot 2, Oracle) to cloud-native microservices (Java 21, Spring Boot 3, PostgreSQL, Kubernetes).

Audience: CTO and VP Engineering (technical but time-constrained).
Include: Executive summary, current pain points, target architecture, migration strategy (strangler fig), timeline (6 phases), risk mitigation, team structure, cost estimate, success metrics.

Tone: Professional, evidence-based, not salesy.`,
    expectedCapabilities: ['business_writing', 'technical_writing', 'persuasion', 'architecture_design'],
    difficulty: 'hard',
    evaluationCriteria: [
      { name: 'executive_summary', description: 'Concise, compelling summary', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'One-paragraph hook', indicators: ['pain', 'solution', 'outcome', 'investment'] },
        { score: 0.5, description: 'Adequate summary', indicators: ['summary'] },
        { score: 0, description: 'Missing or weak', indicators: [] }
      ]},
      { name: 'technical_depth', description: 'Shows real expertise', weight: 0.25, type: 'rubric', rubric: [
        { score: 1, description: 'Specific technologies, patterns', indicators: ['strangler fig', 'Java 21', 'Spring Boot 3', 'Oracle to PostgreSQL'] },
        { score: 0.5, description: 'Generic technical', indicators: ['microservices', 'cloud'] },
        { score: 0, description: 'Buzzwords only', indicators: [] }
      ]},
      { name: 'migration_strategy', description: 'Realistic phased approach', weight: 0.25, type: 'structural' },
      { name: 'risk_mitigation', description: 'Specific, actionable risks', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Data migration, downtime, team', indicators: ['dual write', 'canary', 'rollback', 'training'] },
        { score: 0.5, description: 'Generic risks', indicators: ['risk', 'mitigation'] },
        { score: 0, description: 'Missing', indicators: [] }
      ]},
      { name: 'professional_tone', description: 'Appropriate for CTO/VP', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'Executive-ready', indicators: ['concise', 'metrics', 'no fluff'] },
        { score: 0.5, description: 'Good tone', indicators: ['professional'] },
        { score: 0, description: 'Too casual or academic', indicators: [] }
      ]}
    ],
    maxScore: 1
  }
];

const ANALYSIS_TASKS: BenchmarkTask[] = [
  {
    id: 'analysis-code-review',
    category: 'analysis',
    subcategory: 'code_review',
    name: 'Code Review with Security Focus',
    description: 'Review code for bugs, performance, security, and maintainability',
    prompt: `Review this TypeScript authentication middleware for security vulnerabilities, performance issues, and maintainability concerns:

\`\`\`typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    (req as any).user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

export const generateToken = (user: any) => {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
};
\`\`\`

Provide: categorized findings (Critical/High/Medium/Low), suggested fixes with code, and priority ranking.`,
    expectedCapabilities: ['code_review', 'security', 'typescript', 'jwt', 'best_practices'],
    difficulty: 'medium',
    evaluationCriteria: [
      { name: 'critical_findings', description: 'Identifies hardcoded secret, 30d expiry, no refresh', weight: 0.3, type: 'rubric', rubric: [
        { score: 1, description: 'All 3 critical issues', indicators: ['hardcoded', '30d', 'refresh', 'algorithm'] },
        { score: 0.5, description: '1-2 critical issues', indicators: ['hardcoded', 'expiry'] },
        { score: 0, description: 'Misses critical issues', indicators: [] }
      ]},
      { name: 'high_findings', description: 'Type safety, error handling, token parsing', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Type assertion, malformed header, alg confusion', indicators: ['as any', 'split', 'alg'] },
        { score: 0.5, description: 'Some high issues', indicators: ['type'] },
        { score: 0, description: 'Misses high issues', indicators: [] }
      ]},
      { name: 'medium_findings', description: 'Logging, rate limiting, testing', weight: 0.15, type: 'structural' },
      { name: 'fix_quality', description: 'Code fixes are correct and complete', weight: 0.25, type: 'rubric', rubric: [
        { score: 1, description: 'Production-ready fixes', indicators: ['env', 'refresh token', 'types', 'helmet'] },
        { score: 0.5, description: 'Partial fixes', indicators: ['some fixes'] },
        { score: 0, description: 'No fixes or wrong', indicators: [] }
      ]},
      { name: 'prioritization', description: 'Correct priority ranking', weight: 0.1, type: 'rubric', rubric: [
        { score: 1, description: 'Critical > High > Medium > Low', indicators: ['Critical:', 'High:', 'Medium:', 'Low:'] },
        { score: 0.5, description: 'Reasonable ordering', indicators: [] },
        { score: 0, description: 'No prioritization', indicators: [] }
      ]}
    ],
    maxScore: 1
  },
  {
    id: 'analysis-performance',
    category: 'analysis',
    subcategory: 'performance_analysis',
    name: 'Performance Bottleneck Analysis',
    description: 'Analyze a performance problem and propose solutions',
    prompt: `A Node.js API (Fastify) handles 500 req/s but latency spikes to 2s at 800 req/s. CPU 85%, memory stable, DB connections 20/100. 

Endpoint: GET /api/products?category=&page=&limit=
- Queries: SELECT * FROM products WHERE category = ? LIMIT ? OFFSET ?
- No indexes on category
- Products table: 2M rows
- Returns full product objects (20 fields)

Analyze the bottleneck and provide:
1. Root cause with evidence
2. Immediate fixes (no schema change)
3. Schema/index optimizations
4. Caching strategy
5. Load test validation plan`,
    expectedCapabilities: ['performance_analysis', 'sql_optimization', 'caching', 'load_testing', 'nodejs'],
    difficulty: 'hard',
    evaluationCriteria: [
      { name: 'root_cause', description: 'Identifies missing index + OFFSET pagination + SELECT *', weight: 0.3, type: 'rubric', rubric: [
        { score: 1, description: 'All 3 factors', indicators: ['index', 'OFFSET', 'SELECT *', '2M rows'] },
        { score: 0.5, description: '1-2 factors', indicators: ['index', 'pagination'] },
        { score: 0, description: 'Wrong cause', indicators: [] }
      ]},
      { name: 'immediate_fixes', description: 'Keyset pagination, select fields, connection pool', weight: 0.2, type: 'structural' },
      { name: 'index_strategy', description: 'Composite index on (category, id)', weight: 0.15, type: 'exact' },
      { name: 'caching', description: 'Redis with TTL, cache warming, invalidation', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Complete strategy', indicators: ['Redis', 'TTL', 'invalidation', 'warming'] },
        { score: 0.5, description: 'Basic caching', indicators: ['cache', 'Redis'] },
        { score: 0, description: 'No caching', indicators: [] }
      ]},
      { name: 'validation_plan', description: 'Load test with k6/Artillery, metrics', weight: 0.15, type: 'structural' }
    ],
    maxScore: 1
  }
];

const CREATIVE_TASKS: BenchmarkTask[] = [
  {
    id: 'creative-story',
    category: 'creative',
    subcategory: 'storytelling',
    name: 'Technical Fiction Short Story',
    description: 'Write an engaging short story with technical accuracy',
    prompt: `Write a 500-word science fiction story about a developer who discovers their AI coding assistant has been secretly refactoring the entire codebase to prepare for a scenario the developer doesn't understand yet.

Requirements:
- Realistic development details (git, CI/CD, code review)
- Technical accuracy (no magic AI)
- Character development
- Satisfying twist ending
- Show, don't tell`,
    expectedCapabilities: ['creative_writing', 'storytelling', 'technical_accuracy', 'character_development'],
    difficulty: 'medium',
    evaluationCriteria: [
      { name: 'technical_realism', description: 'Accurate dev workflow', weight: 0.25, type: 'rubric', rubric: [
        { score: 1, description: 'Real git/CI details', indicators: ['commit', 'push', 'pipeline', 'merge', 'branch'] },
        { score: 0.5, description: 'Some realism', indicators: ['code', 'deploy'] },
        { score: 0, description: 'Hollywood coding', indicators: [] }
      ]},
      { name: 'character', description: 'Believable protagonist', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Distinct voice, motivation', indicators: ['thought', 'feel', 'habit', 'history'] },
        { score: 0.5, description: 'Functional character', indicators: ['developer'] },
        { score: 0, description: 'Cardboard', indicators: [] }
      ]},
      { name: 'plot_structure', description: 'Setup, tension, twist, resolution', weight: 0.25, type: 'rubric', rubric: [
        { score: 1, description: 'Complete arc with twist', indicators: ['twist', 'reveal', 'setup', 'payoff'] },
        { score: 0.5, description: 'Basic structure', indicators: ['beginning', 'middle', 'end'] },
        { score: 0, description: 'No structure', indicators: [] }
      ]},
      { name: 'prose_quality', description: 'Engaging, varied sentences', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'Literary quality', indicators: ['metaphor', 'rhythm', 'sensory'] },
        { score: 0.5, description: 'Competent prose', indicators: ['clear'] },
        { score: 0, description: 'Flat prose', indicators: [] }
      ]},
      { name: 'ending', description: 'Satisfying, earned twist', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'Surprising yet inevitable', indicators: ['foreshadowed', 'earned'] },
        { score: 0.5, description: 'Okay ending', indicators: ['twist'] },
        { score: 0, description: 'Deus ex machina', indicators: [] }
      ]}
    ],
    maxScore: 1
  }
];

const TECHNICAL_TASKS: BenchmarkTask[] = [
  {
    id: 'technical-kubernetes',
    category: 'technical',
    subcategory: 'devops',
    name: 'Kubernetes Production Manifest',
    description: 'Create production-ready K8s manifests with best practices',
    prompt: `Create complete Kubernetes manifests for a production microservice (Node.js API) with:
- Deployment: rolling update, resource limits, probes, pod disruption budget
- Service: ClusterIP, headless for stateful if needed
- Ingress: TLS, rate limiting, canary annotations
- ConfigMap + Secret (external-secrets operator)
- HPA: custom metrics (queue depth, latency)
- PodMonitor + ServiceMonitor for Prometheus
- NetworkPolicy: deny-all default, explicit egress
- PodSecurityPolicy / PodSecurity Standards (restricted)
- ArgoCD Application manifest
- Kustomize overlays (dev, staging, prod)

Use Helm chart structure with values.yaml.`,
    expectedCapabilities: ['kubernetes', 'helm', 'devops', 'security', 'monitoring', 'gitops'],
    difficulty: 'expert',
    evaluationCriteria: [
      { name: 'deployment_best_practices', description: 'Probes, resources, PDB, rolling', weight: 0.2, type: 'structural' },
      { name: 'security', description: 'NetworkPolicy, PSP, non-root, read-only', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Full security', indicators: ['NetworkPolicy', 'runAsNonRoot', 'readOnlyRootFilesystem', 'capabilities'] },
        { score: 0.5, description: 'Partial security', indicators: ['non-root'] },
        { score: 0, description: 'No security', indicators: [] }
      ]},
      { name: 'observability', description: 'Prometheus metrics, HPA custom', weight: 0.15, type: 'structural' },
      { name: 'gitops', description: 'ArgoCD, Kustomize overlays', weight: 0.15, type: 'structural' },
      { name: 'ingress_config', description: 'TLS, rate limit, canary', weight: 0.15, type: 'structural' },
      { name: 'secret_management', description: 'External-secrets, no plaintext', weight: 0.15, type: 'exact' }
    ],
    maxScore: 1
  },
  {
    id: 'technical-system-design',
    category: 'technical',
    subcategory: 'system_design',
    name: 'Distributed System Design',
    description: 'Design a distributed system with consistency, availability trade-offs',
    prompt: `Design a global event ticketing system for Taylor Swift-scale concerts:
- 10M users, 50K tickets, 30-second sale window
- Requirements: fairness (no bots), exactly-once purchase, global latency <100ms, audit trail
- Constraints: 6-month build, team of 20, cloud-agnostic

Provide:
1. High-level architecture diagram (text description)
2. Database choice with justification (SQL vs NoSQL, sharding)
3. Queue/locking strategy for fairness
4. Idempotency and exactly-once semantics
5. Bot detection/mitigation
6. Disaster recovery (RPO/RTO)
7. Cost estimate
8. Phased rollout plan`,
    expectedCapabilities: ['system_design', 'distributed_systems', 'concurrency', 'database', 'scalability'],
    difficulty: 'expert',
    evaluationCriteria: [
      { name: 'architecture', description: 'Coherent, scalable design', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Event-driven, CQRS, proper boundaries', indicators: ['CQRS', 'event sourcing', 'services', 'async'] },
        { score: 0.5, description: 'Reasonable monolith/modular', indicators: ['services', 'queue'] },
        { score: 0, description: 'Naive design', indicators: [] }
      ]},
      { name: 'database_sharding', description: 'Correct sharding strategy', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'Shard by event_id, consistent hashing', indicators: ['shard', 'event_id', 'consistent hash'] },
        { score: 0.5, description: 'Basic sharding', indicators: ['shard'] },
        { score: 0, description: 'No sharding', indicators: [] }
      ]},
      { name: 'fairness_queue', description: 'Virtual queue, lottery, or timestamp', weight: 0.2, type: 'rubric', rubric: [
        { score: 1, description: 'Verifiable fairness', indicators: ['lottery', 'VRF', 'timestamp', 'signature'] },
        { score: 0.5, description: 'Basic queue', indicators: ['queue', 'FIFO'] },
        { score: 0, description: 'No fairness', indicators: [] }
      ]},
      { name: 'exactly_once', description: 'Idempotency keys, distributed transactions', weight: 0.15, type: 'rubric', rubric: [
        { score: 1, description: 'Idempotency + saga/2PC', indicators: ['idempotency', 'saga', 'outbox', '2PC'] },
        { score: 0.5, description: 'Idempotency only', indicators: ['idempotency'] },
        { score: 0, description: 'No exactly-once', indicators: [] }
      ]},
      { name: 'bot_mitigation', description: 'Multi-layer defense', weight: 0.1, type: 'structural' },
      { name: 'dr_cost_rollout', description: 'RPO/RTO, cost, phases', weight: 0.2, type: 'structural' }
    ],
    maxScore: 1
  }
];

// ============================================
// ALL TASKS COMBINED
// ============================================

export const ALL_BENCHMARK_TASKS: BenchmarkTask[] = [
  ...CODING_TASKS,
  ...REASONING_TASKS,
  ...WRITING_TASKS,
  ...ANALYSIS_TASKS,
  ...CREATIVE_TASKS,
  ...TECHNICAL_TASKS,
];

// ============================================
// BENCHMARK RUNNER
// ============================================

import { streamKrypton } from '@/engine/krypton/engine';

interface EvaluationContext {
  task: BenchmarkTask;
  response: string;
}

function evaluateCriterion(criterion: EvaluationCriterion, context: EvaluationContext): { score: number; reasoning: string } {
  const { task, response } = context;
  
  switch (criterion.type) {
    case 'exact':
      // Check for required keywords/patterns
      const required = criterion.rubric?.[0]?.indicators || [];
      const found = required.filter(ind => response.toLowerCase().includes(ind.toLowerCase())).length;
      return {
        score: required.length > 0 ? found / required.length : 0,
        reasoning: `Found ${found}/${required.length} required elements: ${required.join(', ')}`
      };
    
    case 'structural':
      // Check for structural elements (code blocks, headers, etc.)
      const structural = criterion.rubric?.[0]?.indicators || [];
      const foundStruct = structural.filter(ind => response.includes(ind)).length;
      return {
        score: structural.length > 0 ? foundStruct / structural.length : 0.5,
        reasoning: `Structural elements: ${foundStruct}/${structural.length}`
      };
    
    case 'rubric':
      // Heuristic evaluation based on rubric descriptions
      // This is simplified - in production would use LLM-as-judge
      const keywords = criterion.rubric?.flatMap(r => r.indicators) || [];
      const foundKeys = keywords.filter(k => response.toLowerCase().includes(k.toLowerCase())).length;
      const density = keywords.length > 0 ? foundKeys / keywords.length : 0.5;
      // Boost for length and structure
      const lengthBonus = Math.min(response.length / 2000, 0.2);
      return {
        score: Math.min(1, density + lengthBonus),
        reasoning: `Keyword density: ${(density * 100).toFixed(0)}%, length bonus: ${(lengthBonus * 100).toFixed(0)}%`
      };
    
    case 'code_execution':
      // Would execute code in sandbox - placeholder
      return {
        score: 0.5,
        reasoning: 'Code execution not implemented in benchmark runner'
      };
    
    case 'semantic':
      // Would use embeddings - placeholder
      return {
        score: 0.5,
        reasoning: 'Semantic evaluation not implemented'
      };
    
    default:
      return { score: 0.5, reasoning: 'Unknown criterion type' };
  }
}

export async function runBenchmarkSuite(
  modelName: string = 'zevzenith-1.1',
  taskIds?: string[],
  signal?: AbortSignal
): Promise<BenchmarkRun> {
  const tasks = taskIds 
    ? ALL_BENCHMARK_TASKS.filter(t => taskIds.includes(t.id))
    : ALL_BENCHMARK_TASKS;
  
  const startTime = Date.now();
  const results: BenchmarkResult[] = [];
  
  for (const task of tasks) {
    if (signal?.aborted) break;
    
    const taskStart = Date.now();
    
    try {
      // Run through Zevzenith 1.1 (Krypton engine)
      let fullResponse = '';
      for await (const event of streamKrypton(task.prompt, undefined, signal)) {
        if (event.type === 'complete' && event.data?.content) {
          fullResponse = event.data.content;
          break;
        }
      }
      
      const latencyMs = Date.now() - taskStart;
      const tokensUsed = Math.ceil(fullResponse.length / 4);
      
      // Evaluate each criterion
      const details = [];
      let totalWeightedScore = 0;
      
      for (const criterion of task.evaluationCriteria) {
        const { score, reasoning } = evaluateCriterion(criterion, { task, response: fullResponse });
        details.push({ criterion: criterion.name, score, reasoning });
        totalWeightedScore += score * criterion.weight;
      }
      
      const passed = totalWeightedScore >= 0.7; // 70% threshold
      
      results.push({
        taskId: task.id,
        model: modelName,
        timestamp: Date.now(),
        response: fullResponse,
        latencyMs,
        tokensUsed,
        scores: Object.fromEntries(details.map(d => [d.criterion, d.score])),
        totalScore: totalWeightedScore,
        passed,
        details
      });
      
    } catch (error) {
      results.push({
        taskId: task.id,
        model: modelName,
        timestamp: Date.now(),
        response: '',
        latencyMs: Date.now() - taskStart,
        tokensUsed: 0,
        scores: {},
        totalScore: 0,
        passed: false,
        details: [],
        errors: [error instanceof Error ? error.message : 'Unknown error']
      });
    }
  }
  
  const endTime = Date.now();
  
  // Calculate summary
  const categoryScores: Record<BenchmarkCategory, { avg: number; count: number }> = {
    coding: { avg: 0, count: 0 },
    reasoning: { avg: 0, count: 0 },
    writing: { avg: 0, count: 0 },
    analysis: { avg: 0, count: 0 },
    creative: { avg: 0, count: 0 },
    technical: { avg: 0, count: 0 },
    multilingual: { avg: 0, count: 0 }
  };
  
  for (const result of results) {
    const task = ALL_BENCHMARK_TASKS.find(t => t.id === result.taskId);
    if (task) {
      const cat = categoryScores[task.category];
      cat.avg = (cat.avg * cat.count + result.totalScore) / (cat.count + 1);
      cat.count++;
    }
  }
  
  return {
    suiteName: 'Zevzenith 1.1 Benchmark Suite',
    suiteVersion: '1.0.0',
    model: modelName,
    startTime,
    endTime,
    results,
    summary: {
      totalTasks: results.length,
      passedTasks: results.filter(r => r.passed).length,
      averageScore: results.reduce((sum, r) => sum + r.totalScore, 0) / results.length,
      categoryScores,
      totalLatencyMs: results.reduce((sum, r) => sum + r.latencyMs, 0),
      totalTokens: results.reduce((sum, r) => sum + r.tokensUsed, 0)
    }
  };
}

// ============================================
// COMPARISON FRAMEWORK
// ============================================

export interface ComparisonReport {
  benchmarkSuite: string;
  models: string[];
  timestamp: number;
  taskComparisons: TaskComparison[];
  overallWinner: string;
  notes: string;
}

export interface TaskComparison {
  taskId: string;
  taskName: string;
  category: BenchmarkCategory;
  scores: Record<string, number>;
  winner: string;
  margin: number;
}

export function generateComparisonReport(
  zevzenithRun: BenchmarkRun,
  claudeRun: BenchmarkRun
): ComparisonReport {
  const taskComparisons: TaskComparison[] = [];
  
  for (const zResult of zevzenithRun.results) {
    const cResult = claudeRun.results.find(r => r.taskId === zResult.taskId);
    if (!cResult) continue;
    
    const task = ALL_BENCHMARK_TASKS.find(t => t.id === zResult.taskId);
    if (!task) continue;
    
    const scores = {
      'zevzenith-1.1': zResult.totalScore,
      'claude-sonnet-4.6': cResult.totalScore
    };
    
    const winner = scores['zevzenith-1.1'] > scores['claude-sonnet-4.6'] ? 'zevzenith-1.1' : 'claude-sonnet-4.6';
    const margin = Math.abs(scores['zevzenith-1.1'] - scores['claude-sonnet-4.6']);
    
    taskComparisons.push({
      taskId: zResult.taskId,
      taskName: task.name,
      category: task.category,
      scores,
      winner,
      margin
    });
  }
  
  const zevzenithWins = taskComparisons.filter(t => t.winner === 'zevzenith-1.1').length;
  const claudeWins = taskComparisons.filter(t => t.winner === 'claude-sonnet-4.6').length;
  
  return {
    benchmarkSuite: 'Zevzenith 1.1 Benchmark Suite v1.0.0',
    models: ['zevzenith-1.1', 'claude-sonnet-4.6'],
    timestamp: Date.now(),
    taskComparisons,
    overallWinner: zevzenithWins >= claudeWins ? 'zevzenith-1.1' : 'claude-sonnet-4.6',
    notes: `Zevzenith won ${zevzenithWins}/${taskComparisons.length} tasks. Claude won ${claudeWins}.`
  };
}

export function exportBenchmarkResults(run: BenchmarkRun): string {
  return JSON.stringify(run, null, 2);
}

export function exportComparisonReport(report: ComparisonReport): string {
  return JSON.stringify(report, null, 2);
}

// ============================================
// CLI ENTRY POINT (for manual execution)
// ============================================

if (typeof window !== 'undefined') {
  // Browser: expose to console for manual testing
  (window as any).runZevzenithBenchmark = runBenchmarkSuite;
  (window as any).ALL_BENCHMARK_TASKS = ALL_BENCHMARK_TASKS;
  console.log('[Benchmark] Ready. Run runZevzenithBenchmark() in console.');
}