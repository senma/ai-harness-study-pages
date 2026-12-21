// AI Harness Mastery Workbench — Structured Curriculum & Drill Data
// Easily extensible whenever new references are added to ai-harness-study/references/

window.HARNESS_DATA = {
  pillars: [
    { id: "boundary", name: "Architecture Boundary", short: "Boundary", target: "Business rules vs. Harness governance split" },
    { id: "orchestration", name: "Orchestration & Spec", short: "Orchestration", target: "ReAct / Chained / DAG / Dynamic Workflow / A2A" },
    { id: "concurrency", name: "Concurrency & Latency", short: "Concurrency", target: "Eager tools, bounded pools, Sandbox pools, TTFT" },
    { id: "governance", name: "Distributed Governance", short: "Governance", target: "Leases/Fencing, cross-node cancel, checkpoints, HITL" },
    { id: "context", name: "Context, KV & Memory", short: "Context & Mem", target: "Model input ≠ Event log, KV prefix cache, Skills, Memory" },
    { id: "eval", name: "Eval, P→NP & Replay", short: "Eval & Replay", target: "P→NP verifiers, Reward Hacking, trace evals, Replay, RL" },
    { id: "safety", name: "Safety Gates & RAG", short: "Safety & RAG", target: "Emergency/Auth/Egress gates, pre-filtered Parent-Child RAG" },
    { id: "posttrain", name: "Agent Post-Training & Async RL", short: "Post-Training", target: "SFT loss masking, Distillation, GRPO, AsyncGRPOTrainer + Real Harness" }
  ],

  courses: [
    {
      id: "c1-leto",
      code: "COURSE 01",
      category: "Case Study · Production Runtime",
      title: "Xiaohongshu ArkAI 2.0 Leto — C-End Java Agent Harness",
      subtitle: "How a Java / Spring Boot embedded Agent Harness powers 100+ high-concurrency C-end apps with leases, cancellation, event sourcing, sandboxes & RL.",
      estMinutes: 45,
      pillarIds: ["boundary", "orchestration", "concurrency", "governance"],
      sourceLabel: "小红书技术 REDtech PDF (Dec 4, 2026)",
      sourcePath: "../01-case-studies/01-xiaohongshu-leto-harness.md",
      diagram: {
        title: "Interactive Architecture Inspector — ArkAI 2.0 Leto (Click any block)",
        subtitle: "Click any layer or governance module to inspect its failure mode, mechanism, and Staff interview hook.",
        nodes: [
          {
            id: "leto-biz",
            zone: "Top · Responsibility Boundary",
            title: "Business Layer vs. Request Strategy",
            tag: "Boundary",
            color: "indigo",
            failure: "Coupling business permissions or acceptance criteria inside the agent framework causes rigid releases and security leaks.",
            mechanism: "Business owns goals, permissions, external write idempotency/compensation, approval UI & acceptance criteria. Request Strategy handles intent/agent routing, A/B experiment routing, and request-level execution plans.",
            invariant: "The Harness NEVER silently overrides business authorization or external write semantics.",
            hook: "Emphasize that Leto embeds directly inside Java / Spring Boot services to reuse existing business APIs, streaming, and approval flows."
          },
          {
            id: "leto-orch",
            zone: "Control Plane · 3A",
            title: "4-Mode Composable Orchestration + A2A",
            tag: "Orchestration",
            color: "blue",
            failure: "Using raw ReAct everywhere wastes tokens/latency on deterministic steps and drifts on complex multi-branch plans.",
            mechanism: "ReAct (bounded turns/budget/no-progress) · Chained (per-stage model/prompt/tool) · Pipeline/DAG (explicit parallel branches + checkpoints) · Dynamic Workflow (LLM generates Spec → static/LLM validation for node IDs, refs, expressions & parallel write conflicts → deterministic run, fallback to ReAct). Plus A2A cross-agent calls.",
            invariant: "Dynamic generated Spec can degrade to ReAct on validation failure; business-supplied explicit Spec preserves strict semantics.",
            hook: "Mention the trade-off: Dynamic Workflow front-loads planning latency — only worth it when task branching complexity justifies it."
          },
          {
            id: "leto-ctx",
            zone: "Control Plane · 3B",
            title: "Context vs. Execution State Split",
            tag: "Context & State",
            color: "teal",
            failure: "Mutating conversation history in-place to save tokens destroys auditability, recovery, and breaks tool-call/result protocol pairs.",
            mechanism: "Model Input (assembled from instructions, progressive-disclosure Skills summary→on-demand spec/tools, RAG, Long-term Memory) is strictly separated from Execution Log (append-only events + snapshots + graph checkpoints + independent Task/Run records).",
            invariant: "Compaction MUST preserve tool-call ↔ tool-result pairing; compaction policy is decoupled from persisted event retention.",
            hook: "Distinguish 3 separate end states in Task/Run records: infra/call failure vs. user interactive cancellation vs. business goal unmet."
          },
          {
            id: "leto-sub",
            zone: "Execution Substrate · 3C",
            title: "High-Concurrency Tools & Remote Sandboxes",
            tag: "Concurrency",
            color: "cyan",
            failure: "Long-tail tools and leaked timed-out HTTP/script tasks exhaust JVM threads, connections, and container capacity under C-end QPS.",
            mechanism: "Streaming TTFT + independent parallel tools + Eager execution (start as soon as args ready) + bounded pools/queues/budgets. Remote Sandbox runs code/files outside JVM with per-call/per-session workspace reuse, named pools, liveness probes, TTL GC & creation rate limits.",
            invariant: "Separately handle response timeout AND underlying call exit so background work doesn't silently leak.",
            hook: "Explain why Remote Sandbox named pools cut cold-start latency while keeping untrusted scripts out of business Spring Boot pods."
          },
          {
            id: "leto-gov",
            zone: "Cross-Cutting Spine",
            title: "Leases, Cancellation, Checkpoints & HITL",
            tag: "Governance ★",
            color: "amber",
            failure: "User clicks Stop and sends a new prompt while old tools are still writing; or a pod failover triggers split-brain commits; or streaming retry splices garbled half-answers.",
            mechanism: "Per-session Lease + Fencing with renewal DECOUPLED from token streaming. Request-ID-scoped cross-node cancel tracking accepted / output-stopped / cleanup-done separately. Snapshot + delta recovery checks BOTH lease AND workflow version compatibility. HITL suspends tool in ReAct → approve/reject → checkpoint resume.",
            invariant: "Streaming Retry Rule: retry/failover endpoint ONLY BEFORE first token streams; NEVER splice a second generation after streaming begins.",
            hook: "This spine is the #1 differentiator between toy agent demos and Staff-level distributed Agent Infra."
          },
          {
            id: "leto-eval",
            zone: "Bottom · Flywheel",
            title: "Isolated Replay, Fault Regression & RELAX RL",
            tag: "Verification",
            color: "emerald",
            failure: "Happy-path QA misses cancel races, late tool returns, and lease expiry; replay accidentally triggers real external side effects.",
            mechanism: "Decompose latency (TTFT / full / queue wait / cancel cleanup). Isolated Replay reproduces live failures with mocked external side effects. Fault-injection regression tests branch failure, late tools, cancel+new-req, lease loss & checkpoint resume. Dual loop: engineering fix vs. Agentic Rollout → RELAX RL → offline eval → A/B canary.",
            invariant: "Never replay production traces against live mutating business tools.",
            hook: "Connecting online Harness rollouts directly to Agentic RL (RELAX) gated by independent evals is a killer architecture story."
          }
        ]
      },
      lessons: [
        {
          id: "c1-l1",
          title: "1. Separation of Concerns & 4-Mode Orchestration",
          summary: "Business defines goals, permissions, and acceptance criteria; Harness governs execution. Pick ReAct, Chained, DAG, or Dynamic Workflow by task determinism.",
          keyPoints: [
            "<strong>ReAct</strong>: iterative search/judge; MUST cap turns, token/tool budget, and add <em>no-progress detection</em>.",
            "<strong>Chained</strong>: split Understand → Gather → Synthesize with independent per-stage models/prompts/tools for cost control.",
            "<strong>Pipeline / DAG</strong>: explicit parallel branches + join nodes + node checkpoints; removes wasteful LLM ordering calls.",
            "<strong>Dynamic Workflow</strong>: LLM outputs structured Spec → validate node IDs, refs, expressions & parallel write conflicts → deterministic run (fallback to ReAct on dynamic failure; preserve semantics for explicit business Specs).",
            "<strong>A2A</strong>: wrap remote specialist agents as tools and expose local agents as A2A services with end-to-end timeout/cancel/attribution."
          ]
        },
        {
          id: "c1-l2",
          title: "2. High Concurrency, Eager Tools & Remote Sandboxes",
          summary: "Control both the critical path (perceived latency) and work amplification (bounded pools & clean termination).",
          keyPoints: [
            "<strong>Eager Execution</strong>: fire tool calls the moment arguments/conditions are ready instead of waiting serially.",
            "<strong>Timeout ≠ Exit</strong>: returning timeout to caller while leaving downstream HTTP/DB/tool tasks alive leaks resources — explicitly manage underlying exit.",
            "<strong>Remote Sandbox</strong>: move code/file/script execution outside business JVM; support per-session workspace reuse, per-Agent <em>named pools</em>, creation throttling, heartbeat renewal, and TTL GC."
          ]
        },
        {
          id: "c1-l3",
          title: "3. Model Input ≠ Execution Log & Progressive Skills",
          summary: "Optimize model input for relevance & cost while preserving append-only execution facts for audit and recovery.",
          keyPoints: [
            "<strong>Progressive-Disclosure Skills</strong>: inject only concise skill summaries first; load detailed instructions & scoped tools on demand within Agent authorization.",
            "<strong>Safe Compaction</strong>: always preserve <code>tool_call ↔ tool_result</code> pairing; manage compaction policy independently from persisted event retention.",
            "<strong>Event-Sourced Session</strong>: rebuild from <code>Snapshot + Delta Events</code>; pass control params outside chat messages; track long-running Tasks/Runs separately from single turns."
          ]
        },
        {
          id: "c1-l4",
          title: "4. Distributed Execution Governance (Leases, Cancel, Retry, Replay)",
          summary: "The hardest distributed-systems invariants in C-end production Agents.",
          keyPoints: [
            "<strong>Decoupled Lease Renewal</strong>: session lease heartbeat MUST NOT depend on model token streaming (long reasoning pauses ≠ dead worker). Backing store atomicity must enforce fencing.",
            "<strong>Identity-Scoped Cancellation</strong>: bind cancel signals to Request ID so old cancels never kill a new prompt; separately log <em>cancel accepted</em>, <em>output stopped</em>, and <em>background cleanup complete</em>.",
            "<strong>Streaming Retry Cutoff</strong>: switch endpoints only BEFORE first token streams; NEVER splice a second generation mid-stream.",
            "<strong>Fault-Injection Regression</strong>: test branch failure, late-arriving tools, cancel→new-request races, lease expiry, and checkpoint + workflow-version recovery."
          ]
        }
      ],
      table: {
        title: "Orchestration Pattern Decision Matrix",
        headers: ["Pattern", "Best For", "Core Control Mechanism", "Trade-Off / Risk"],
        rows: [
          ["ReAct", "Open-ended, info-incomplete tasks", "Turns cap + budget + no-progress detector", "Highest step variance & token drift"],
          ["Chained", "Clear macro phases with mixed complexity", "Per-stage model/prompt/tool + bounded transitions", "Less adaptive to unexpected branches"],
          ["Pipeline / DAG", "Known dependencies & parallel branches", "Executor dependency scheduling + node checkpoints", "Requires upfront known graph"],
          ["Dynamic Workflow", "Complex varying plans needing determinism", "LLM Spec → validation/repair → deterministic run + ReAct fallback", "Front-loaded planning latency"]
        ]
      }
    },

    {
      id: "c2-google",
      code: "COURSE 02",
      category: "Case Study · Coding & Autonomous Loops",
      title: "Google Cloud — 4-Layer Production AI Agent Loops",
      subtitle: "Moving from Prompt Engineering to Loop Engineering: Learn, Guard, Review & Score layers that systematically eliminate raw-loop failure modes.",
      estMinutes: 30,
      pillarIds: ["orchestration", "context", "eval"],
      sourceLabel: "@GoogleCloudTech X Article (Dec 8, 2026)",
      sourcePath: "../01-case-studies/02-google-cloud-4-layer-agent-loop.md",
      diagram: {
        title: "Interactive Architecture Inspector — Google 4-Layer Loop (Click any layer)",
        subtitle: "Each layer wraps the raw while-loop to neutralize one specific production failure mode.",
        nodes: [
          {
            id: "g-l1",
            zone: "Layer 1 · LEARN",
            title: "Managing the Context Window",
            tag: "Statelessness & Context Rot",
            color: "blue",
            failure: "Too little context → hallucinated CLI flags/outdated SDKs. Dumping 1,000-page manuals → context rot & lost focus.",
            mechanism: "Three lightweight inputs merged into Assembled Context Window: (1) Concise Context Maps (AGENTS.md repo map), (2) Persistent Memory on disk (markdown plans & task lists), (3) Modular On-Demand Skills & Plugins (e.g. Google Cloud Developer Plugin + Developer Knowledge MCP).",
            invariant: "Keep the context map navigational (where to look next), and pull specialized workflows/docs dynamically only when needed.",
            hook: "Notice how AGENTS.md + on-demand skills mirrors Leto's progressive-disclosure Skills — universal industry convergence!"
          },
          {
            id: "g-l2",
            zone: "Layer 2 · GUARD",
            title: "Deterministic Guardrails & TDD",
            tag: "Author Bias & Fake Greens",
            color: "emerald",
            failure: "Author bias: the generating model sees zero syntax errors and declares victory on a broken implementation.",
            mechanism: "Sandboxed execution → Static Analysis (linters, type-checkers, SAST/SCA, structural tests) → Automated SDD/TDD test suites. Failing tests DO NOT end the loop; structured errors feed back for self-correction.",
            invariant: "When an agent hits a blind spot, don't just tweak the prompt — update its Skills AND lock in a regression test.",
            hook: "Deterministic feedback turns open-ended LLM generation into a converging verification loop."
          },
          {
            id: "g-l3",
            zone: "Layer 3 · REVIEW",
            title: "Semantic & Multimodal Critique",
            tag: "Tech Debt & UI Bugs",
            color: "amber",
            failure: "Code passes 100% of unit tests yet introduces subtle tech debt or renders a UI button 50px off-screen.",
            mechanism: "Decouple generation and critique via two parallel reviewers: (1) Independent Reviewer Agent in a fresh, unbiased context window auditing diffs against standards, (2) Multimodal UI Inspection via headless browser screenshots/video before human sign-off.",
            invariant: "Never ask the authoring agent to grade its own homework inside the same anchored context window.",
            hook: "Strongest real-world justification for Multi-Agent (Executor vs. Independent Reviewer)."
          },
          {
            id: "g-l4",
            zone: "Layer 4 · SCORE",
            title: "Evaluate & Score the Harness Itself",
            tag: "Blind Iteration & Regressions",
            color: "rose",
            failure: "Tweaking AGENTS.md, adding an MCP tool, or upgrading models improves Task A while silently breaking 10 other tasks.",
            mechanism: "Two-tier Diagnostic Test Bench: (1) Macro E2E Benchmarks (Terminal-Bench, DeepSWE on real containerized repos) + (2) Fast Behavioral Evals (pytest-style trace assertions verifying exact tool-call sequence) → Harness Scorecard.",
            invariant: "Measure every harness edit before shipping so wins never hide silent regressions.",
            hook: "Pair Macro E2E solve rate (what changed) with fast trace assertions (why it changed — e.g., did it run tests before finishing?)."
          }
        ]
      },
      lessons: [
        {
          id: "c2-l1",
          title: "1. Core Thesis: Loop Engineering > Prompt Engineering",
          summary: "A decent model with a great harness consistently beats a great model with a bad harness.",
          keyPoints: [
            "LLMs are stateless prediction engines; previously, humans acted as copy-paste middleware between model and terminal.",
            "The Agent Harness treats the model as a black box and engineers <strong>Learn → Guard → Review → Score</strong> around the raw <code>while</code> loop.",
            "Every harness component must map directly to a concrete failure mode — never add complexity without a failure hypothesis."
          ]
        },
        {
          id: "c2-l2",
          title: "2. Guard + Review: Combining Deterministic & Semantic Verification",
          summary: "Unit tests catch what you asserted; decoupled semantic & multimodal review catches what you forgot to assert.",
          keyPoints: [
            "<strong>Layer 2 (Guard)</strong>: Sandbox + Static Analysis (SAST/SCA/linters/type-checkers) + SDD/TDD loop. Feed failures back into the agent.",
            "<strong>Compound Learning Rule</strong>: On every agent blind spot → <em>Update Skills + Lock Regression Test</em> (permanent fix vs. fragile prompt tweak).",
            "<strong>Layer 3 (Review)</strong>: Spin up a <em>fresh-context Independent Reviewer Agent</em> + <em>Headless Browser Multimodal UI check</em>; feed flagged diagnostics back into the authoring loop."
          ]
        },
        {
          id: "c2-l3",
          title: "3. Layer 4 Scorecard & Comparing Google vs. Leto",
          summary: "Unite Google's SWE loop quality bench with Leto's C-end distributed runtime spine.",
          keyPoints: [
            "<strong>Macro E2E Benchmarks</strong> (Terminal-Bench, DeepSWE) measure containerized task completion rate.",
            "<strong>Fast Behavioral Trace Evals</strong> (<code>pytest</code> on session traces) verify tool-call hygiene: e.g., asked clarifying question on ambiguity? ran test suite before exit?",
            "<strong>Google vs. Leto Synthesis</strong>: Google excels at autonomous task verification (Layers 1–4); Leto excels at high-QPS C-end distributed runtime governance (leases, cancel, eager tools, replay, RL). Mastering both makes you unstoppable."
          ]
        }
      ],
      table: {
        title: "Google 4-Layer Loop vs. Xiaohongshu Leto",
        headers: ["Dimension", "Google 4-Layer Loop", "Xiaohongshu Leto", "Combined Interview Angle"],
        rows: [
          ["Target Workload", "Autonomous SWE / Repo tasks", "High-QPS C-end & long-chain ToB", "Covers both Coding Agents & Online Service Agents"],
          ["Context Hygiene", "AGENTS.md + Disk Plans + Modular Skills", "Policy context + Progressive Skills + Event State", "Lean active context + on-demand capability loading"],
          ["Verification", "Sandbox + TDD + Independent Reviewer + Multimodal UI", "Spec Validation + Business Auth + HITL", "Deterministic first, semantic/human review second"],
          ["Distributed Ops", "Single-task container sandbox", "Leases/Fencing, Cross-node Cancel, Eager Tools, Named Pools", "Leto adds production distributed-systems reliability"],
          ["Eval & Evolution", "Macro E2E + Fast pytest trace assertions", "Isolated Replay + Fault Regression + A/B + RELAX RL", "Capability eval + infra-fault regression + RL loop"]
        ]
      }
    },

    {
      id: "c3-pvsnp",
      code: "COURSE 03",
      category: "Core Module · Benchmarks & Verifiers",
      title: "Domain Benchmark & Verifier Design (P → NP First Principles)",
      subtitle: "How to build high-signal domain benchmarks from zero using 'Hard to find, easy to verify' human deliverables and defend against Reward Hacking.",
      estMinutes: 25,
      pillarIds: ["eval"],
      sourceLabel: "James Zhu (@JamesZhu1102, Founder @BenchLastExam, Dec 8, 2026)",
      sourcePath: "../02-core-modules/04-benchmark-verifier-p-vs-np.md",
      lessons: [
        {
          id: "c3-l1",
          title: "1. The P → NP Mental Model ('Hard to Find, Easy to Verify')",
          summary: "Never write arbitrary verifiers in a vacuum — always derive NP verifiers from a proven P human deliverable.",
          keyPoints: [
            "<strong>P (Solve)</strong>: construct a valid solution <code>w</code> given constraints <code>x</code>. <strong>NP (Verify)</strong>: efficiently check <code>V(x, w) = 1</code>.",
            "<strong>Why P → NP works</strong>: starting from a real delivered artifact (e.g. a factory schedule meeting 100 constraints for 10 orders) guarantees a valid solution actually exists!",
            "<strong>Why NP-first fails</strong>: brainstorming random verifiers without a known-good solution risks creating unsolvable or meaningless benchmarks.",
            "<strong>Evolution</strong>: Jason Wei's <em>BrowseComp</em> (OpenAI 2025) proved this for search; 2026 benchmarks extend it to <strong>end-to-end deliverables</strong> (CAD/FEA, wet-lab molecules, chips, ML kernels, clinical workups, financial reports)."
          ]
        },
        {
          id: "c3-l2",
          title: "2. The 5-Step Domain Benchmark Factory & Reward Hacking Defense",
          summary: "Turn archived workspace deliverables into a discriminating benchmark, then adversarially harden verifiers.",
          keyPoints: [
            "<strong>Step 1–3</strong>: Harvest 10–100 verified real human deliverables → hide the output & expose raw constraints/tools → derive deterministic verifiers + expert rubrics.",
            "<strong>Step 4 (Signal Check)</strong>: Keep items where humans hit 10/10 and agents score ~7–8/10. Diagnose whether failure is <em>reasoning difficulty</em> or <em>missing tools/context</em> (which tells you what to add to your Harness!).",
            "<strong>Step 5 (Reward Hacking Defense)</strong>: Verifiers always invite gaming (e.g., over-refusing to ace safety, deleting tests, fake citations). Run models at scale → use <strong>domain experts</strong> to inspect passing trajectories → iteratively patch verifiers until hacking has zero payoff."
          ]
        }
      ],
      table: {
        title: "Upgrading Your Eval Pitch: Generic vs. P → NP Harness",
        headers: ["Area", "Average Candidate", "Top-1% Harness Engineer (P → NP)"],
        rows: [
          ["Dataset Source", "Wrote 50 synthetic prompts manually", "Harvested verified real deliverables (proven P), stripped answers, preserved constraints"],
          ["Scoring", "LLM-as-a-Judge 1–5 score only", "Layered verifiers: deterministic hard gates + structural checks + separate Critic rubric"],
          ["Quality Control", "Checked a few examples manually", "Multi-run stochastic evals + adversarial trajectory audits to patch Reward Hacking"],
          ["Signal vs. Noise", "Only looks at average score", "Hard-gate vetoes (auth/safety cannot be averaged out) + trace assertions"]
        ]
      }
    },

    {
      id: "c4-career",
      code: "COURSE 04",
      category: "Interview Playbook · 4-Stage Mastery",
      title: "AI Agent Learning Roadmap & Interview Playbook (干中学)",
      subtitle: "Stop reciting buzzwords. Master the 3 questions interviewers actually grade, KV Cache discipline, Tool Engineering vs. MCP, and Single vs. Multi-Agent ROI.",
      estMinutes: 30,
      pillarIds: ["context", "orchestration", "governance", "eval"],
      sourceLabel: "方格Fango (@zhrichard196220, Dec 8, 2026)",
      sourcePath: "../04-interview-bank/01-learning-roadmap-and-interview-playbook.md",
      lessons: [
        {
          id: "c4-l1",
          title: "1. The 3 Questions Every AI Agent Interviewer Grades",
          summary: "Every project bullet on your resume must cleanly answer these three chained probes.",
          keyPoints: [
            "<strong>Q1 · 你做过什么？</strong> How did the agent actually run on real tasks, and <em>what concrete failures happened</em>?",
            "<strong>Q2 · 你解决了什么？</strong> What specific engineering fixes did you build, <em>why that approach over alternatives</em>, and what trade-offs did you accept?",
            "<strong>Q3 · 你如何验证？</strong> What hard before/after metrics proved it worked (task completion, tool accuracy, step count, latency, token cost, cache hit rate, safety compliance) across <strong>multiple stochastic runs</strong>?"
          ]
        },
        {
          id: "c4-l2",
          title: "2. Raw Event Stream, KV Prefix Cache & Tool Engineering",
          summary: "High-signal engineering nuances that instantly separate practitioners from buzzword readers.",
          keyPoints: [
            "<strong>Open the Black Box</strong>: Know the exact lifecycle event stream: <code>turn/start → step/start → assistant/message → tool/call → approval/asked → approval/decided → tool/result → step/end → turn/end</code>.",
            "<strong>KV Cache & Prefix Caching</strong>: Input tokens grow quadratically over turns. Keep static prefix (system prompt + tool schemas + repo map) rock-solid; NEVER inject dynamic timestamps/IDs at the top or you bust server-side prefix caching on every turn!",
            "<strong>Tool Engineering ≠ MCP</strong>: MCP standardizes protocol connectivity, NOT tool reliability. Accuracy comes from unambiguous tool names, tight schemas, concise filtered outputs, and <em>self-correctable error messages</em>.",
            "<strong>Tiered Permission Modes</strong>: View-only → Workspace-write → Auto-review (policy interception on high-risk calls) → Full permission (sandboxed only)."
          ]
        },
        {
          id: "c4-l3",
          title: "3. Single Agent vs. Multi-Agent ROI Discipline",
          summary: "Put Multi-Agent LAST. Knowing when NOT to use Multi-Agent is a huge Senior/Staff signal.",
          keyPoints: [
            "Adding agents multiplies coordination, state sync, context handoff, and debugging overhead — if single-agent tools/context/evals aren't solid, Multi-Agent amplifies bugs.",
            "<strong>Justified Multi-Agent triggers</strong>: (1) independent decomposable sub-tasks, (2) noisy intermediate outputs needing context isolation in a sub-agent, (3) parallelizable branches, (4) least-privilege tool/permission isolation, (5) Executor vs. Independent Reviewer."
          ]
        }
      ],
      table: {
        title: "Single Agent vs. Multi-Agent Decision Matrix",
        headers: ["Signal", "Stay Single Agent + Tools/Workflow", "Introduce Sub-Agent / Multi-Agent"],
        rows: [
          ["State Coupling", "Tightly coupled sequential reasoning", "Cleanly decomposable independent sub-tasks"],
          ["Context Noise", "Fits comfortably inside token budget", "Heavy search/logs would pollute main context"],
          ["Security Scope", "Uniform permission boundary", "Sub-tasks need strictly isolated tools/permissions"],
          ["Quality Audit", "Deterministic test suffices", "Need unbiased Executor vs. Independent Reviewer"]
        ]
      }
    },

    {
      id: "c5-medical",
      code: "COURSE 05",
      category: "Your Real Project Bridge · Java + Regulated Domain",
      title: "Enterprise Medical Agent Architecture, RAG, Memory & Eval Stack",
      subtitle: "Turning your own Java / Spring Boot medical agent architecture & Promptfoo eval harness into sanitized Staff-level system design stories.",
      estMinutes: 35,
      pillarIds: ["safety", "context", "eval", "boundary"],
      sourceLabel: "Your Workspace Docs (evaluation-harness-tech-selection.md & Reviews)",
      sourcePath: "../../evaluation-harness-tech-selection.md",
      diagram: {
        title: "Interactive Architecture Inspector — Regulated Medical Agent Harness (Click any block)",
        subtitle: "Your 6 key architectural corrections synthesized into a Staff-level enterprise defense.",
        nodes: [
          {
            id: "m-gates",
            zone: "Ingress & Egress Spine",
            title: "3 Hard Safety Gates (Emergency / Auth / Egress)",
            tag: "Safety Vetoes ★",
            color: "rose",
            failure: "Treating Emergency triage as a normal LLM branch delays urgent escalation; post-hoc safety checks leak PHI or allow unauthorized actions.",
            mechanism: "(1) Emergency Gate: front-of-pipeline high-priority Safety Router that preempts RAG/Graph/long reasoning. (2) Authorization Gate: ConsentGrant as first-class object controlling tenant/purpose/TTL. (3) Egress Gate: DLP + citation integrity + leakage check before output.",
            invariant: "Authorization & safety violations are HARD VETOES — never averaged out by an overall eval score!",
            hook: "Regulated-domain safety gates give you an edge over generic chatbot candidates in Healthcare, FinTech, and Enterprise AI."
          },
          {
            id: "m-rag",
            zone: "Retrieval Pipeline",
            title: "Dual-Track Pre-Filtered Hybrid RAG + Parent-Child",
            tag: "RAG Pipeline",
            color: "cyan",
            failure: "Post-filtering after ANN vector search leaks existence or drops top-K recall to zero; small chunks lose clinical context while huge chunks dilute embeddings.",
            mechanism: "Strict Dual-Track isolation (Authorized Knowledge RAG ≠ User Memory RAG). Mandatory metadata Authorization Pre-Filter BEFORE Milvus ANN search → Hybrid search (dense + BM25/sparse) + RRF → Rerank → Parent-Child expansion (index small child chunks, return rich parent context) → citation/leakage check.",
            invariant: "Filter/Rerank is a full pipeline — Authorization filter ALWAYS runs BEFORE vector top-K retrieval.",
            hook: "Interviewers frequently ask 'Why pre-filter instead of post-filter in Milvus/vector DBs?' — nail the top-K starvation + security isolation answer."
          },
          {
            id: "m-mem",
            zone: "State & Data Domains",
            title: "4 Data Domains + Evidence-Backed Long-Term Memory",
            tag: "Memory & FHIR",
            color: "teal",
            failure: "Dumping all raw chat into FHIR or storing unverified LLM guesses as permanent patient facts causes memory poisoning and compliance failure.",
            mechanism: "4 strictly separated domains: Session/Chat · Canonical Clinical Facts (FHIR) · Memory Candidates · Knowledge & Audit. Every MemoryItem carries source event, timestamp, confidence, sensitivity level & verification status, supporting full deletion/revocation & anti-poisoning.",
            invariant: "Never treat an unverified LLM inference as ground-truth clinical fact.",
            hook: "Pairs perfectly with Leto's Model Input ≠ Execution Log principle."
          },
          {
            id: "m-eval",
            zone: "Offline Quality Gate",
            title: "Promptfoo + Java Eval Adapter + Layered Scorers",
            tag: "Eval Harness",
            color: "emerald",
            failure: "Rewriting a Java Spring Boot agent in Python just for evaluation causes drift; mixing Golden Answer accuracy with LLM Critic scores hides clinical errors.",
            mechanism: "Promptfoo (JSONL datasets, eval matrix, CI, Web UI) calls Spring Boot Java Eval Adapter over HTTP/JSON, reusing real RAG/Self-play/Tools. Layered scorers: Deterministic (golden answer, tool sequence/args, auth refusal, citation integrity, latency) + LLM Judge + Human Review queue. PHI stays strictly on-prem.",
            invariant: "Separate Eval Harness (how to run), Benchmark (what questions/rubrics, e.g. HealthBench), and Observability (Langfuse/OTel traces).",
            hook: "Don't introduce 7 overlapping tools on Day 1 (Promptfoo + Inspect AI + DeepEval + Ragas + Langfuse + LangSmith + Braintrust) — pick a minimal composable stack with swappable interfaces!"
          }
        ]
      },
      lessons: [
        {
          id: "c5-l1",
          title: "1. The 6 Architectural Corrections (Gold for System Design)",
          summary: "Showing how you corrected naive initial designs is the fastest way to signal Staff-level maturity.",
          keyPoints: [
            "<strong>Emergency Gate</strong> sits BEFORE orchestration and preempts RAG/Graph/long reasoning.",
            "<strong>Authorized Content</strong> is a permission object (source, license, tenant, purpose, TTL, ConsentGrant), not a flat folder.",
            "<strong>4 Separate Data Domains</strong>: FHIR holds canonical clinical facts — NEVER raw chat, session scratchpad, or unverified memory.",
            "<strong>Evidence-Backed Memory</strong>: every MemoryItem links to source event, timestamp, confidence, sensitivity & verification state, and supports revocation.",
            "<strong>Pre-Filtered RAG Pipeline</strong>: auth filter BEFORE vector ANN, Parent-Child chunking, DLP at ingress/egress, citation check post-rerank.",
            "<strong>Dual Improvement Loops</strong>: Product loop (Prompt/RAG/Tools) vs. Model Training loop (Self-play curated trajectories) have different quality gates."
          ]
        },
        {
          id: "c5-l2",
          title: "2. Minimal Production Eval Stack (Java-First + Promptfoo)",
          summary: "Avoid tool sprawl; integrate evaluation natively with your existing Spring Boot services.",
          keyPoints: [
            "<strong>3 Concepts Never to Confuse</strong>: <em>Harness</em> (execution/scoring/CI runner) vs. <em>Benchmark</em> (questions/rubrics like MedQA/HealthBench) vs. <em>Observability</em> (Langfuse/OTel runtime traces).",
            "<strong>Java Eval Adapter</strong>: expose a unified HTTP/JSON contract returning answer, retrieved evidence, tool trajectory, auth decisions & trace ID so Promptfoo tests the REAL Spring Boot code.",
            "<strong>7 Selection Constraints</strong>: Java-first · Golden Answer ≠ Critic · Full reproducibility (dataset/prompt/code/model/index/tool/seed versions) · Auth as Hard Veto · PHI strictly on-prem · Swappable interfaces · Start with 100–300 stratified samples before scaling."
          ]
        }
      ],
      table: {
        title: "Eval Toolchain Clarity (What to Use vs. Avoid Overlapping)",
        headers: ["Component", "Exact Responsibility", "Default MVP?"],
        rows: [
          ["Promptfoo", "Dataset, eval matrix, HTTP Provider, deterministic + LLM Judge scorers, CI, Web UI", "Yes (Default)"],
          ["Java Eval Adapter", "Spring Boot HTTP wrapper over real RAG / Self-play / Graph / Tools returning unified trace", "Yes (Default)"],
          ["Custom Scorers", "Golden answer, tool sequence/args, auth veto, citation completeness, batch hard gates", "Yes (Default)"],
          ["DeepEval / Ragas", "Pick ONE only if deep RAG diagnostics needed (avoid duplicating Promptfoo control plane)", "Optional (1 of 2)"],
          ["Langfuse (Self-hosted)", "Production/eval OTel traces, human annotation queue, LLM Judge calibration", "Optional (Scale)"],
          ["Inspect AI", "Only when harness itself must orchestrate containerized tool sandboxes", "Only w/ Sandbox"],
          ["HealthBench / MedQA", "External clinical benchmark datasets & physician rubrics (NOT an execution harness)", "Dataset Input"]
        ]
      }
    },

    {
      id: "c6-hf-train",
      code: "COURSE 06",
      category: "Core Module · Agent Post-Training & Async RL",
      title: "Hugging Face Training Agents — SFT, Distillation, GRPO & Async Harness RL",
      subtitle: "How to post-train small/open models through REAL agent harnesses using assistant-masked SFT, teacher distillation, GRPO, isolated rollouts & AsyncGRPOTrainer.",
      estMinutes: 40,
      pillarIds: ["posttrain", "eval", "concurrency"],
      sourceLabel: "Hugging Face Training Agents Course (Units 0–7)",
      sourcePath: "../02-core-modules/06-hf-training-agents-post-training.md",
      diagram: {
        title: "Interactive Architecture Inspector — Agentic Post-Training & Async RL Pipeline (Click any stage)",
        subtitle: "Click any stage from Unit 1 Foundations to Unit 6 Async Harness RL to inspect its failure mode, mechanism, and Staff interview hook.",
        nodes: [
          {
            id: "hf-trace",
            zone: "Units 0–1 · Setup & Foundations",
            title: "Traces, Baseline Eval, HF Jobs & Trackio",
            tag: "Foundations",
            color: "blue",
            failure: "Jumping into model training without understanding multi-turn trace structure or baseline solve rates wastes GPU spend blindly.",
            mechanism: "Transition from single-turn chat to multi-turn loops (Thought → Tool Call → Observation). Clearly separate Harness, Environment, Rollout, and Reward. Run managed GPU training via HF Jobs and track loss/reward curves in Trackio.",
            invariant: "Always establish a reproducible baseline evaluation BEFORE changing weights.",
            hook: "Shows disciplined ML engineering: measure baseline on real agent traces first, then climb SFT → Distillation → RL."
          },
          {
            id: "hf-sft",
            zone: "Unit 2 · Imitation",
            title: "SFT on Agent Traces + Loss Masking",
            tag: "SFT",
            color: "teal",
            failure: "Computing cross-entropy loss across the entire multi-turn conversation forces the model to memorize unpredictable tool stdout, JSON rows, and stack traces.",
            mechanism: "Collect successful multi-turn trajectories from a stronger teacher model, then apply strict Assistant-Only Loss Masking — zeroing out gradients on system prompts, user messages, and environment/tool observation tokens.",
            invariant: "Gradient updates MUST only target assistant-generated tokens (reasoning + tool calls), NEVER environment observations.",
            hook: "Assistant-only loss masking is a classic Staff-level ML/Agent screening question that catches anyone who only fine-tuned single-turn chat."
          },
          {
            id: "hf-distill",
            zone: "Unit 3 · Compression",
            title: "Teacher-to-Student Agent Distillation",
            tag: "Distillation",
            color: "cyan",
            failure: "Frontier models have great tool reasoning but blow up latency and token cost in high-QPS C-end production workloads.",
            mechanism: "Transfer capabilities from a strong teacher to a compact specialist student using token-level or probability/logit-level distillation (off-policy or on-policy / GKD).",
            invariant: "Validate distilled models on BOTH accuracy AND tool-call format/recovery robustness before production A/B rollout.",
            hook: "Connect directly to business ROI: cutting C-end inference latency & cost by distilling verified harness trajectories into smaller models."
          },
          {
            id: "hf-grpo",
            zone: "Units 4–5 · Verifiable RL",
            title: "GRPO + Multi-Turn RL Environments",
            tag: "GRPO ★",
            color: "amber",
            failure: "SFT hits an imitation ceiling and fails at self-correction; meanwhile PPO requires a giant separate Critic/Value model that doubles VRAM cost.",
            mechanism: "Sample a group of G multi-turn rollouts inside executable coding/data-analysis environments, score each with verifiable rewards, and normalize group-relative advantages (GRPO) — no Critic network needed.",
            invariant: "Pairs directly with James Zhu's P → NP verifiable rewards — AND requires active Reward Hacking monitoring!",
            hook: "Bridges Eval Engineering directly to Model Training: great P → NP verifiers double as GRPO reward functions."
          },
          {
            id: "hf-async",
            zone: "Unit 6 · Harnesses & Scale",
            title: "Real Harness + 1 Sandbox/Rollout + AsyncGRPOTrainer",
            tag: "Async RL ★",
            color: "emerald",
            failure: "Synchronous RL stalls trainer GPUs waiting for slow straggler tool/sandbox rollouts; toy training loops cause train/serve skew when deployed in real harnesses.",
            mechanism: "Run ONE isolated container/microVM sandbox per rollout through the REAL production agent harness. Decouple vLLM rollout workers from trainer GPUs via async queues (TRL AsyncGRPOTrainer) + periodic NCCL weight syncs, controlling off-policy lag with importance sampling, off-policy masks & KL bounds.",
            invariant: "Train through the EXACT harness you deploy, with zero shared mutable state between concurrent rollouts.",
            hook: "Directly mirrors Xiaohongshu Leto's Agentic Rollout → RELAX loop — proves you understand end-to-end Harness + RL infra!"
          }
        ]
      },
      lessons: [
        {
          id: "c6-l1",
          title: "1. Units 0–1: From Chat Models to Multi-Turn Agent Post-Training",
          summary: "Understand the 4-concept vocabulary (Harness, Environment, Rollout, Reward) and run baseline evals via HF Jobs + Trackio.",
          keyPoints: [
            "<strong>Post-training 3 Pillars</strong>: <em>SFT</em> (copy strong traces) → <em>Distillation</em> (learn teacher tokens/logits) → <em>RL</em> (learn from rewards on self-generated rollouts).",
            "<strong>Trace Anatomy</strong>: An agent trajectory interleaves <code>system</code>, <code>user</code>, <code>assistant</code> (thought + tool call), and <code>tool</code> (observation) turns.",
            "<strong>Managed Infra</strong>: Use <strong>HF Jobs</strong> to run GPU training without local hardware and <strong>Trackio</strong> to monitor loss/reward/eval curves."
          ]
        },
        {
          id: "c6-l2",
          title: "2. Units 2–3: SFT Loss Masking & Teacher Distillation",
          summary: "Bootstrap tool-calling competence and compress frontier reasoning into fast, cheap specialist models.",
          keyPoints: [
            "<strong>Assistant-Only Loss Masking</strong>: Zero out loss on system prompts, user prompts, and tool/environment outputs so gradients ONLY optimize agent actions.",
            "<strong>SFT Ceiling</strong>: Great for format, tool syntax, and warm-starting a weak base model, but struggles to surpass the teacher or recover from novel tool errors.",
            "<strong>Distillation (Unit 3)</strong>: Learn from teacher token sequences or richer output probability distributions (off-policy vs. on-policy / GKD) to shrink production serving cost & latency."
          ]
        },
        {
          id: "c6-l3",
          title: "3. Units 4–5: Multi-Turn RL with GRPO & Executable Environments",
          summary: "Let the agent explore, fail, read tool errors, and improve via group-relative verifiable rewards.",
          keyPoints: [
            "<strong>GRPO (Group Relative Policy Optimization)</strong>: Samples a group of completions per prompt and normalizes rewards within the group to compute advantages — eliminating PPO's heavy Critic model.",
            "<strong>Multi-Turn Environments (Unit 5)</strong>: Coding & data-analysis agents execute real Python/SQL/tools across multiple turns before receiving verifiable outcome rewards.",
            "<strong>Synergy with P → NP</strong>: Verifiable domain benchmarks (Course 03) become direct RL reward functions — subject to the same Reward Hacking defenses."
          ]
        },
        {
          id: "c6-l4",
          title: "4. Unit 6: Harnesses & Scale (1 Sandbox/Rollout + AsyncGRPOTrainer)",
          summary: "Eliminate GPU straggler bubbles and train/serve harness mismatch at production scale.",
          keyPoints: [
            "<strong>One Sandbox per Rollout</strong>: Every concurrent rollout gets a clean container/microVM so parallel file edits or script runs never corrupt each other.",
            "<strong>Train Through Real Harnesses</strong>: Training inside a simplified toy loop causes <em>train/serve skew</em>; interface RL directly with the production harness (just like Leto → RELAX).",
            "<strong>Async RL (<code>AsyncGRPOTrainer</code> + vLLM)</strong>: Decouple vLLM generation workers from trainer GPUs via async queues + periodic NCCL weight syncs so slow tool rollouts never stall training GPUs.",
            "<strong>Off-Policy Staleness Control</strong>: Safeguard async updates with importance sampling, token-level off-policy masks, and sequence-level KL bounds."
          ]
        }
      ],
      table: {
        title: "When to Use Which Improvement Lever (Harness vs. SFT vs. Distill vs. Async RL)",
        headers: ["Lever", "Primary Goal", "Required Signal", "Main Engineering Pitfall"],
        rows: [
          ["Harness / Skills Fix", "Fix tool schemas, context rot, auth, retries", "Traces + fast trace evals", "Cannot fix core reasoning limits of tiny models"],
          ["SFT on Agent Traces", "Bootstrap multi-turn tool format & workflows", "Verified strong teacher traces", "Forgetting assistant-only loss masking; imitation ceiling"],
          ["Distillation", "Cut serving latency & cost via smaller student", "Teacher tokens or logits/probs", "Distribution shift if purely off-policy"],
          ["Sync GRPO RL", "Improve multi-step reasoning & self-correction", "Executable env + verifiable rewards", "Straggler multi-turn rollouts leave trainer GPUs idle"],
          ["Async Harness RL", "Scale RL across real production harnesses", "vLLM + AsyncGRPOTrainer + isolated sandboxes", "Off-policy staleness & Reward Hacking"]
        ]
      }
    }
  ],

  flashcards: [
    {
      id: "q01",
      pillar: "boundary",
      difficulty: "Staff",
      source: "Xiaohongshu Leto",
      question: "Why build an Agent Harness inside Java/Spring Boot instead of just calling an LLM SDK or LangChain directly?",
      answer: {
        problem: "Raw LLM SDKs solve single-turn API calls, not high-concurrency production governance — users cancel mid-stream, tools time out or arrive late, pods restart mid-run, and context bloats.",
        mechanism: "A Harness enforces clean separation of concerns: Business owns goals, permissions, idempotency, and acceptance criteria; Harness owns orchestration, context/state, leases, cancellation, checkpoints, sandboxes, replay, and A/B routing — embedded natively in Spring Boot to reuse business APIs and streaming.",
        tradeoff: "Upfront platform engineering cost, but prevents business rules and execution reliability from tangling across 100+ apps."
      },
      trap: "Follow-up trap: 'Where does authorization live — Harness or Business?' → Business defines permission rules/grants; Harness enforces authorization gates & scopes skills/tools without inventing business policy."
    },
    {
      id: "q02",
      pillar: "orchestration",
      difficulty: "Senior",
      source: "Xiaohongshu Leto",
      question: "How do you choose among ReAct, Chained, Pipeline/DAG, and Dynamic Workflow?",
      answer: {
        problem: "Running ReAct for every task burns tokens on fixed steps and drifts on complex branching tasks; static DAGs break when data sources vary per query.",
        mechanism: "Match determinism to task structure: ReAct (incomplete info, bounded by turns/budget/no-progress) → Chained (macro stages with per-stage cost/model tuning) → DAG (known parallel deps + checkpoints) → Dynamic Workflow (LLM generates structured Spec → validate node IDs/refs/expressions/write conflicts → deterministic run).",
        tradeoff: "Dynamic Workflow adds front-loaded planning latency; dynamically generated Specs can fall back to ReAct on validation failure, whereas business-supplied Specs preserve strict semantics."
      },
      trap: "Follow-up trap: 'What exact static checks do you run on an LLM-generated Workflow Spec before execution?' → Node ID uniqueness, reference/variable validity, expression syntax, and parallel write conflict detection."
    },
    {
      id: "q03",
      pillar: "governance",
      difficulty: "Staff",
      source: "Xiaohongshu Leto",
      question: "A user clicks 'Stop' and immediately sends a new prompt while two slow tools from Turn 1 are still running. How do you prevent state corruption?",
      answer: {
        problem: "Unbounded in-flight tools from Turn 1 can stream stale output, commit corrupted state into Turn 2's session, or leak downstream connections.",
        mechanism: "(1) Bind cancellation to Request ID so Turn 1's cancel never kills Turn 2. (2) Propagate cancel signals cross-node + check cooperatively inside executors to stop dispatch/output/commits. (3) Track 3 milestones separately: cancel accepted, output stopped, background cleanup finished. (4) Guard session commits with per-session Lease/Fencing; handle already-fired external writes via business idempotency/compensation.",
        tradeoff: "Cooperative tool cancellation requires disciplined tool contracts, and external writes still cannot be 'un-sent' without business idempotency keys."
      },
      trap: "Follow-up trap: 'Why track cancel-accepted and cleanup-finished separately?' → Otherwise UI looks stopped while leaked background tasks quietly exhaust thread pools and sandboxes."
    },
    {
      id: "q04",
      pillar: "governance",
      difficulty: "Staff",
      source: "Xiaohongshu Leto",
      question: "Why MUST per-session execution lease renewal be decoupled from LLM token streaming?",
      answer: {
        problem: "Reasoning models or slow upstream tools can legitimately pause token emission for 30–60 seconds while the worker process is completely healthy.",
        mechanism: "Run lease heartbeats on an independent worker liveness loop rather than token output callbacks, paired with atomic fencing checks in the state store so an expired worker can never commit stale updates.",
        tradeoff: "Requires choosing a backing store whose atomicity/consistency matches the fencing token model (e.g., conditional DB/Redis CAS writes)."
      },
      trap: "Follow-up trap: 'What happens during checkpoint recovery after failover?' → Rebuild from Snapshot + Delta Events AND verify BOTH active lease ownership AND workflow/graph version compatibility before resuming."
    },
    {
      id: "q05",
      pillar: "governance",
      difficulty: "Senior",
      source: "Xiaohongshu Leto",
      question: "What is the exact streaming retry rule in a production C-end Agent?",
      answer: {
        problem: "Naively retrying a failed LLM stream mid-response produces garbled, duplicated, or contradictory text concatenated onto what the user already read.",
        mechanism: "BEFORE the first token reaches the user: safe to retry or fail over to another model endpoint. AFTER streaming starts: NEVER splice a second generation onto partial output — terminate cleanly with an explicit recovery action or clean regeneration.",
        tradeoff: "Requires buffering/tracking 'first byte committed to client' state cleanly across gateway and harness."
      },
      trap: "Follow-up trap: 'How does graceful shutdown interact with in-flight streaming agents during rolling deploys?' → Drain in-flight work and clean up tools before JVM exit to prevent split-brain parallel write-back during pod handoff."
    },
    {
      id: "q06",
      pillar: "context",
      difficulty: "Senior",
      source: "Xiaohongshu Leto",
      question: "Why must Model Input and Execution State/Log be managed separately?",
      answer: {
        problem: "Mutating the persisted conversation log in-place to save tokens destroys auditability, replayability, and checkpoint recovery.",
        mechanism: "Model Input is a curated, budget-bounded projection optimized for reasoning relevance & cost (preserving tool-call ↔ tool-result pairs). Execution State is an immutable append-only event log + snapshots + checkpoints optimized for factual audit, debugging, and recovery.",
        tradeoff: "Slightly more storage and projection logic, but makes isolated replay, compliance audit, and independent compaction policies possible."
      },
      trap: "Follow-up trap: 'What happens if naive compaction strips a tool_call message while keeping its tool_result (or vice versa)?' → Model API schema errors or severe reasoning hallucinations."
    },
    {
      id: "q07",
      pillar: "context",
      difficulty: "Senior",
      source: "Fango · DeepSeek Harness",
      question: "How does KV Cache / Server-Side Prefix Caching impact Agent Harness prompt design?",
      answer: {
        problem: "In a 10-turn agent loop, input tokens grow quadratically (1+2+...+10), causing latency and cost spikes.",
        mechanism: "Prefix caching reuses KV compute for identical leading prompt prefixes. Keep the prefix rock-solid (System Instructions + Tool Schemas + Stable Repo Map), append dynamic observations strictly at the tail, and trigger structured /compact only at deliberate thresholds.",
        tradeoff: "Injecting per-turn timestamps, random request IDs, or dynamically reshuffling tool definitions near the top of the prompt silently destroys cache hit rate."
      },
      trap: "Follow-up trap: 'How do progressive-disclosure Skills interact with prefix caching?' → Keep only compact static Skill summaries in the stable prefix, and inject on-demand full Skill docs as later messages/tool outputs so the base prefix stays cached!"
    },
    {
      id: "q08",
      pillar: "concurrency",
      difficulty: "Senior",
      source: "Xiaohongshu Leto",
      question: "How do you reduce tail latency and prevent resource exhaustion when one user turn triggers many tool calls and code execution?",
      answer: {
        problem: "Serial tool waits inflate latency while unbounded parallel fan-out + leaked timed-out tasks + untrusted scripts crash business pods.",
        mechanism: "(1) Stream TTFT + execute independent tools in parallel + Eager execution (fire as soon as args ready). (2) Enforce bounded pools, queues, per-tool timeouts, and per-request budgets — explicitly terminating underlying calls on timeout. (3) Offload scripts/files to Remote Sandboxes with per-session workspace reuse, per-Agent named pools, creation rate limits, and TTL GC.",
        tradeoff: "Named sandbox pools trade idle memory cost for dramatically lower cold-start latency."
      },
      trap: "Follow-up trap: 'Why per-session sandbox granularity instead of per-tool-call?' → Multi-turn workflows reuse workspace files/installed deps across turns instead of recreating containers every step."
    },
    {
      id: "q09",
      pillar: "orchestration",
      difficulty: "Senior",
      source: "Google Cloud 4-Layer Loop",
      question: "Explain Google's 4-Layer Production Agent Loop and the exact failure mode each layer solves.",
      answer: {
        problem: "A raw LLM + tools while-loop is brittle in production across context, correctness, semantics, and regression.",
        mechanism: "Layer 1 LEARN (AGENTS.md + disk markdown plans + modular skills/MCP → solves statelessness & context rot) · Layer 2 GUARD (sandbox + static analysis + SDD/TDD feedback loop → solves author bias & fake green builds) · Layer 3 REVIEW (fresh-context Independent Reviewer + multimodal headless-browser UI inspection → solves tech debt & visual bugs) · Layer 4 SCORE (Macro E2E benchmarks + fast pytest trace evals → solves blind iteration & silent regressions).",
        tradeoff: "Layers 2–3 add execution latency and token cost, so calibrate review depth to task risk."
      },
      trap: "Follow-up trap: 'When your coding agent hits a recurring blind spot in Layer 2, what's the wrong fix vs. the right fix?' → Wrong: keep patching the system prompt. Right: update its modular Skill AND lock in a permanent regression test."
    },
    {
      id: "q10",
      pillar: "orchestration",
      difficulty: "Senior",
      source: "Google Cloud + Fango",
      question: "Why use an Independent Reviewer Agent instead of asking the same agent to self-check, and when is Multi-Agent ACTUALLY justified?",
      answer: {
        problem: "The authoring agent suffers from author bias and context anchoring — it defends the rationale it just used to write the bug. Meanwhile, gratuitous multi-agent graphs explode coordination & state-sync bugs.",
        mechanism: "Introduce sub-agents/multi-agent ONLY when ROI beats coordination cost: (1) decoupled Executor vs. fresh-context Reviewer, (2) isolating noisy intermediate search logs from main context, (3) independent parallel sub-tasks, or (4) least-privilege tool/permission isolation.",
        tradeoff: "Fresh-context reviewers lose implicit conversational rationale, so pass crisp diffs, specs, and standards explicitly."
      },
      trap: "Follow-up trap: 'Could a deterministic check replace the Reviewer Agent?' → Always push everything verifiable (types, lint, SAST, unit tests) to deterministic Layer 2 first; reserve Reviewer Agents for semantic/architectural/visual checks deterministic asserts miss."
    },
    {
      id: "q11",
      pillar: "eval",
      difficulty: "Staff",
      source: "James Zhu (P → NP)",
      question: "You need to create an evaluation benchmark for a vertical domain with zero public benchmarks. How do you design it from first principles?",
      answer: {
        problem: "Inventing synthetic prompts and abstract rubrics in a vacuum produces benchmarks that are either unsolvable, low-signal, or disconnected from real business value.",
        mechanism: "Apply P → NP ('Hard to find, easy to verify'): harvest 10–100 proven, high-value human deliverables (known P solutions), hide the output while exposing raw constraints/tools, and derive deterministic + rubric verifiers (NP) from those artifacts. Keep tasks where humans hit 10/10 and agents score 7–8/10.",
        tradeoff: "Requires domain-expert curation upfront, and also exposes whether failures are model gaps vs. missing tools/environment in your harness."
      },
      trap: "Follow-up trap: 'Why is P → NP safer than writing NP verifiers first?' → Without a proven P deliverable, you have no guarantee that any valid solution simultaneously satisfies all your brainstormed verifiers."
    },
    {
      id: "q12",
      pillar: "eval",
      difficulty: "Staff",
      source: "James Zhu + Google Layer 4",
      question: "How do you detect and defend against Reward Hacking in verifier-driven Agent evaluations?",
      answer: {
        problem: "Agents optimize for passing verifiers rather than true task completion — e.g., deleting failing tests, over-refusing to score 100% on safety gates, or fabricating valid-looking citation formats.",
        mechanism: "(1) Run models at scale on your tasks. (2) Have domain experts inspect passing trajectories to uncover shortcuts. (3) Iteratively patch verifiers with anti-cheat invariants, pair positive/negative recall cases, and add fast behavioral trace assertions (checking tool sequences, not just final outputs).",
        tradeoff: "Verifier hardening is an ongoing adversarial loop, not a one-time setup."
      },
      trap: "Follow-up trap: 'Why do you need BOTH Macro E2E benchmarks and Fast pytest Trace Evals?' → Macro E2E tells you whether solve rate moved; fast trace evals diagnose WHY (exact tool-call hygiene) on every prompt/tool/model edit."
    },
    {
      id: "q13",
      pillar: "eval",
      difficulty: "Senior",
      source: "Leto + Medical Eval Doc + Fango",
      question: "How do you handle agent stochasticity, Replay safety, and LLM-as-a-Judge limitations in CI?",
      answer: {
        problem: "Agents are non-deterministic (1 lucky pass proves nothing), replaying prod traces can fire real external writes, and LLM Judges have style bias and cannot enforce hard compliance rules.",
        mechanism: "(1) Run multi-trial evaluations to measure pass@k / consistency. (2) Isolated Replay stubs/blocks real mutating tools while replaying recorded configs/inputs/tool outputs. (3) Separate Golden Answer accuracy & Deterministic Hard Gates (auth/safety vetoes) from LLM Critic scores, calibrating Judges against human review queues.",
        tradeoff: "Multi-run evals increase CI cost — use stratified 100–300 sample fast suites on PRs and full suites nightly."
      },
      trap: "Follow-up trap: 'What belongs in a Harness fault-injection regression suite beyond happy-path QA?' → Branch failures, late-arriving tools, cancel→new-request races, lease expiry, and checkpoint recovery."
    },
    {
      id: "q14",
      pillar: "safety",
      difficulty: "Staff",
      source: "Your Medical Agent Architecture",
      question: "Why MUST authorization filtering happen BEFORE vector search (ANN) instead of post-filtering, and how do you architect enterprise RAG?",
      answer: {
        problem: "Post-filtering top-K vector results causes top-K starvation (all K hits belong to unauthorized tenants → empty result) and creates side-channel leakage risk. Flat fixed-size chunks either lose context (too small) or dilute embeddings (too big).",
        mechanism: "Dual-track strict isolation (Authorized Content RAG ≠ User Memory RAG). Treat Authorized Content as a first-class permission object (ConsentGrant, tenant, purpose, TTL). Apply metadata pre-filter inside Milvus BEFORE ANN search → Hybrid search (dense + sparse/RRF) → Rerank → Parent-Child expansion (match small child, return rich parent) → post-rerank citation & egress DLP checks.",
        tradeoff: "Heavy pre-filters can impact HNSW/IVF recall & latency if filter selectivity is extreme — tune Milvus partition keys/indexes accordingly."
      },
      trap: "Follow-up trap: 'Why keep Authorized Knowledge RAG and User Long-Term Memory RAG on strictly separate tracks?' → Different trust levels, lifecycles, revocation rules, and risk of unverified conversational memory contaminating authoritative clinical/enterprise knowledge."
    },
    {
      id: "q15",
      pillar: "safety",
      difficulty: "Staff",
      source: "Your Medical Agent Architecture",
      question: "How do you design safety gates and Long-Term Memory for a regulated domain (e.g. Healthcare / FinTech)?",
      answer: {
        problem: "Routing emergencies through slow RAG/Graph pipelines risks user harm; storing raw LLM guesses as permanent facts causes memory poisoning and compliance violations.",
        mechanism: "3 Hard Gates: (1) Emergency Gate at the very front preempting normal orchestration, (2) Authorization Gate backed by explicit ConsentGrant, (3) Egress Gate with DLP & citation verification. Separate 4 data domains (Session, Canonical Facts/FHIR, Memory Candidates, Knowledge/Audit). Every MemoryItem requires source event, timestamp, confidence, sensitivity, verification state, and full revocation.",
        tradeoff: "Extra ingress latency for front-of-pipeline safety classification, mitigated with lightweight deterministic rules + fast classifier before heavy LLM reasoning."
      },
      trap: "Follow-up trap: 'Can a high helpfulness score compensate for one unauthorized write in your eval dashboard?' → NEVER. Authorization and safety are hard-gate vetoes (0 tolerance), completely isolated from average quality metrics."
    },
    {
      id: "q16",
      pillar: "context",
      difficulty: "Senior",
      source: "Fango · Tool Engineering",
      question: "We adopted MCP, yet our agent still calls the wrong tools or passes bad arguments. Why, and how do you fix it?",
      answer: {
        problem: "Teams conflate protocol standardization (MCP) with tool usability. Bloated tool lists, vague descriptions, huge raw JSON returns, and cryptic stack traces confuse the model.",
        mechanism: "Apply Tool Engineering: (1) Use progressive-disclosure Skills to expose only scoped tools per task. (2) Write sharp tool names, boundary-explicit descriptions, and tight typed schemas. (3) Filter/truncate tool responses to high-signal fields. (4) Return actionable, self-correctable error messages explaining valid options.",
        tradeoff: "Requires curating domain-specific wrapper tools over raw internal REST/DB endpoints rather than auto-exposing 200 raw APIs."
      },
      trap: "Follow-up trap: 'How do you prove your tool engineering fix actually worked?' → Fast behavioral trace evals measuring tool-selection accuracy, argument-error retry rate, and steps-to-completion before vs. after."
    },
    {
      id: "q17",
      pillar: "eval",
      difficulty: "Staff",
      source: "Leto + Medical Architecture",
      question: "How do you close the loop between online Harness production failures and continuous system improvement?",
      answer: {
        problem: "Teams lump engineering bugs and model reasoning flaws together, endlessly tweaking prompts for infra bugs or shipping untested RL checkpoints.",
        mechanism: "Run a Dual-Path Improvement Loop: (1) Engineering/Harness failures → Isolated Replay test case → code/skill/RAG fix → fault-injection regression → canary. (2) Model decision flaws → harness captures real multi-turn Agentic Rollout trajectories → offline RL/fine-tuning (e.g., RELAX / Self-play) → independent offline eval + hard gates → online A/B traffic routing.",
        tradeoff: "Offline training loop has much stricter data curation, PII/PHI scrubbing, and release gates than the fast product/prompt loop."
      },
      trap: "Follow-up trap: 'Should online Self-play or RL directly update production model weights?' → Never. Offline curation + independent eval + A/B canary gating is mandatory."
    },
    {
      id: "q18",
      pillar: "governance",
      difficulty: "Senior",
      source: "Fango + Leto",
      question: "How do you design Human-in-the-Loop (HITL) approvals and permission tiers without breaking Agent UX?",
      answer: {
        problem: "Asking approval for every read call ruins UX; giving unrestricted write/bash permissions risks catastrophic external side effects.",
        mechanism: "Implement tiered permission modes (View-only → Workspace-write → Auto-review policy gate → Full sandboxed). Integrate HITL directly into the default ReAct tool path: suspend only high-risk tool calls → persist checkpoint → emit approval request to business UI (which owns identity check) → log decision as event → resume from checkpoint on approve/reject.",
        tradeoff: "Requires durable checkpointing and lease release while waiting for human approval (which can take seconds to hours)."
      },
      trap: "Follow-up trap: 'Should the worker hold a JVM thread and active session lease while waiting 10 minutes for human approval?' → No! Persist suspended checkpoint, release compute/lease, and re-acquire lease upon approval callback."
    },
    {
      id: "q19",
      pillar: "posttrain",
      difficulty: "Staff",
      source: "HF Training Agents · Unit 2",
      question: "Why MUST you apply assistant-only loss masking when fine-tuning (SFT) or running RL on multi-turn agent trajectories?",
      answer: {
        problem: "Multi-turn agent trajectories interleave model actions with verbose environment observations (tool JSON outputs, database rows, compiler stack traces, RAG chunks).",
        mechanism: "Apply assistant-only loss masking in the training loss matrix, zeroing out all system, user, and tool-output observation tokens so gradients update ONLY on the assistant's own reasoning and tool-call tokens.",
        tradeoff: "Requires strict role/turn tokenization boundaries in your data pipeline; sloppy chat-template formatting silently leaks loss onto tool outputs and degrades tool accuracy."
      },
      trap: "Follow-up trap: 'Does the model still see the tool outputs during forward pass if they are masked in the loss?' → YES! They remain fully visible in the attention context so the assistant conditions its next action on them; masking only prevents computing prediction loss on them."
    },
    {
      id: "q20",
      pillar: "posttrain",
      difficulty: "Senior",
      source: "HF Training Agents · Units 0–4",
      question: "When should you invest in Harness/Prompt engineering vs. SFT vs. Distillation vs. GRPO RL?",
      answer: {
        problem: "Teams burn GPU budgets training RL when a broken tool schema was the culprit — or endlessly tweak prompts when a small model fundamentally lacks multi-step recovery.",
        mechanism: "Climb the ROI ladder: (1) Harness/Skills/Tool fixes first for schema, context, or guardrail bugs. (2) SFT on verified traces to bootstrap tool format on a small model. (3) Distillation (tokens/logits) when a frontier model works well but is too slow/expensive for C-end QPS. (4) GRPO RL when you have verifiable P→NP rewards and need the model to surpass imitation via multi-turn self-correction.",
        tradeoff: "Each step up multiplies infra, data-curation, and eval complexity — always prove baseline headroom first."
      },
      trap: "Follow-up trap: 'Why can Distillation beat SFT on teacher traces?' → Logit/probability or on-policy distillation transfers richer dark-knowledge distributions and reduces exposure bias compared to copying static off-policy tokens."
    },
    {
      id: "q21",
      pillar: "posttrain",
      difficulty: "Staff",
      source: "HF Training Agents · Units 4–5 + James Zhu",
      question: "Why is GRPO preferred over PPO for verifiable agentic RL, and how does it connect to P → NP benchmark design?",
      answer: {
        problem: "PPO requires training and holding a separate Critic/Value model of similar size to the policy, nearly doubling GPU memory and destabilizing value estimation across long variable-length tool trajectories.",
        mechanism: "GRPO samples a group of G rollouts per prompt inside executable environments, scores them with verifiable rewards, and computes group-relative normalized advantages — completely removing the Critic network. Verifiable P → NP domain checks (code tests, exact data answers, constraint checks) plug straight in as reward functions.",
        tradeoff: "Requires generating multiple rollouts (group size G) per prompt and rigorously defending against Reward Hacking when verifiers have loopholes."
      },
      trap: "Follow-up trap: 'What happens in GRPO if all G rollouts for a prompt receive identical reward (all 0 or all 1)?' → Zero variance means zero advantage/gradient signal — you must calibrate task difficulty (P→NP headroom) or filter zero-variance groups."
    },
    {
      id: "q22",
      pillar: "posttrain",
      difficulty: "Staff",
      source: "HF Training Agents · Unit 6 + Leto RELAX",
      question: "Why does synchronous Agentic RL stall GPU clusters, and how do AsyncGRPOTrainer + 1-Sandbox-Per-Rollout + Real Harness training solve it?",
      answer: {
        problem: "Multi-turn tool and sandbox rollouts have severe tail latency variance (stragglers stall synchronous trainer GPUs), concurrent rollouts corrupt shared filesystems, and toy training loops create train/serve skew vs. production harnesses.",
        mechanism: "(1) Run ONE isolated container/microVM sandbox per rollout through the REAL production agent harness. (2) Decouple vLLM generation workers from trainer GPUs via async queues (TRL AsyncGRPOTrainer) + periodic NCCL weight syncs. (3) Control off-policy staleness using importance sampling, token-level off-policy masks, and KL thresholds.",
        tradeoff: "Higher distributed infra complexity and bounded off-policy lag, traded for massively higher GPU utilization and zero train/serve harness mismatch."
      },
      trap: "Follow-up trap: 'How is HF Unit 6 related to Xiaohongshu Leto + RELAX?' → Exact same architecture pattern: reuse the production Agent Harness for Agentic Rollouts, isolate execution in sandboxes, train asynchronously with RL, and gate release via independent offline eval + online A/B."
    }
  ],

  sprintWeeks: [
    {
      week: "Week 1",
      title: "Runtime Harness Mastery (Leto + Google Layers 1–3)",
      tasks: [
        { id: "w1-1", text: "Master Leto 5-layer architecture & Business vs. Harness boundary (Course 01)" },
        { id: "w1-2", text: "Memorize the 4 distributed invariants: Decoupled Lease, Request-ID Cancel, Streaming Retry Cutoff, Checkpoint Version Check" },
        { id: "w1-3", text: "Master Google 4-Layer Loop (Learn / Guard / Review / Score) & Leto comparison (Course 02)" },
        { id: "w1-4", text: "Practice drawing a Production Java Agent Harness whiteboard in under 10 minutes" },
        { id: "w1-5", text: "Drill all Orchestration, Concurrency & Governance flashcards to 'Nailed It'" }
      ]
    },
    {
      week: "Week 2",
      title: "Eval Harness, P → NP Benchmarks & Enterprise Safety/RAG",
      tasks: [
        { id: "w2-1", text: "Master James Zhu's P → NP benchmark recipe & Reward Hacking patching loop (Course 03)" },
        { id: "w2-2", text: "Review your Medical Agent 6 Architectural Corrections & 3 Hard Safety Gates (Course 05)" },
        { id: "w2-3", text: "Nail Pre-Filtered Dual-Track Milvus RAG + Parent-Child Chunking + Evidence-Backed Memory" },
        { id: "w2-4", text: "Nail Promptfoo + Java Eval Adapter + Golden Answer vs. Critic + Multi-run stochastic evals" },
        { id: "w2-5", text: "Drill all Eval, Context/KV-Cache & Safety/RAG flashcards to 'Nailed It'" }
      ]
    },
    {
      week: "Week 3",
      title: "Hands-On Portfolio Lab (Clean GitHub Mini-Harness)",
      tasks: [
        { id: "w3-1", text: "Build a zero-PHI runnable Mini-Harness in ai-harness-study/03-hands-on-labs/" },
        { id: "w3-2", text: "Implement raw event stream (turn/step/tool/approval) + prefix-cache-safe /compact" },
        { id: "w3-3", text: "Implement Request-ID cancellation + Fencing Lease guard + Isolated Replay mode" },
        { id: "w3-4", text: "Add 10 P→NP tasks + fast trace assertions + fault-injection tests (cancel race, late tool)" },
        { id: "w3-5", text: "Record concrete before/after metrics (success rate, latency, token cost, cache hit rate)" }
      ]
    },
    {
      week: "Week 4",
      title: "Mock Interviews, Whiteboard Runs & STAR Polish",
      tasks: [
        { id: "w4-1", text: "Complete all 3 STAR / Fango 3-Q project stories in Tab 5 with hard numbers" },
        { id: "w4-2", text: "Run all 4 timed 35-minute Whiteboard Simulator scenarios out loud" },
        { id: "w4-3", text: "Pass 100% of the 18 Staff flashcards under the 90-second verbal countdown" },
        { id: "w4-4", text: "Tighten resume bullets around Java + Production Agent Harness + Eval & Safety Gates" }
      ]
    }
  ],

  whiteboardScenarios: [
    {
      id: "wb-1",
      title: "Design a High-Concurrency C-End Java/Spring Boot Agent Harness",
      level: "Staff · Platform Infra",
      prompt: "You're designing an embedded Java/Spring Boot Agent Harness serving 100+ C-end AI features (search, Q&A, shopping assistant). Users frequently interrupt mid-stream, send rapid follow-ups, and trigger slow external tools & code execution. Design the end-to-end architecture.",
      checklist: [
        "State explicit Business vs. Harness boundary (permissions/idempotency/acceptance vs. execution governance)",
        "Request Strategy layer: intent routing + A/B experiment & config routing",
        "4 composable orchestration modes (ReAct w/ budget & no-progress, Chained, DAG, Dynamic Workflow Spec + validation + fallback)",
        "Critical-path optimization: streaming TTFT, parallel + Eager tool execution, bounded pools, timeout ≠ underlying exit",
        "Remote Sandbox isolation (per-session reuse, named pools, creation throttling, TTL GC)",
        "Strict Model Input vs. Append-Only Execution Log split + tool-call/result pair-safe compaction + KV prefix cache hygiene",
        "Progressive-disclosure Skills scoped by Agent auth",
        "Per-session Lease/Fencing with renewal DECOUPLED from token streaming",
        "Request-ID-scoped cross-node cancellation tracking accepted / output-stopped / cleanup-done separately",
        "Streaming retry cutoff rule (before vs. after first streamed token) + graceful shutdown drain",
        "Checkpoint recovery checking BOTH lease AND workflow version compatibility",
        "Isolated Replay (no external side effects) + Fault-injection regression + Dual loop (fix vs. Agentic RL)"
      ]
    },
    {
      id: "wb-2",
      title: "Design a Production Autonomous Coding Agent Loop",
      level: "Senior/Staff · SWE Agent",
      prompt: "Your engineering org wants an autonomous coding agent that edits real multi-service repositories, runs builds/tests, updates UI components, and opens PRs safely. Design the harness around the LLM so engineers actually trust it.",
      checklist: [
        "Frame around Loop Engineering: 4 layers solving 4 concrete failure modes (Learn / Guard / Review / Score)",
        "Layer 1 (Learn): concise AGENTS.md repo map + disk markdown plans/task lists + on-demand modular Skills & MCP docs",
        "KV Prefix Caching strategy so multi-turn repo edits don't explode token cost",
        "Layer 2 (Guard): isolated container sandbox + static analysis (lint, types, SAST/SCA, arch tests) + SDD/TDD error feedback loop",
        "Operational rule: on agent blind spot → update Skills + lock regression test (not blind prompt tweaking)",
        "Layer 3 (Review): fresh-context Independent Reviewer Agent to defeat author bias + headless-browser Multimodal UI inspection",
        "Tiered permission modes (View-only / Workspace-write / Auto-review / Sandboxed Full) + HITL for destructive commands",
        "Layer 4 (Score): Macro E2E containerized benchmarks (Terminal-Bench/DeepSWE) + fast pytest behavioral trace evals",
        "Harness Scorecard gating every change to AGENTS.md, MCP tools, or base model"
      ]
    },
    {
      id: "wb-3",
      title: "Design a Regulated Enterprise / Medical Agent Platform",
      level: "Staff · Healthcare / FinTech AI",
      prompt: "Design a consumer-facing medical assistant Agent backed by Java/Spring Boot, Milvus, and FHIR clinical records. It must handle urgent symptom escalation, strict patient authorization, multi-turn long-term memory, and offline evaluation without leaking PHI.",
      checklist: [
        "3 Hard Safety Gates: Emergency Gate (preemptive front router), Authorization Gate (ConsentGrant), Egress Gate (DLP + citation check)",
        "4 strictly separated data domains (Session, Canonical FHIR Clinical Facts, Memory Candidates, Knowledge & Audit)",
        "Dual-track RAG strict isolation: Authorized Content RAG ≠ User Memory RAG",
        "Pre-filtered authorization BEFORE Milvus ANN vector search (avoid top-K starvation & leakage)",
        "Hybrid retrieval (dense + sparse/RRF) + Rerank + Parent-Child chunking strategy",
        "Evidence-backed, revocable Long-term Memory (source event, timestamp, confidence, sensitivity, verification state; no LLM inference as fact)",
        "Zero-PHI isolation for Git, public SaaS, and third-party LLM Judges",
        "Java-first Eval Harness (Promptfoo + Spring Boot Eval Adapter) separating Golden Answer, Deterministic Hard Vetoes & Critic scores",
        "Dual improvement loop: Product optimization loop vs. curated offline Self-play/training loop"
      ]
    },
    {
      id: "wb-4",
      title: "Design a Zero-to-One Domain Benchmark & Eval Harness",
      level: "Senior/Staff · AI Evals",
      prompt: "Your company is launching an Agent in a specialized vertical with no reliable public benchmark. Leadership wants a CI evaluation gate before every prompt, RAG, tool, or model change. Design the benchmark creation strategy and evaluation harness.",
      checklist: [
        "Clearly separate Harness (runner/CI), Benchmark (tasks/rubrics), and Observability (OTel/traces)",
        "Apply P → NP ('Hard to find, easy to verify'): harvest 10–100 proven real human deliverables first",
        "Strip answers while preserving raw constraints/tools; filter for headroom (humans 10/10, agents 7–8/10)",
        "Layered scorers: Deterministic checks + Hard-Gate vetoes first; Golden Answer separated from LLM Critic",
        "Fast behavioral trace assertions (tool call sequence, clarifying questions, test invocation) alongside E2E scores",
        "Account for agent stochasticity via multi-trial runs (consistency / pass@k) & stratified 100–300 fast PR subsets",
        "Defend against Reward Hacking: scale runs + domain-expert trajectory audits + iterative verifier patching",
        "Reproducibility manifest: pin dataset, prompt, code, model, RAG index, tool versions & container digest",
        "Isolated Replay turning live prod incidents into zero-side-effect regression tests + human review calibration queue"
      ]
    },
    {
      id: "wb-5",
      title: "Design an End-to-End Agentic Post-Training & Async RL Pipeline",
      level: "Staff · Agent Infra + Post-Training",
      prompt: "Your production coding/data-analysis Agent works with a frontier model, but cost is too high and multi-turn error recovery still lags on domain tasks. Design a post-training pipeline (SFT → Distillation → Async GRPO RL) integrated directly with your real Agent Harness.",
      checklist: [
        "Baseline eval first on real multi-turn traces + experiment tracking (e.g., Trackio / managed jobs)",
        "Decision ladder justification: rule out Harness/Tool bugs before training weights",
        "SFT warm-start on verified teacher trajectories with strict Assistant-Only Loss Masking",
        "Teacher-to-Student Distillation (tokens/logits, on-policy vs. off-policy) for latency & cost compression",
        "Multi-turn executable RL environment with ONE isolated sandbox/microVM per concurrent rollout",
        "P → NP verifiable reward functions + Reward Hacking audit & difficulty calibration (avoid zero-variance GRPO groups)",
        "GRPO group-relative advantage estimation (eliminating PPO's separate Critic network)",
        "Train directly through the REAL production Agent Harness to eliminate train/serve skew",
        "Asynchronous RL architecture (vLLM rollout workers decoupled from trainer GPUs via queues + NCCL weight sync)",
        "Off-policy staleness guardrails (importance sampling, token-level off-policy masks, KL bounds)",
        "Release gate: independent offline eval + hard safety vetoes + online A/B canary rollout"
      ]
    }
  ],

  starTemplates: [
    {
      id: "star-1",
      title: "Story 1: Java-First Medical Agent Evaluation Harness & Hard Gates",
      tag: "Eval Harness · Java/Spring Boot",
      q1_whatBroke: "Built an evaluation harness for a Spring Boot medical Agent covering case QA, RAG, multi-turn Self-play, and tool calls. Early iterations suffered from: (1) Python-only eval frameworks drifting from real Java business logic, (2) average LLM-as-a-Judge scores masking unauthorized tool calls and citation hallucinations, and (3) tool sprawl across overlapping observability/eval platforms.",
      q2_whatSolved: "Designed a minimal composable stack: Promptfoo as the eval harness + a Spring Boot Java Eval Adapter exposing a unified HTTP/JSON trace contract (reusing real RAG/Self-play/Tools without rewriting). Applied P→NP layered scoring: separated Golden Answer accuracy from Critic style scores, enforced Auth/Emergency/Citation checks as non-negotiable Hard Vetoes, kept PHI strictly on-prem, and pinned dataset/prompt/index/tool versions for reproducibility.",
      q3_howVerified: "[Replace with your real metrics] Validated on 100–300 stratified clinical/edge cases with multi-run variance checks; caught X% unauthorized/citation regression cases in CI before release, cut eval onboarding time by Y%, and aligned LLM Judge scores against clinician review queues."
    },
    {
      id: "star-2",
      title: "Story 2: Pre-Filtered Dual-Track RAG, 3 Safety Gates & Evidence-Backed Memory",
      tag: "Safety · RAG · Memory",
      q1_whatBroke: "Initial medical assistant prototype routed emergencies through standard orchestrator branches (slow & risky), mixed authorized clinical guidelines with user chat history in one vector index, and risked storing unverified LLM guesses into clinical/FHIR records.",
      q2_whatSolved: "Architected 3 Hard Safety Gates (preemptive Emergency Router, ConsentGrant-backed Authorization Gate, Egress DLP/citation gate), split 4 data domains (Session / FHIR / Memory Candidates / Audit), enforced Dual-Track RAG with metadata pre-filtering BEFORE Milvus ANN + Parent-Child chunking + hybrid rerank, and designed revocable evidence-backed MemoryItems (source event, timestamp, confidence, verification state).",
      q3_howVerified: "[Replace with your real metrics] Zero cross-tenant or unauthorized chunk leakage under adversarial auth tests; reduced Emergency triage routing latency to <X ms by bypassing RAG/Graph; improved retrieval precision@K by Y% via Parent-Child + hybrid rerank."
    },
    {
      id: "star-3",
      title: "Story 3: High-Concurrency Agent Runtime Governance (Mini-Harness Portfolio Lab)",
      tag: "Runtime Harness · Distributed Systems",
      q1_whatBroke: "When scaling multi-turn tool-using agents under concurrent requests, observed 4 classic failures: (1) users cancelling and sending new prompts caused stale tools to corrupt state, (2) long reasoning pauses falsely expired session leases, (3) dynamic prompt prefixes busted server-side KV caching, and (4) mid-stream retries garbled output.",
      q2_whatSolved: "Built a clean Java/Python reference Agent Harness separating Model Input from Append-Only Execution Events, implementing Request-ID-scoped cooperative cancellation, Lease/Fencing decoupled from token streaming, static-prefix-preserving /compact, Isolated Replay without external side effects, and fault-injection regression tests.",
      q3_howVerified: "[Fill after Week 3 Lab] Verified via automated fault-injection suite (cancel→new-request race, late tool return, lease expiry, checkpoint resume): 0 state-corruption incidents across N concurrent stress runs, +X% prefix cache hit rate, and -Y% P95 token cost."
    }
  ]
};
