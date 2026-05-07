# BUILD CONTINUITY ENGINE — MASTER ARCHITECTURE DOCUMENT
### Version 1.0 — Final Lock
### Classification: Lead Architect Reference — Complete Execution Blueprint

---

> **System Identity Statement:**
> This is not a project manager. It is not a Kanban board. It is not a sprint tracker.
> This is a **Build Continuity Engine** — a system whose singular obsession is answering one question
> at midnight when you sit down exhausted in front of 15 half-built products:
> *"What do I build next, on which project, and exactly how do I prompt my AI to build it?"*
> Everything else is a feature. This is the product.

---

## TABLE OF CONTENTS

```
PART 1 — SYSTEM IDENTITY & PHILOSOPHY
  1.1  The Real Problem (Refined from Discovery)
  1.2  The Five Core Insights
  1.3  What This System Is NOT
  1.4  The North Star Metric

PART 2 — ARCHITECTURE OVERVIEW
  2.1  System Layers
  2.2  Data Flow Diagram (text)
  2.3  The Eight Engines
  2.4  Tech Stack (Final, Locked)
  2.5  Why Every Tech Choice Was Made

PART 3 — COMPLETE FILE TREE
  3.1  Root Structure
  3.2  App Layer (Next.js 14)
  3.3  Database Layer (Supabase)
  3.4  Worker Layer (BullMQ)
  3.5  Package Layer (Shared)
  3.6  Config & Tooling

PART 4 — PHASE 0: DATA MODEL
  4.1  Design Principles
  4.2  Full SQL Schema (All Tables)
  4.3  TypeScript Types (Complete)
  4.4  Database Relationships
  4.5  Row Level Security Policies
  4.6  Supabase Edge Functions List
  4.7  API Contract Definitions
  4.8  Event Type Registry

PART 5 — PHASE 1: WAR ROOM UI
  5.1  Product Philosophy
  5.2  Screen Architecture
  5.3  Component Breakdown
  5.4  Health Score Algorithm
  5.5  Project Card Spec
  5.6  Status State Machine
  5.7  Data Fetching Strategy
  5.8  Manual Project Entry Flow

PART 6 — PHASE 2: SUB-PROMPT GENERATOR
  6.1  Why This Is The Killer Feature
  6.2  The Prompt Chain Model
  6.3  Context Assembly Algorithm
  6.4  Prompt Taxonomy
  6.5  The Generator API
  6.6  The Prompt Vault UI
  6.7  Output Logging Mechanism
  6.8  Chain Continuation Logic
  6.9  Multi-Model Routing for Generation
  6.10 Phase Prompt Templates

PART 7 — PHASE 3: GITHUB APP INTEGRATION
  7.1  GitHub App vs OAuth Decision
  7.2  App Configuration
  7.3  Webhook Payload Processing
  7.4  Commit Parser
  7.5  File Tree Analyzer
  7.6  Repository Linker

PART 8 — PHASE 4: AUDITOR PIPELINE
  8.1  Two-Pass Architecture
  8.2  Pass 1: Structural Verifier
  8.3  Pass 2: Semantic LLM Verifier
  8.4  The LLM Router (Full Design)
  8.5  DAG Engine
  8.6  Phase Advancement Logic
  8.7  Failure Handling

PART 9 — PHASE 5: RESURRECTION ENGINE
  9.1  The Dead Project Problem
  9.2  Resurrection Trigger
  9.3  Context Assembly for Dead Projects
  9.4  Briefing Generation
  9.5  The Resurrection UI

PART 10 — PHASE 6: FINANCIAL TRACKER
  10.1 The ₹25L / 3-Year Model
  10.2 Per-Project Projections
  10.3 Global Factory View
  10.4 Ship Rate Algorithm
  10.5 Trajectory Calculator
  10.6 Warning Signals

PART 11 — PHASE 7: CONTENT ENGINE
  11.1 Content Trigger Events
  11.2 Content Types
  11.3 The Generation Pipeline
  11.4 Review Queue
  11.5 Platform Adapters

PART 12 — PHASE 8: MIDNIGHT MODE
  12.1 Activation Mechanism
  12.2 Focus State Design
  12.3 Single-Task Surface
  12.4 Session Tracking

PART 13 — LLM ROUTER (COMPLETE DESIGN)
  13.1 Provider Registry
  13.2 Routing Decision Tree
  13.3 Cost Tracking
  13.4 Budget Guard
  13.5 Fallback Chain

PART 14 — BUILD EXECUTION PROMPTS
  14.1 Phase 0 — Data Model Prompts
  14.2 Phase 1 — War Room UI Prompts
  14.3 Phase 2 — Sub-Prompt Generator Prompts

PART 15 — ENVIRONMENT VARIABLES & CONFIG
PART 16 — DEPLOYMENT STRATEGY
PART 17 — CRITICAL DECISIONS LOG
```

---

# PART 1 — SYSTEM IDENTITY & PHILOSOPHY

## 1.1 The Real Problem (Refined from Discovery)

The discovery conversation surfaced something more precise than "project management is broken."

The actual problem is **context evaporation**. Here is what happens in the current workflow:

1. You start a midnight session on Project X. You're in flow. You generate 40 prompts with Claude/Gemini. Significant architecture gets built.
2. An idea for Project Y interrupts. You switch.
3. Three days later, Project X doesn't exist in your memory anymore. Not because you're disorganized — because the **context lived nowhere except inside an ephemeral chat session and your own head.**
4. Re-entering Project X requires 20-40 minutes of re-reading old chats, re-understanding the architecture, and mentally reconstructing "where I was."
5. That friction is so painful that you sometimes just don't go back. The project goes cold.

**This is not a tracking problem. It is a context persistence problem.**

The system being built here is fundamentally a **context exteriorization engine** — it takes the context that currently lives in your head and in disposable chat windows, and stores it in a structured, queryable, reconstructable form.

The prompt generator, the war room, the health scores — they are all interfaces to this core function.

## 1.2 The Five Core Insights

These five insights emerged from the discovery process and should be treated as **inviolable architectural constraints**. Every feature decision must pass through these.

**Insight 1: The Midnight Operator Mental Model**

The primary user of this system is you, at midnight, after a long day, running on caffeine and momentum. This is not a metaphor — it is the design persona. Cognitive load is minimal. Decision fatigue is high. The UI must make the right next action **obvious without requiring interpretation**. No dashboards that require reading. No metrics that require mental math. One project, one action, zero ambiguity.

**Insight 2: Prompts Are The Product**

The "architecture files" for your projects are not documentation. They are **executable instructions for AI systems**. A 5000-line Claude-generated architecture file is, at its core, a structured prompt chain. The insight here is that prompt chains are the actual unit of work in an AI-native development workflow. The system must treat prompts as first-class citizens: versioned, sequenced, logged, and continuable.

**Insight 3: LLMs Are Expensive. Rules Are Free.**

With a ₹5,000/month budget ($58) across 15 active projects, you cannot afford to fire an LLM on every commit. The auditor pipeline must invert the current assumption. The default is: **do everything without an LLM first**. LLMs are called only when rule-based systems provably cannot make the decision. Every LLM call must justify its cost against the budget.

**Insight 4: The System Must Work On Day One With Zero GitHub Integration**

The value of this system cannot be gated behind GitHub sync. On day one, you have 15 projects sitting in your head with no structured data anywhere. The system must provide immediate value through **manual context entry** and the sub-prompt generator, before a single webhook is configured. GitHub sync makes everything automatic. Manual entry makes everything possible immediately.

**Insight 5: Dead Projects Are Revenue. Not Failures.**

The instinct is to treat stalled/dead projects as losses. The reframe: a dead project is a **partially-built asset** whose completion cost is lower than starting fresh, and whose revenue potential still exists. The Resurrection Engine is not a recovery tool — it is a **portfolio reactivation tool**. Every dead project in the factory is an option with positive expected value.

## 1.3 What This System Is NOT

Explicitly defining what to not build is as important as defining what to build. These are anti-features:

- **Not a collaboration tool** — No comments, no assignments, no notifications to other users. Solo operator, single-user, optimized ruthlessly for one person.
- **Not a time tracker** — No timers, no work logs, no "hours spent." Time tracking creates anxiety and bureaucracy. The system tracks *momentum*, not minutes.
- **Not a Gantt chart generator** — No timeline views, no deadline bars, no critical path visualizations. These are project manager tools. You are a builder.
- **Not a reporting tool** — No weekly summaries, no stakeholder exports, no slide generation (except the content engine, which serves a completely different purpose).
- **Not a code editor or IDE integration** — The system reads code via GitHub. It does not run inside VS Code or Cursor. It is a command center, not a development environment.

## 1.4 The North Star Metric

One metric governs all feature prioritization decisions:

> **Time from "sit down at computer" to "first AI prompt typed for today's session"**

Current baseline: ~20-40 minutes (re-reading chats, reconstructing context, deciding which project)

Target: **Under 60 seconds**

Every feature is evaluated against this metric. If it doesn't reduce this number, it doesn't get built first.

---

# PART 2 — ARCHITECTURE OVERVIEW

## 2.1 System Layers

```
┌─────────────────────────────────────────────────────────────────────┐
│  PRESENTATION LAYER                                                  │
│  Next.js 14 App Router · shadcn/ui · Tailwind CSS                  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌───────────┐ │
│  │  War Room    │ │   Prompt     │ │  Financial   │ │  Content  │ │
│  │  (main view) │ │   Vault      │ │  Tracker     │ │  Engine   │ │
│  └──────────────┘ └──────────────┘ └──────────────┘ └───────────┘ │
└─────────────────────────────────────────────────────────────────────┘
           │                    │                    │
┌─────────────────────────────────────────────────────────────────────┐
│  API LAYER                                                           │
│  Next.js Route Handlers (App Router API routes)                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │ Projects │ │ Prompts  │ │ Auditor  │ │ Resurrect│ │ Webhooks ││
│  │   CRUD   │ │Generate  │ │ Verify   │ │  Engine  │ │ GitHub   ││
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘│
└─────────────────────────────────────────────────────────────────────┘
           │                    │                    │
┌──────────────────────┐ ┌──────────────────────────────────────────┐
│  QUEUE LAYER         │ │  INTELLIGENCE LAYER                       │
│  BullMQ + Upstash    │ │  LLM Router                               │
│  Redis               │ │  ┌─────────┐ ┌─────────┐ ┌────────────┐ │
│  ┌──────────────────┐│ │  │ Tier 0  │ │ Tier 1  │ │  Tier 2-4  │ │
│  │ audit:queue      ││ │  │ Rules   │ │ Ollama  │ │Groq/Claude │ │
│  │ health:queue     ││ │  │ (free)  │ │ (local) │ │ (paid)     │ │
│  │ content:queue    ││ │  └─────────┘ └─────────┘ └────────────┘ │
│  │ resurrect:queue  ││ │                                           │
│  └──────────────────┘│ └──────────────────────────────────────────┘
└──────────────────────┘
           │                    │
┌─────────────────────────────────────────────────────────────────────┐
│  DATA LAYER                                                          │
│  Supabase (Postgres + pgvector + Auth + Storage + Realtime)         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │ projects │ │  phases  │ │ prompt_  │ │  commits │ │ health_  ││
│  │          │ │          │ │  chains  │ │          │ │  scores  ││
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘│
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │ financial│ │ content_ │ │   llm_   │ │ resurrect│ │  users   ││
│  │_projectns│ │  drafts  │ │  usage   │ │_sessions │ │          ││
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘│
└─────────────────────────────────────────────────────────────────────┘
           │
┌─────────────────────────────────────────────────────────────────────┐
│  EXTERNAL INTEGRATIONS                                               │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                │
│  │ GitHub App   │ │  Groq API    │ │ OpenAI API   │                │
│  │ (webhooks)   │ │  (Llama-3)   │ │  (GPT-4o)    │                │
│  └──────────────┘ └──────────────┘ └──────────────┘                │
│  ┌──────────────┐ ┌──────────────┐                                  │
│  │ Anthropic    │ │ Google Gemini│                                  │
│  │ API (Claude) │ │ API          │                                  │
│  └──────────────┘ └──────────────┘                                  │
└─────────────────────────────────────────────────────────────────────┘
```

## 2.2 Data Flow: The Critical Path

The most important data flow in the system — from "commit pushed" to "phase marked complete":

```
Developer pushes commit to GitHub
       │
       ▼
GitHub App Webhook fires → POST /api/webhooks/github
       │
       ▼
Svix signature verification (reject if invalid)
       │
       ▼
Commit Parser: extract message, files changed, diff stats
       │
       ▼
Project Resolver: match repo URL to project in DB
       │
       ▼
Phase Resolver: find current active phase for project
       │
       ▼
Job enqueued: audit:queue { project_id, phase_id, commit_sha }
       │
       ▼
┌─── PASS 1: STRUCTURAL CHECK (no LLM, <50ms) ───────────────────┐
│  - Required files exist? (check completion_criteria.required_files)
│  - Test files present if phase requires tests?                   │
│  - Package.json changes match expected dependencies?             │
│  - Commit message matches phase keywords?                        │
│  Result: PASS | FAIL | NEEDS_SEMANTIC_CHECK                      │
└──────────────────────────────────────────────────────────────────┘
       │
       ├── FAIL → Update phase blocker, notify war room
       │
       ├── PASS → Phase advancement triggered (skip LLM)
       │
       └── NEEDS_SEMANTIC_CHECK →
              │
              ▼
┌─── PASS 2: SEMANTIC CHECK (LLM, ~2-5s) ────────────────────────┐
│  LLM Router selects: Groq Llama-3 8B (fast, cheap)              │
│  Context assembled:                                              │
│    - Phase completion_criteria (from DB)                         │
│    - Code diff (from GitHub API)                                 │
│    - Phase description                                           │
│  Prompt: "Does this diff satisfy these criteria? YES/NO/PARTIAL"│
│  Result: COMPLETE | INCOMPLETE | NEEDS_HUMAN_REVIEW              │
└──────────────────────────────────────────────────────────────────┘
       │
       ├── COMPLETE → Advance phase, update health score
       │
       ├── INCOMPLETE → Log reason, keep phase active
       │
       └── NEEDS_HUMAN_REVIEW → Flag in war room for manual check
```

## 2.3 The Eight Engines

The system is composed of eight distinct engines. Each is independently deployable and has a single responsibility.

| Engine | Responsibility | Phase Built |
|--------|---------------|-------------|
| War Room Engine | Real-time project state visualization | Phase 1 |
| Prompt Generator Engine | AI-powered next-step prompt chain generation | Phase 2 |
| GitHub Sync Engine | Commit ingestion and repository linking | Phase 3 |
| Auditor Engine | Two-pass code verification | Phase 4 |
| DAG Engine | Phase dependency enforcement | Phase 4 |
| Resurrection Engine | Dead project context reconstruction | Phase 5 |
| Financial Engine | ₹ trajectory modeling | Phase 6 |
| Content Engine | Build-in-public content generation | Phase 7 |

## 2.4 Tech Stack (Final, Locked)

```
FRONTEND
  Framework:         Next.js 14 (App Router)
  UI Components:     shadcn/ui
  Styling:           Tailwind CSS (JIT)
  State Management:  Zustand (client), TanStack Query (server)
  Real-time:         Supabase Realtime (WebSockets)
  Charts:            Recharts
  Icons:             Lucide React
  Forms:             React Hook Form + Zod

BACKEND
  Runtime:           Node.js 20 (via Next.js Route Handlers)
  API Style:         REST (Next.js Route Handlers, not tRPC)
  Webhook Security:  Svix (signature verification)
  Job Queue:         BullMQ
  Cache/Queue Store: Upstash Redis (serverless Redis)
  File Storage:      Supabase Storage

DATABASE
  Primary DB:        Supabase Postgres 15
  Vector Extension:  pgvector (built into Supabase)
  Auth:              Supabase Auth (single-user, magic link)
  Realtime:          Supabase Realtime
  Migrations:        Supabase CLI

LLM PROVIDERS (in routing priority order)
  Tier 0:            Rule-based (no LLM)
  Tier 1:            Ollama (local, free — dev/testing)
  Tier 2:            Groq Llama-3 8B (fast verification)
  Tier 3:            Groq Llama-3 70B (deep verification)
  Tier 4:            Anthropic Claude Sonnet (context resurrection)
  Tier 4b:           OpenAI GPT-4o (fallback for Tier 4)
  Tier 4c:           Google Gemini 1.5 Pro (fallback)

EXTERNAL SERVICES
  GitHub Integration: GitHub App (not OAuth)
  Webhook Delivery:   Svix
  Deployment:         Vercel (frontend + API routes)
  Database Hosting:   Supabase (managed Postgres)
  Redis Hosting:      Upstash (serverless, per-request pricing)

TOOLING
  Package Manager:    pnpm (workspaces)
  TypeScript:         5.x strict mode
  Linting:            ESLint + Prettier
  Testing:            Vitest (unit) + Playwright (e2e)
  Schema Validation:  Zod (runtime) + TypeScript (compile)
  Environment:        T3 Env (type-safe env vars)
```

## 2.5 Why Every Tech Choice Was Made

**Next.js 14 App Router (not Pages Router)**
The App Router's server components mean the war room loads with zero client-side data fetching waterfalls. The project grid renders server-side, already populated. This is critical for the "60 second to first prompt" metric — no loading spinners on the primary view.

**Supabase over PlanetScale/Neon/other Postgres**
You are already deploying on Vercel + Supabase. Adding a third database provider would fragment your infrastructure. Supabase provides Postgres + Auth + Storage + Realtime in one bill and one dashboard. The pgvector extension eliminates any need for a separate vector database. The Realtime feature means the war room can push live health score updates without polling.

**BullMQ + Upstash over custom schedulers**
The auditor pipeline cannot run synchronously inside webhook handlers — GitHub expects a 200 response within 10 seconds. BullMQ provides a proper async job queue with retry logic, dead-letter queues, and priority levels. Upstash provides serverless Redis (per-request pricing, ~$0.20/million requests) which fits the ₹5k budget and works on Vercel's serverless architecture.

**Svix over raw GitHub webhook signature verification**
Raw HMAC-SHA256 verification is straightforward, but Svix adds: webhook retry management, delivery logs, replay capability, and a dashboard for debugging. At $0/month for low volumes, it's a zero-cost reliability upgrade.

**Zustand over Redux/Jotai/Context**
The war room needs local UI state for: active filter, selected project, focus mode. Zustand is 2kb, has no boilerplate, and works correctly with React Server Components (no Provider wrapper required). The complexity of Redux is unjustified for a single-user tool.

**TanStack Query over SWR**
TanStack Query's `invalidateQueries` API is essential for the pattern: "commit received → audit passes → invalidate project health → war room re-renders." SWR doesn't have equivalent cache invalidation granularity.

**Rule-Based Tier 0 as Default (Not LLM-Default)**
At ₹5,000/month across 15 active projects, assuming 5 commits/day/project = 75 LLM calls/day minimum. At $0.03/Groq Llama-3 70B call, that's $2.25/day = $67.50/month = ₹5,625/month. Already over budget. Tier 0 catches ~60-70% of completions with zero cost, bringing actual LLM calls to ~30/day = ₹2,250/month budget consumption, leaving room for Tier 4 resurrection calls.

---

# PART 3 — COMPLETE FILE TREE

## 3.1 Root Structure

```
build-continuity-engine/
├── apps/
│   └── web/                          # Primary Next.js application
├── packages/
│   ├── db/                           # Database schema, migrations, types
│   ├── types/                        # Shared TypeScript types (cross-package)
│   ├── llm-router/                   # LLM provider routing logic
│   └── config/                       # Shared config (eslint, tsconfig, etc.)
├── workers/                          # BullMQ background workers
├── supabase/                         # Supabase project files
├── scripts/                          # Development and deployment scripts
├── docs/                             # Architecture docs and decision logs
├── .env.local.example                # Environment variable template
├── .gitignore
├── package.json                      # pnpm workspace root
├── pnpm-workspace.yaml
├── turbo.json                        # Turborepo config (if using monorepo builds)
└── README.md
```

## 3.2 App Layer — Complete File Tree

```
apps/web/
├── app/                              # Next.js App Router
│   │
│   ├── (auth)/                       # Auth route group
│   │   ├── login/
│   │   │   └── page.tsx              # Magic link login page
│   │   ├── callback/
│   │   │   └── route.ts              # Supabase auth callback handler
│   │   └── layout.tsx                # Auth layout (no sidebar)
│   │
│   ├── (app)/                        # Main app route group (requires auth)
│   │   │
│   │   ├── layout.tsx                # App shell: sidebar + header
│   │   │
│   │   ├── war-room/
│   │   │   ├── page.tsx              # War Room main view (SERVER COMPONENT)
│   │   │   └── loading.tsx           # Skeleton while projects load
│   │   │
│   │   ├── projects/
│   │   │   ├── page.tsx              # All projects list view
│   │   │   ├── new/
│   │   │   │   └── page.tsx          # New project creation wizard
│   │   │   └── [projectId]/
│   │   │       ├── page.tsx          # Project overview (redirect to phases)
│   │   │       ├── layout.tsx        # Project layout (sub-nav)
│   │   │       ├── phases/
│   │   │       │   ├── page.tsx      # Phase DAG view
│   │   │       │   └── [phaseId]/
│   │   │       │       └── page.tsx  # Single phase detail
│   │   │       ├── prompts/
│   │   │       │   ├── page.tsx      # Prompt vault for this project
│   │   │       │   └── [chainId]/
│   │   │       │       └── page.tsx  # Single prompt chain detail
│   │   │       ├── commits/
│   │   │       │   └── page.tsx      # Commit history + audit results
│   │   │       ├── finances/
│   │   │       │   └── page.tsx      # Per-project financial projection
│   │   │       └── settings/
│   │   │           └── page.tsx      # Project settings (repo link, etc.)
│   │   │
│   │   ├── factory/
│   │   │   └── page.tsx              # Global factory overview (all 15)
│   │   │
│   │   ├── finances/
│   │   │   └── page.tsx              # Global financial tracker
│   │   │
│   │   ├── content/
│   │   │   ├── page.tsx              # Content draft review queue
│   │   │   └── [draftId]/
│   │   │       └── page.tsx          # Single draft review/edit
│   │   │
│   │   ├── settings/
│   │   │   ├── page.tsx              # Global settings
│   │   │   ├── github/
│   │   │   │   └── page.tsx          # GitHub App integration settings
│   │   │   ├── llm/
│   │   │   │   └── page.tsx          # LLM provider keys + budget settings
│   │   │   └── goals/
│   │   │       └── page.tsx          # Financial goal configuration
│   │   │
│   │   └── midnight/
│   │       └── page.tsx              # Midnight focus mode (Phase 8)
│   │
│   ├── api/                          # API Route Handlers
│   │   │
│   │   ├── webhooks/
│   │   │   └── github/
│   │   │       └── route.ts          # GitHub webhook receiver
│   │   │
│   │   ├── projects/
│   │   │   ├── route.ts              # GET (list) + POST (create)
│   │   │   └── [projectId]/
│   │   │       ├── route.ts          # GET + PATCH + DELETE
│   │   │       ├── health/
│   │   │       │   └── route.ts      # GET health score + recompute
│   │   │       └── resurrect/
│   │   │           └── route.ts      # POST — trigger resurrection
│   │   │
│   │   ├── phases/
│   │   │   ├── route.ts              # GET + POST
│   │   │   └── [phaseId]/
│   │   │       ├── route.ts          # GET + PATCH + DELETE
│   │   │       ├── advance/
│   │   │       │   └── route.ts      # POST — manual phase advancement
│   │   │       └── lock/
│   │   │           └── route.ts      # POST — lock/unlock phase
│   │   │
│   │   ├── prompt-chains/
│   │   │   ├── route.ts              # GET + POST
│   │   │   └── [chainId]/
│   │   │       ├── route.ts          # GET + PATCH + DELETE
│   │   │       └── generate/
│   │   │           └── route.ts      # POST — generate next chain from AI
│   │   │
│   │   ├── prompts/
│   │   │   └── [promptId]/
│   │   │       ├── route.ts          # GET + PATCH
│   │   │       └── log-output/
│   │   │           └── route.ts      # POST — log what this prompt produced
│   │   │
│   │   ├── auditor/
│   │   │   └── trigger/
│   │   │       └── route.ts          # POST — manually trigger audit
│   │   │
│   │   ├── content/
│   │   │   ├── route.ts              # GET drafts
│   │   │   └── [draftId]/
│   │   │       ├── route.ts          # GET + PATCH
│   │   │       └── approve/
│   │   │           └── route.ts      # POST — approve draft
│   │   │
│   │   ├── finances/
│   │   │   ├── route.ts              # GET global projection
│   │   │   └── recalculate/
│   │   │       └── route.ts          # POST — force recalculation
│   │   │
│   │   └── llm/
│   │       └── usage/
│   │           └── route.ts          # GET — LLM cost dashboard data
│   │
│   ├── globals.css
│   ├── layout.tsx                    # Root layout
│   └── not-found.tsx
│
├── components/
│   │
│   ├── war-room/
│   │   ├── WarRoomGrid.tsx           # Main grid of project cards
│   │   ├── ProjectCard.tsx           # Individual project card component
│   │   ├── ProjectCardSkeleton.tsx   # Loading skeleton for project card
│   │   ├── HealthBar.tsx             # Visual health score bar (0-100)
│   │   ├── StatusDot.tsx             # Colored status indicator dot
│   │   ├── PhaseProgress.tsx         # "Phase 3 of 7" progress indicator
│   │   ├── NextActionButton.tsx      # Primary CTA on each card
│   │   ├── BlockerBadge.tsx          # Red blocker indicator
│   │   ├── LastActivityTime.tsx      # "4h ago" / "3 days ago" display
│   │   ├── WarRoomFilters.tsx        # Filter bar (active/stalled/dead)
│   │   ├── WarRoomHeader.tsx         # Header with factory health summary
│   │   └── ResurrectModal.tsx        # Modal shown when resurrecting project
│   │
│   ├── phases/
│   │   ├── PhaseDAGView.tsx          # Visual DAG of project phases
│   │   ├── PhaseNode.tsx             # Individual phase node in DAG
│   │   ├── PhaseConnector.tsx        # Arrow/line between phase nodes
│   │   ├── PhaseDetailPanel.tsx      # Right panel showing phase details
│   │   ├── CompletionCriteriaList.tsx # List of criteria with checkmarks
│   │   ├── PhaseStatusBadge.tsx      # locked/active/complete badge
│   │   └── ManualAdvanceButton.tsx   # Override button for manual advance
│   │
│   ├── prompts/
│   │   ├── PromptVault.tsx           # Full prompt vault view
│   │   ├── PromptChainCard.tsx       # Chain summary card
│   │   ├── PromptChainDetail.tsx     # Expanded chain with all prompts
│   │   ├── PromptItem.tsx            # Individual prompt (copy + log output)
│   │   ├── PromptStatusBadge.tsx     # unused/used/output_logged badge
│   │   ├── GenerateChainButton.tsx   # Trigger AI chain generation
│   │   ├── GenerateChainModal.tsx    # Modal with context input for generation
│   │   ├── OutputLogModal.tsx        # Modal to paste output from AI
│   │   ├── CopyPromptButton.tsx      # One-click copy with tracking
│   │   └── ChainTimeline.tsx         # Timeline of all chains for a project
│   │
│   ├── finances/
│   │   ├── GlobalFinanceView.tsx     # Full global financial dashboard
│   │   ├── TrajectoryChart.tsx       # ₹ trajectory over 3 years
│   │   ├── GoalProgressBar.tsx       # Progress toward ₹25L
│   │   ├── ProjectMRRCard.tsx        # Per-project MRR estimate
│   │   ├── ShipRateIndicator.tsx     # Projects shipped / month
│   │   ├── OnTrackBadge.tsx          # On track / off track indicator
│   │   └── ProjectionEditor.tsx      # Edit per-project MRR estimates
│   │
│   ├── content/
│   │   ├── DraftQueue.tsx            # List of pending content drafts
│   │   ├── DraftCard.tsx             # Single draft summary card
│   │   ├── DraftEditor.tsx           # Edit/approve draft content
│   │   ├── ContentTypeIcon.tsx       # Twitter/YouTube/Instagram icon
│   │   └── ApproveRejectButtons.tsx  # Content review action buttons
│   │
│   ├── github/
│   │   ├── RepoLinker.tsx            # Connect GitHub repo to project
│   │   ├── CommitList.tsx            # List of ingested commits
│   │   ├── CommitItem.tsx            # Single commit with audit status
│   │   ├── AuditResultBadge.tsx      # pass/fail/partial badge
│   │   └── WebhookStatusIndicator.tsx # Connected/disconnected status
│   │
│   ├── shared/
│   │   ├── PageHeader.tsx            # Consistent page header component
│   │   ├── EmptyState.tsx            # Empty state with CTA
│   │   ├── ConfirmDialog.tsx         # Confirmation dialog
│   │   ├── LoadingSpinner.tsx        # Global loading indicator
│   │   ├── ErrorBoundary.tsx         # React error boundary
│   │   ├── CopyButton.tsx            # Copy to clipboard button
│   │   ├── TimeAgo.tsx               # Relative time display
│   │   ├── TechStackBadges.tsx       # Visual tech stack badges
│   │   └── MarkdownRenderer.tsx      # Render markdown content
│   │
│   └── ui/                           # shadcn/ui components (auto-generated)
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── badge.tsx
│       ├── input.tsx
│       ├── textarea.tsx
│       ├── select.tsx
│       ├── progress.tsx
│       ├── tooltip.tsx
│       ├── toast.tsx
│       ├── separator.tsx
│       ├── tabs.tsx
│       └── ... (other shadcn components)
│
├── lib/
│   │
│   ├── supabase/
│   │   ├── client.ts                 # Browser Supabase client (singleton)
│   │   ├── server.ts                 # Server Supabase client (per-request)
│   │   ├── middleware.ts             # Auth middleware helper
│   │   └── queries/                  # Typed query functions
│   │       ├── projects.ts           # All project DB queries
│   │       ├── phases.ts             # All phase DB queries
│   │       ├── prompt-chains.ts      # All prompt chain queries
│   │       ├── commits.ts            # All commit queries
│   │       ├── health-scores.ts      # Health score queries
│   │       ├── financial.ts          # Financial projection queries
│   │       └── content.ts            # Content draft queries
│   │
│   ├── github/
│   │   ├── app.ts                    # GitHub App client initialization
│   │   ├── webhook-handler.ts        # Main webhook event dispatcher
│   │   ├── commit-parser.ts          # Parse commit payloads into structured data
│   │   ├── diff-analyzer.ts          # Analyze file diffs from push events
│   │   ├── repo-resolver.ts          # Match repo URL to project in DB
│   │   └── types.ts                  # GitHub webhook payload types
│   │
│   ├── llm/
│   │   ├── router.ts                 # MAIN: LLM routing decision logic
│   │   ├── budget-guard.ts           # Real-time budget enforcement
│   │   ├── cost-tracker.ts           # Track and log all LLM costs
│   │   ├── providers/
│   │   │   ├── groq.ts               # Groq provider (Llama-3 8B + 70B)
│   │   │   ├── anthropic.ts          # Anthropic provider (Claude Sonnet)
│   │   │   ├── openai.ts             # OpenAI provider (GPT-4o)
│   │   │   ├── gemini.ts             # Google Gemini provider
│   │   │   └── ollama.ts             # Local Ollama provider
│   │   └── prompts/
│   │       ├── auditor.ts            # System prompts for code auditing
│   │       ├── prompt-generator.ts   # System prompts for chain generation
│   │       ├── resurrection.ts       # System prompts for resurrection briefings
│   │       └── content.ts            # System prompts for content generation
│   │
│   ├── auditor/
│   │   ├── pipeline.ts               # Main audit pipeline orchestrator
│   │   ├── structural-checker.ts     # Pass 1: rule-based checks
│   │   ├── semantic-checker.ts       # Pass 2: LLM-based checks
│   │   ├── result-processor.ts       # Process audit results into DB updates
│   │   └── criteria-matcher.ts       # Match completion criteria to evidence
│   │
│   ├── health/
│   │   ├── calculator.ts             # Health score computation
│   │   ├── signals.ts                # Individual health signals
│   │   └── normalizer.ts             # Normalize signals to 0-100 scale
│   │
│   ├── dag/
│   │   ├── engine.ts                 # DAG traversal and validation
│   │   ├── resolver.ts               # Resolve which phases are unlockable
│   │   └── validator.ts              # Validate DAG has no cycles
│   │
│   ├── financial/
│   │   ├── projector.ts              # Financial projection calculations
│   │   ├── ship-rate.ts              # Ship rate computation
│   │   ├── trajectory.ts             # 3-year trajectory modeling
│   │   └── goal-tracker.ts           # ₹25L goal progress computation
│   │
│   ├── resurrection/
│   │   ├── context-assembler.ts      # Gather all context for dead project
│   │   ├── briefing-generator.ts     # Generate briefing via LLM
│   │   └── continuation-resolver.ts  # Find where prompt chain left off
│   │
│   ├── content/
│   │   ├── trigger-detector.ts       # Detect events that should generate content
│   │   ├── generator.ts              # Generate content drafts via LLM
│   │   └── formatters/
│   │       ├── twitter-thread.ts     # Format for Twitter threads
│   │       ├── youtube-script.ts     # Format for YouTube scripts
│   │       └── instagram-caption.ts  # Format for Instagram captions
│   │
│   ├── queue/
│   │   ├── client.ts                 # BullMQ queue client factory
│   │   ├── queues.ts                 # Queue definitions and config
│   │   └── job-types.ts              # TypeScript types for all job payloads
│   │
│   ├── auth/
│   │   ├── session.ts                # Server-side session helpers
│   │   └── middleware.ts             # Route protection middleware
│   │
│   └── utils/
│       ├── date.ts                   # Date formatting utilities
│       ├── currency.ts               # INR formatting utilities
│       ├── markdown.ts               # Markdown processing utilities
│       └── slug.ts                   # URL slug generation
│
├── hooks/                            # React custom hooks
│   ├── useProjects.ts                # Projects data + mutations
│   ├── usePhases.ts                  # Phases data + mutations
│   ├── usePromptChains.ts            # Prompt chain data + mutations
│   ├── useHealthScore.ts             # Health score with realtime updates
│   ├── useWarRoom.ts                 # War room state management
│   ├── useFinancialData.ts           # Financial projections data
│   ├── useContentQueue.ts            # Content draft queue data
│   └── useRealtimeUpdates.ts         # Supabase realtime subscription hook
│
├── stores/                           # Zustand state stores
│   ├── war-room.store.ts             # War room UI state
│   ├── midnight-mode.store.ts        # Focus mode state
│   └── notification.store.ts         # Toast notification queue
│
├── types/                            # App-level TypeScript types
│   ├── database.ts                   # Supabase generated types (auto-gen)
│   ├── api.ts                        # API request/response types
│   └── app.ts                        # Application domain types
│
├── middleware.ts                     # Next.js middleware (auth protection)
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## 3.3 Database Layer

```
packages/db/
├── src/
│   ├── schema/
│   │   ├── 000_extensions.sql        # Enable pgvector, uuid-ossp
│   │   ├── 001_users.sql
│   │   ├── 002_projects.sql
│   │   ├── 003_phases.sql
│   │   ├── 004_prompt_chains.sql
│   │   ├── 005_prompts.sql
│   │   ├── 006_commits.sql
│   │   ├── 007_audit_results.sql
│   │   ├── 008_health_scores.sql
│   │   ├── 009_financial_projections.sql
│   │   ├── 010_content_drafts.sql
│   │   ├── 011_llm_usage.sql
│   │   ├── 012_resurrection_sessions.sql
│   │   └── 013_rls_policies.sql
│   ├── types.ts                      # TypeScript types matching schema
│   └── index.ts                      # Exports
├── package.json
└── tsconfig.json
```

## 3.4 Worker Layer

```
workers/
├── src/
│   ├── auditor-worker.ts             # Processes audit:queue jobs
│   ├── health-worker.ts              # Processes health:queue jobs
│   ├── content-worker.ts             # Processes content:queue jobs
│   ├── resurrection-worker.ts        # Processes resurrect:queue jobs
│   └── financial-worker.ts           # Processes finance:queue jobs
├── index.ts                          # Worker bootstrap (starts all workers)
├── package.json
└── tsconfig.json
```

## 3.5 Supabase Layer

```
supabase/
├── migrations/
│   ├── 20240101000000_init.sql
│   ├── 20240101000001_projects.sql
│   ├── 20240101000002_phases.sql
│   ├── 20240101000003_prompt_chains.sql
│   ├── 20240101000004_prompts.sql
│   ├── 20240101000005_commits.sql
│   ├── 20240101000006_audit_results.sql
│   ├── 20240101000007_health_scores.sql
│   ├── 20240101000008_financial_projections.sql
│   ├── 20240101000009_content_drafts.sql
│   ├── 20240101000010_llm_usage.sql
│   ├── 20240101000011_resurrection_sessions.sql
│   └── 20240101000012_rls_policies.sql
├── functions/                        # Supabase Edge Functions
│   ├── compute-health-score/
│   │   └── index.ts
│   ├── update-financial-projections/
│   │   └── index.ts
│   └── daily-staleness-check/
│       └── index.ts
├── seed.sql                          # Seed data for development
└── config.toml
```

---

# PART 4 — PHASE 0: DATA MODEL

## 4.1 Design Principles

**Principle 1: Explicit over implicit.** Every status, every state, every transition is stored as an explicit enum value. No "derive project status from phase data" logic hidden in query complexity.

**Principle 2: Denormalized where it matters.** Health scores and financial projections are stored pre-computed. Recomputing them on every read is expensive. They are recomputed asynchronously when source data changes.

**Principle 3: Soft deletes everywhere.** Nothing is hard deleted. Projects go to `deleted_at IS NOT NULL`. This is a solo system and accidental deletion is a real risk at midnight.

**Principle 4: JSON for structured flexibility.** Fields like `tech_stack`, `completion_criteria`, `prompt_content` use JSONB. This avoids excessive normalization for data that varies per project type without losing queryability.

**Principle 5: Every table has `created_at` and `updated_at`.** Non-negotiable. The system's time-based features (staleness detection, resurrection, financial forecasting) depend on accurate timestamps.

## 4.2 Full SQL Schema

```sql
-- ============================================================
-- 000: EXTENSIONS
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text search

-- ============================================================
-- 001: USERS (minimal — single-user system)
-- ============================================================

-- Note: Supabase Auth handles the actual auth.users table.
-- This table stores application-level user preferences.

CREATE TABLE user_preferences (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Financial goal
  financial_goal_inr       BIGINT NOT NULL DEFAULT 2500000, -- ₹25 Lakhs
  financial_goal_years     INTEGER NOT NULL DEFAULT 3,
  financial_goal_start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  
  -- LLM preferences
  preferred_llm_tier       INTEGER NOT NULL DEFAULT 2, -- Default to Groq
  monthly_llm_budget_inr   INTEGER NOT NULL DEFAULT 5000,
  
  -- UI preferences
  default_view             TEXT NOT NULL DEFAULT 'war-room'
                           CHECK (default_view IN ('war-room', 'factory', 'midnight')),
  midnight_mode_enabled    BOOLEAN NOT NULL DEFAULT FALSE,
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- ============================================================
-- 002: PROJECTS
-- ============================================================

CREATE TYPE project_status AS ENUM (
  'active',       -- Being worked on, commits in last 7 days
  'stalled',      -- No commits in 7-30 days, not complete
  'dead',         -- No commits in 30+ days
  'shipped',      -- MVP launched (working demo or beyond)
  'archived',     -- Intentionally paused/deprioritized
  'deleted'       -- Soft-deleted
);

CREATE TYPE project_type AS ENUM (
  'saas_web',
  'mobile',
  'ai_agent',
  'api_backend',
  'chrome_extension',
  'content_tool',
  'other'
);

CREATE TABLE projects (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Identity
  name            TEXT NOT NULL,
  slug            TEXT NOT NULL,                -- URL-safe identifier
  description     TEXT,                          -- 1-3 sentence description
  project_type    project_type NOT NULL DEFAULT 'saas_web',
  
  -- Tech stack (array of strings: ["Next.js", "Supabase", "Groq"])
  tech_stack      TEXT[] NOT NULL DEFAULT '{}',
  
  -- Status
  status          project_status NOT NULL DEFAULT 'active',
  
  -- GitHub integration
  github_repo_url    TEXT,                       -- Full repo URL
  github_repo_id     BIGINT,                     -- GitHub repo numeric ID
  github_default_branch TEXT DEFAULT 'main',
  github_webhook_id  BIGINT,                     -- GitHub webhook ID for this repo
  
  -- Current state (denormalized for fast war room queries)
  current_phase_number    INTEGER,               -- e.g., 3
  total_phases            INTEGER,               -- e.g., 7
  health_score            INTEGER DEFAULT 50 CHECK (health_score >= 0 AND health_score <= 100),
  last_commit_at          TIMESTAMPTZ,
  last_activity_at        TIMESTAMPTZ DEFAULT NOW(),
  
  -- Blocker (denormalized)
  has_blocker             BOOLEAN NOT NULL DEFAULT FALSE,
  blocker_description     TEXT,
  
  -- MVP definition
  mvp_description         TEXT,
  mvp_shipped_at          TIMESTAMPTZ,           -- When MVP was shipped
  
  -- Financial estimates
  estimated_mrr_inr       INTEGER DEFAULT 0,     -- Monthly recurring revenue estimate
  
  -- Timestamps
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ,                       -- Soft delete
  
  UNIQUE(user_id, slug)
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_health_score ON projects(health_score);
CREATE INDEX idx_projects_last_activity ON projects(last_activity_at DESC);

-- ============================================================
-- 003: PHASES
-- ============================================================

CREATE TYPE phase_status AS ENUM (
  'locked',       -- Dependencies not yet met
  'unlocked',     -- Dependencies met, not yet started
  'active',       -- Currently being worked on
  'complete',     -- Verified complete
  'skipped'       -- Intentionally skipped
);

CREATE TABLE phases (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  
  -- Identity
  phase_number    INTEGER NOT NULL,              -- 1-based ordering
  title           TEXT NOT NULL,                 -- e.g., "Authentication & User Onboarding"
  description     TEXT,                          -- What this phase accomplishes
  
  -- Status
  status          phase_status NOT NULL DEFAULT 'locked',
  
  -- DAG dependencies (array of phase IDs that must be complete first)
  depends_on      UUID[] NOT NULL DEFAULT '{}',
  
  -- Completion definition
  completion_criteria JSONB NOT NULL DEFAULT '{
    "required_files": [],
    "required_keywords": [],
    "description": "",
    "verification_type": "rule_based"
  }',
  -- verification_type: "rule_based" | "semantic" | "manual"
  
  -- Timing
  estimated_days  INTEGER,                       -- How long this phase should take
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  
  -- Associated prompt chain
  current_prompt_chain_id UUID,                  -- FK set after chains table created
  
  -- Timestamps
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(project_id, phase_number)
);

CREATE INDEX idx_phases_project_id ON phases(project_id);
CREATE INDEX idx_phases_status ON phases(status);

-- ============================================================
-- 004: PROMPT CHAINS
-- ============================================================

CREATE TYPE chain_generation_source AS ENUM (
  'claude',
  'gemini',
  'openai',
  'manual',
  'continuation'  -- Generated as continuation of previous chain
);

CREATE TYPE chain_status AS ENUM (
  'draft',        -- Just generated, not yet used
  'active',       -- Currently being executed
  'completed',    -- All prompts have been used and outputs logged
  'archived'      -- Superseded by newer chain
);

CREATE TABLE prompt_chains (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase_id        UUID REFERENCES phases(id) ON DELETE SET NULL,
  
  -- Identity
  title           TEXT NOT NULL,                 -- e.g., "Phase 2: Auth Implementation Chain"
  description     TEXT,                          -- What this chain is designed to build
  
  -- Generation metadata
  generated_by    chain_generation_source NOT NULL DEFAULT 'claude',
  generation_context JSONB,                      -- What context was used to generate this chain
  
  -- Status
  status          chain_status NOT NULL DEFAULT 'draft',
  
  -- Chain metadata
  prompt_count    INTEGER NOT NULL DEFAULT 0,    -- Denormalized count
  completed_count INTEGER NOT NULL DEFAULT 0,    -- Prompts with logged output
  
  -- Continuation link
  parent_chain_id UUID REFERENCES prompt_chains(id), -- If this continues a previous chain
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_prompt_chains_project_id ON prompt_chains(project_id);
CREATE INDEX idx_prompt_chains_phase_id ON prompt_chains(phase_id);

-- ============================================================
-- 005: PROMPTS (individual prompts within a chain)
-- ============================================================

CREATE TYPE prompt_status AS ENUM (
  'unused',       -- Not yet used
  'copied',       -- Copied to clipboard (likely in use)
  'used',         -- Marked as used
  'output_logged' -- Output has been pasted back
);

CREATE TYPE prompt_type AS ENUM (
  'setup',        -- Environment/project setup
  'schema',       -- Database schema design
  'api',          -- API endpoint implementation
  'ui',           -- UI component implementation
  'auth',         -- Authentication
  'integration',  -- External service integration
  'test',         -- Test writing
  'refactor',     -- Code refactoring
  'debug',        -- Debugging specific issue
  'review',       -- Code review request
  'documentation',-- Documentation writing
  'deployment',   -- Deployment configuration
  'general'       -- Catch-all
);

CREATE TABLE prompts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chain_id        UUID NOT NULL REFERENCES prompt_chains(id) ON DELETE CASCADE,
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE, -- Denormalized
  
  -- Ordering
  order_index     INTEGER NOT NULL,              -- 0-based ordering within chain
  
  -- Identity
  title           TEXT NOT NULL,                 -- Short title: "Set up Supabase auth"
  prompt_type     prompt_type NOT NULL DEFAULT 'general',
  
  -- Content
  content         TEXT NOT NULL,                 -- The actual prompt text
  context_notes   TEXT,                          -- Additional context for this prompt
  
  -- Expected output
  expected_output TEXT,                          -- What this prompt should produce
  
  -- Status & tracking
  status          prompt_status NOT NULL DEFAULT 'unused',
  copied_at       TIMESTAMPTZ,
  used_at         TIMESTAMPTZ,
  
  -- Output logging
  output_summary  TEXT,                          -- Brief summary of what was produced
  output_full     TEXT,                          -- Full output paste (can be large)
  output_logged_at TIMESTAMPTZ,
  
  -- AI model used (if known)
  used_with_model TEXT,                          -- e.g., "claude-sonnet-4-5" or "gemini-2.0"
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(chain_id, order_index)
);

CREATE INDEX idx_prompts_chain_id ON prompts(chain_id);
CREATE INDEX idx_prompts_project_id ON prompts(project_id);
CREATE INDEX idx_prompts_status ON prompts(status);

-- ============================================================
-- 006: COMMITS (ingested from GitHub)
-- ============================================================

CREATE TABLE commits (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  
  -- GitHub data
  sha             TEXT NOT NULL,
  short_sha       TEXT GENERATED ALWAYS AS (LEFT(sha, 7)) STORED,
  message         TEXT NOT NULL,
  author_name     TEXT,
  author_email    TEXT,
  committed_at    TIMESTAMPTZ NOT NULL,
  
  -- Parsed data
  files_changed   TEXT[] NOT NULL DEFAULT '{}',
  files_added     TEXT[] NOT NULL DEFAULT '{}',
  files_deleted   TEXT[] NOT NULL DEFAULT '{}',
  additions       INTEGER NOT NULL DEFAULT 0,
  deletions       INTEGER NOT NULL DEFAULT 0,
  
  -- Raw payload (for re-processing)
  raw_payload     JSONB,
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(project_id, sha)
);

CREATE INDEX idx_commits_project_id ON commits(project_id);
CREATE INDEX idx_commits_committed_at ON commits(committed_at DESC);

-- ============================================================
-- 007: AUDIT RESULTS
-- ============================================================

CREATE TYPE audit_result_status AS ENUM (
  'pass',
  'fail',
  'partial',
  'needs_human_review',
  'skipped'
);

CREATE TYPE audit_pass_type AS ENUM (
  'structural',   -- Pass 1: rule-based
  'semantic'      -- Pass 2: LLM-based
);

CREATE TABLE audit_results (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase_id        UUID NOT NULL REFERENCES phases(id) ON DELETE CASCADE,
  commit_id       UUID REFERENCES commits(id) ON DELETE SET NULL,
  
  -- Result
  pass_type       audit_pass_type NOT NULL,
  status          audit_result_status NOT NULL,
  
  -- Details
  criteria_results JSONB NOT NULL DEFAULT '[]',
  -- Array of: { criterion: string, met: boolean, evidence: string }
  
  -- LLM usage (if semantic pass)
  llm_model_used  TEXT,
  llm_tokens_used INTEGER,
  llm_cost_usd    DECIMAL(10, 6),
  llm_response    TEXT,
  
  -- Processing time
  duration_ms     INTEGER,
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_results_project_id ON audit_results(project_id);
CREATE INDEX idx_audit_results_phase_id ON audit_results(phase_id);

-- ============================================================
-- 008: HEALTH SCORES (time-series)
-- ============================================================

CREATE TABLE health_scores (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  
  -- Composite score
  score           INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  
  -- Component scores (all 0-100)
  commit_velocity_score    INTEGER NOT NULL DEFAULT 50,
  -- Based on: commits in last 7 days vs previous 7 days
  
  phase_progress_score     INTEGER NOT NULL DEFAULT 50,
  -- Based on: phases_complete / total_phases * 100
  
  recency_score            INTEGER NOT NULL DEFAULT 100,
  -- Based on: days since last activity (100 = today, 0 = 30+ days)
  
  blocker_score            INTEGER NOT NULL DEFAULT 100,
  -- 100 if no blockers, 50 if has blocker, 0 if blocker > 7 days old
  
  prompt_chain_score       INTEGER NOT NULL DEFAULT 50,
  -- 100 if has active unused prompt chain, 0 if no chains at all
  
  -- Raw signals (for debugging)
  commits_last_7_days      INTEGER NOT NULL DEFAULT 0,
  commits_prev_7_days      INTEGER NOT NULL DEFAULT 0,
  days_since_last_activity INTEGER NOT NULL DEFAULT 0,
  phases_complete          INTEGER NOT NULL DEFAULT 0,
  phases_total             INTEGER NOT NULL DEFAULT 0,
  blocker_age_days         INTEGER,
  
  computed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_health_scores_project_id ON health_scores(project_id);
CREATE INDEX idx_health_scores_computed_at ON health_scores(computed_at DESC);

-- ============================================================
-- 009: FINANCIAL PROJECTIONS
-- ============================================================

CREATE TABLE financial_projections (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID REFERENCES projects(id) ON DELETE CASCADE,
  -- NULL project_id = global factory projection
  
  -- Estimates
  estimated_mrr_inr        INTEGER NOT NULL DEFAULT 0,
  estimated_launch_date    DATE,
  launch_confidence        INTEGER DEFAULT 50 CHECK (launch_confidence >= 0 AND launch_confidence <= 100),
  -- 0-100 confidence in launch date estimate
  
  -- Projections (computed)
  projected_year1_revenue  BIGINT DEFAULT 0,
  projected_year2_revenue  BIGINT DEFAULT 0,
  projected_year3_revenue  BIGINT DEFAULT 0,
  cumulative_3year_revenue BIGINT DEFAULT 0,
  
  -- Goal tracking
  goal_contribution_pct    DECIMAL(5,2) DEFAULT 0,
  -- What percentage of ₹25L this project contributes
  
  on_track                 BOOLEAN DEFAULT TRUE,
  
  -- Notes
  notes                    TEXT,
  
  computed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_financial_projections_project_id ON financial_projections(project_id);

-- ============================================================
-- 010: CONTENT DRAFTS
-- ============================================================

CREATE TYPE content_type AS ENUM (
  'twitter_thread',
  'youtube_script',
  'instagram_caption',
  'linkedin_post'
);

CREATE TYPE content_trigger AS ENUM (
  'phase_complete',
  'project_shipped',
  'milestone_hit',
  'manual'
);

CREATE TYPE content_draft_status AS ENUM (
  'pending_review',
  'approved',
  'rejected',
  'published'
);

CREATE TABLE content_drafts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  
  -- What triggered this
  trigger_type    content_trigger NOT NULL DEFAULT 'manual',
  trigger_context TEXT,                          -- e.g., "Phase 3 completed: Auth system"
  
  -- Content
  content_type    content_type NOT NULL,
  title           TEXT,
  content         TEXT NOT NULL,
  
  -- Generation metadata
  generated_by    TEXT NOT NULL,                 -- LLM model used
  llm_tokens_used INTEGER,
  llm_cost_usd    DECIMAL(10, 6),
  
  -- Review
  status          content_draft_status NOT NULL DEFAULT 'pending_review',
  reviewer_notes  TEXT,
  reviewed_at     TIMESTAMPTZ,
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_content_drafts_project_id ON content_drafts(project_id);
CREATE INDEX idx_content_drafts_status ON content_drafts(status);

-- ============================================================
-- 011: LLM USAGE TRACKING
-- ============================================================

CREATE TYPE llm_usage_purpose AS ENUM (
  'code_audit_semantic',
  'prompt_generation',
  'resurrection_briefing',
  'content_generation',
  'phase_summarization',
  'other'
);

CREATE TABLE llm_usage (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID REFERENCES projects(id) ON DELETE SET NULL,
  
  -- Provider details
  provider        TEXT NOT NULL,                 -- "groq", "anthropic", "openai", "gemini"
  model           TEXT NOT NULL,                 -- "llama-3-8b-8192", "claude-sonnet-4-5"
  
  -- Usage
  purpose         llm_usage_purpose NOT NULL,
  input_tokens    INTEGER NOT NULL DEFAULT 0,
  output_tokens   INTEGER NOT NULL DEFAULT 0,
  total_tokens    INTEGER GENERATED ALWAYS AS (input_tokens + output_tokens) STORED,
  
  -- Cost
  cost_usd        DECIMAL(10, 6) NOT NULL DEFAULT 0,
  cost_inr        DECIMAL(10, 2) GENERATED ALWAYS AS (cost_usd * 83.5) STORED,
  -- Note: 83.5 is approximate USD→INR rate; update via config if needed
  
  -- Performance
  latency_ms      INTEGER,
  
  -- Billing period
  billing_month   TEXT GENERATED ALWAYS AS (TO_CHAR(created_at, 'YYYY-MM')) STORED,
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_llm_usage_project_id ON llm_usage(project_id);
CREATE INDEX idx_llm_usage_billing_month ON llm_usage(billing_month);
CREATE INDEX idx_llm_usage_provider ON llm_usage(provider);

-- Monthly budget view
CREATE VIEW monthly_llm_spend AS
SELECT
  billing_month,
  SUM(cost_inr) AS total_inr,
  SUM(cost_usd) AS total_usd,
  SUM(total_tokens) AS total_tokens,
  COUNT(*) AS call_count,
  provider,
  purpose
FROM llm_usage
GROUP BY billing_month, provider, purpose
ORDER BY billing_month DESC, total_inr DESC;

-- ============================================================
-- 012: RESURRECTION SESSIONS
-- ============================================================

CREATE TYPE resurrection_status AS ENUM (
  'generating',
  'ready',
  'dismissed'
);

CREATE TABLE resurrection_sessions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  
  -- Status
  status          resurrection_status NOT NULL DEFAULT 'generating',
  
  -- Generated briefing content
  where_you_left_off    TEXT,                   -- What state the project was in
  what_was_blocking     TEXT,                   -- Last identified blocker
  what_was_built        TEXT,                   -- Summary of completed work
  next_action           TEXT,                   -- Single most important next action
  context_summary       TEXT,                   -- Full context in markdown
  
  -- Generated continuation prompt chain ID (if applicable)
  continuation_chain_id UUID REFERENCES prompt_chains(id),
  
  -- LLM usage
  llm_model_used        TEXT,
  llm_tokens_used       INTEGER,
  llm_cost_usd          DECIMAL(10, 6),
  
  -- Context assembled (stored for debugging)
  context_input         JSONB,
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_resurrection_sessions_project_id ON resurrection_sessions(project_id);

-- ============================================================
-- 013: RLS POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_chains ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE commits ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_projections ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE llm_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE resurrection_sessions ENABLE ROW LEVEL SECURITY;

-- user_preferences: user can only see/edit their own
CREATE POLICY "user_preferences_own" ON user_preferences
  FOR ALL USING (auth.uid() = user_id);

-- projects: user can only see/edit their own (non-deleted)
CREATE POLICY "projects_own" ON projects
  FOR ALL USING (auth.uid() = user_id AND deleted_at IS NULL);

-- phases: accessible if user owns the parent project
CREATE POLICY "phases_own_project" ON phases
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = phases.project_id
      AND p.user_id = auth.uid()
      AND p.deleted_at IS NULL
    )
  );

-- prompt_chains: accessible if user owns the parent project
CREATE POLICY "prompt_chains_own_project" ON prompt_chains
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = prompt_chains.project_id
      AND p.user_id = auth.uid()
    )
  );

-- prompts: accessible if user owns the parent project
CREATE POLICY "prompts_own_project" ON prompts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = prompts.project_id
      AND p.user_id = auth.uid()
    )
  );

-- commits, audit_results, health_scores, content_drafts,
-- llm_usage, resurrection_sessions: same pattern
CREATE POLICY "commits_own_project" ON commits
  FOR ALL USING (
    EXISTS (SELECT 1 FROM projects p WHERE p.id = commits.project_id AND p.user_id = auth.uid())
  );

CREATE POLICY "audit_results_own_project" ON audit_results
  FOR ALL USING (
    EXISTS (SELECT 1 FROM projects p WHERE p.id = audit_results.project_id AND p.user_id = auth.uid())
  );

CREATE POLICY "health_scores_own_project" ON health_scores
  FOR ALL USING (
    EXISTS (SELECT 1 FROM projects p WHERE p.id = health_scores.project_id AND p.user_id = auth.uid())
  );

CREATE POLICY "financial_projections_own" ON financial_projections
  FOR ALL USING (
    project_id IS NULL OR
    EXISTS (SELECT 1 FROM projects p WHERE p.id = financial_projections.project_id AND p.user_id = auth.uid())
  );

CREATE POLICY "content_drafts_own_project" ON content_drafts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM projects p WHERE p.id = content_drafts.project_id AND p.user_id = auth.uid())
  );

CREATE POLICY "llm_usage_own_project" ON llm_usage
  FOR ALL USING (
    project_id IS NULL OR
    EXISTS (SELECT 1 FROM projects p WHERE p.id = llm_usage.project_id AND p.user_id = auth.uid())
  );

CREATE POLICY "resurrection_sessions_own_project" ON resurrection_sessions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM projects p WHERE p.id = resurrection_sessions.project_id AND p.user_id = auth.uid())
  );
```

## 4.3 TypeScript Types (Complete)

```typescript
// packages/db/src/types.ts
// These types mirror the SQL schema exactly.

export type ProjectStatus = 'active' | 'stalled' | 'dead' | 'shipped' | 'archived' | 'deleted'
export type ProjectType = 'saas_web' | 'mobile' | 'ai_agent' | 'api_backend' | 'chrome_extension' | 'content_tool' | 'other'
export type PhaseStatus = 'locked' | 'unlocked' | 'active' | 'complete' | 'skipped'
export type ChainGenerationSource = 'claude' | 'gemini' | 'openai' | 'manual' | 'continuation'
export type ChainStatus = 'draft' | 'active' | 'completed' | 'archived'
export type PromptStatus = 'unused' | 'copied' | 'used' | 'output_logged'
export type PromptType = 'setup' | 'schema' | 'api' | 'ui' | 'auth' | 'integration' | 'test' | 'refactor' | 'debug' | 'review' | 'documentation' | 'deployment' | 'general'
export type AuditResultStatus = 'pass' | 'fail' | 'partial' | 'needs_human_review' | 'skipped'
export type AuditPassType = 'structural' | 'semantic'
export type ContentType = 'twitter_thread' | 'youtube_script' | 'instagram_caption' | 'linkedin_post'
export type ContentTrigger = 'phase_complete' | 'project_shipped' | 'milestone_hit' | 'manual'
export type ContentDraftStatus = 'pending_review' | 'approved' | 'rejected' | 'published'
export type LLMUsagePurpose = 'code_audit_semantic' | 'prompt_generation' | 'resurrection_briefing' | 'content_generation' | 'phase_summarization' | 'other'
export type ResurrectionStatus = 'generating' | 'ready' | 'dismissed'

export interface UserPreferences {
  id: string
  user_id: string
  financial_goal_inr: number
  financial_goal_years: number
  financial_goal_start_date: string
  preferred_llm_tier: number
  monthly_llm_budget_inr: number
  default_view: 'war-room' | 'factory' | 'midnight'
  midnight_mode_enabled: boolean
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  user_id: string
  name: string
  slug: string
  description: string | null
  project_type: ProjectType
  tech_stack: string[]
  status: ProjectStatus
  github_repo_url: string | null
  github_repo_id: number | null
  github_default_branch: string
  github_webhook_id: number | null
  current_phase_number: number | null
  total_phases: number | null
  health_score: number
  last_commit_at: string | null
  last_activity_at: string
  has_blocker: boolean
  blocker_description: string | null
  mvp_description: string | null
  mvp_shipped_at: string | null
  estimated_mrr_inr: number
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface Phase {
  id: string
  project_id: string
  phase_number: number
  title: string
  description: string | null
  status: PhaseStatus
  depends_on: string[]  // Array of phase UUIDs
  completion_criteria: CompletionCriteria
  estimated_days: number | null
  started_at: string | null
  completed_at: string | null
  current_prompt_chain_id: string | null
  created_at: string
  updated_at: string
}

export interface CompletionCriteria {
  required_files: string[]               // File paths that must exist
  required_keywords: string[]            // Keywords that must appear in code
  description: string                    // Human-readable completion description
  verification_type: 'rule_based' | 'semantic' | 'manual'
  semantic_prompt?: string               // Custom prompt for semantic verification
}

export interface PromptChain {
  id: string
  project_id: string
  phase_id: string | null
  title: string
  description: string | null
  generated_by: ChainGenerationSource
  generation_context: GenerationContext | null
  status: ChainStatus
  prompt_count: number
  completed_count: number
  parent_chain_id: string | null
  created_at: string
  updated_at: string
}

export interface GenerationContext {
  project_description: string
  tech_stack: string[]
  phase_number: number
  phase_title: string
  phase_description: string
  previous_chain_summary?: string        // What the last chain produced
  specific_instructions?: string         // Additional instructions from user
  architecture_notes?: string            // Key architectural decisions
}

export interface Prompt {
  id: string
  chain_id: string
  project_id: string
  order_index: number
  title: string
  prompt_type: PromptType
  content: string
  context_notes: string | null
  expected_output: string | null
  status: PromptStatus
  copied_at: string | null
  used_at: string | null
  output_summary: string | null
  output_full: string | null
  output_logged_at: string | null
  used_with_model: string | null
  created_at: string
  updated_at: string
}

export interface Commit {
  id: string
  project_id: string
  sha: string
  short_sha: string
  message: string
  author_name: string | null
  author_email: string | null
  committed_at: string
  files_changed: string[]
  files_added: string[]
  files_deleted: string[]
  additions: number
  deletions: number
  raw_payload: Record<string, unknown> | null
  created_at: string
}

export interface AuditResult {
  id: string
  project_id: string
  phase_id: string
  commit_id: string | null
  pass_type: AuditPassType
  status: AuditResultStatus
  criteria_results: CriteriaResult[]
  llm_model_used: string | null
  llm_tokens_used: number | null
  llm_cost_usd: number | null
  llm_response: string | null
  duration_ms: number | null
  created_at: string
}

export interface CriteriaResult {
  criterion: string
  met: boolean
  evidence: string
  confidence?: number  // 0-100, only for semantic checks
}

export interface HealthScore {
  id: string
  project_id: string
  score: number
  commit_velocity_score: number
  phase_progress_score: number
  recency_score: number
  blocker_score: number
  prompt_chain_score: number
  commits_last_7_days: number
  commits_prev_7_days: number
  days_since_last_activity: number
  phases_complete: number
  phases_total: number
  blocker_age_days: number | null
  computed_at: string
}

export interface FinancialProjection {
  id: string
  project_id: string | null  // null = global
  estimated_mrr_inr: number
  estimated_launch_date: string | null
  launch_confidence: number
  projected_year1_revenue: number
  projected_year2_revenue: number
  projected_year3_revenue: number
  cumulative_3year_revenue: number
  goal_contribution_pct: number
  on_track: boolean
  notes: string | null
  computed_at: string
  updated_at: string
}

export interface ContentDraft {
  id: string
  project_id: string
  trigger_type: ContentTrigger
  trigger_context: string | null
  content_type: ContentType
  title: string | null
  content: string
  generated_by: string
  llm_tokens_used: number | null
  llm_cost_usd: number | null
  status: ContentDraftStatus
  reviewer_notes: string | null
  reviewed_at: string | null
  created_at: string
  updated_at: string
}

export interface LLMUsage {
  id: string
  project_id: string | null
  provider: string
  model: string
  purpose: LLMUsagePurpose
  input_tokens: number
  output_tokens: number
  total_tokens: number
  cost_usd: number
  cost_inr: number
  latency_ms: number | null
  billing_month: string
  created_at: string
}

export interface ResurrectionSession {
  id: string
  project_id: string
  status: ResurrectionStatus
  where_you_left_off: string | null
  what_was_blocking: string | null
  what_was_built: string | null
  next_action: string | null
  context_summary: string | null
  continuation_chain_id: string | null
  llm_model_used: string | null
  llm_tokens_used: number | null
  llm_cost_usd: number | null
  context_input: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

// ============================================================
// COMPOSITE TYPES (used in war room, not stored directly)
// ============================================================

// The primary data structure for the War Room project card
export interface WarRoomProject extends Project {
  latest_health_score: HealthScore | null
  active_phase: Phase | null
  next_action: NextAction
  active_prompt_chain: PromptChain | null
  latest_resurrection: ResurrectionSession | null
}

export interface NextAction {
  type: 'generate_prompts' | 'run_prompt' | 'fix_blocker' | 'advance_phase' | 'resurrect' | 'link_github' | 'create_phases'
  label: string
  description: string
  phase_id?: string
  chain_id?: string
  prompt_id?: string
}

// API response types
export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  per_page: number
  total_pages: number
}

export interface APIError {
  error: string
  code: string
  details?: Record<string, unknown>
}
```

## 4.4 API Contract Definitions

```typescript
// apps/web/types/api.ts

// --- PROJECTS ---

// POST /api/projects
export interface CreateProjectRequest {
  name: string
  description?: string
  project_type: ProjectType
  tech_stack: string[]
  github_repo_url?: string
  estimated_mrr_inr?: number
  mvp_description?: string
}

// PATCH /api/projects/:id
export interface UpdateProjectRequest {
  name?: string
  description?: string
  status?: ProjectStatus
  tech_stack?: string[]
  github_repo_url?: string
  estimated_mrr_inr?: number
  has_blocker?: boolean
  blocker_description?: string | null
  mvp_shipped_at?: string | null
}

// --- PHASES ---

// POST /api/phases
export interface CreatePhaseRequest {
  project_id: string
  phase_number: number
  title: string
  description?: string
  depends_on?: string[]  // Phase UUIDs
  completion_criteria: CompletionCriteria
  estimated_days?: number
}

// --- PROMPT CHAINS ---

// POST /api/prompt-chains/generate
export interface GeneratePromptChainRequest {
  project_id: string
  phase_id?: string
  context: GenerationContext
  chain_count?: number    // How many prompts to generate (default: 8)
  provider?: string       // Override LLM provider
}

export interface GeneratePromptChainResponse {
  chain: PromptChain
  prompts: Prompt[]
  tokens_used: number
  cost_inr: number
  model_used: string
}

// --- PROMPTS ---

// POST /api/prompts/:id/log-output
export interface LogPromptOutputRequest {
  output_summary: string
  output_full?: string
  used_with_model?: string
}

// --- RESURRECT ---

// POST /api/projects/:id/resurrect
export interface ResurrectProjectRequest {
  include_prompt_chain: boolean  // Should system generate continuation chain?
}

export interface ResurrectProjectResponse {
  session: ResurrectionSession
  estimated_cost_inr: number
}

// --- AUDITOR ---

// POST /api/auditor/trigger
export interface TriggerAuditRequest {
  project_id: string
  phase_id: string
  commit_sha?: string   // Optional: if not provided, uses latest commit
}

// --- WEBHOOKS ---

// POST /api/webhooks/github (internal, validated by Svix)
export interface GitHubWebhookPayload {
  ref: string
  before: string
  after: string
  repository: {
    id: number
    name: string
    full_name: string
    html_url: string
  }
  pusher: {
    name: string
    email: string
  }
  commits: Array<{
    id: string
    message: string
    timestamp: string
    author: { name: string; email: string }
    added: string[]
    removed: string[]
    modified: string[]
  }>
}
```

---

# PART 5 — PHASE 1: WAR ROOM UI

## 5.1 Product Philosophy

The War Room is not a dashboard. Dashboards are for reading. The War Room is for **deciding and acting**.

Every element on the screen serves one of three functions:
1. **Orient**: Tell you the state of a project in under 2 seconds
2. **Identify**: Surface the one project that needs your attention most
3. **Act**: Provide the single next action without requiring thought

Anything that doesn't serve one of these three functions does not belong in the War Room.

## 5.2 Screen Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│  WAR ROOM                                    Factory Health: 73/100 │
│  15 projects · 4 active · 3 stalled · 2 dead · 6 shipped           │
│                                                                      │
│  [ All ] [ Active ] [ Stalled ] [ Dead ] [ Shipped ]  Sort: Health ▾│
└─────────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐  ┌──────────────────────────┐
│ ● BUILDFLOW              │  │ ⚠ SCRIPTFORGE             │
│ SaaS · Phase 3 of 7      │  │ AI Agent · Phase 2 of 5   │
│                          │  │                           │
│ ████████████░░░ 74       │  │ ████░░░░░░░░░ 41          │
│                          │  │                           │
│ Auth + DB Layer          │  │ ⚠ Supabase RLS failing   │
│ Last commit 4h ago       │  │ Last commit 3 days ago    │
│                          │  │                           │
│ [▶ Run next prompt]      │  │ [⚠ Fix blocker first]    │
└──────────────────────────┘  └──────────────────────────┘

┌──────────────────────────┐  ┌──────────────────────────┐
│ ☠ CHROMESNAP (DEAD)      │  │ ✓ PAYFLOW (SHIPPED)       │
│ Chrome Ext · Phase 1/4   │  │ SaaS · All phases done    │
│                          │  │                           │
│ █░░░░░░░░░░░░ 12         │  │ ████████████████ 94       │
│                          │  │                           │
│ 47 days dormant          │  │ Shipped 2 weeks ago       │
│ Was: Setting up manifest │  │ MRR: ₹12,000/mo          │
│                          │  │                           │
│ [⚡ Resurrect]           │  │ [📊 View metrics]        │
└──────────────────────────┘  └──────────────────────────┘
```

## 5.3 Component Breakdown

### WarRoomGrid (Server Component)

```typescript
// components/war-room/WarRoomGrid.tsx
// This is a React Server Component — data fetched server-side, no loading state

import { createServerClient } from '@/lib/supabase/server'
import { getWarRoomProjects } from '@/lib/supabase/queries/projects'
import ProjectCard from './ProjectCard'
import WarRoomFilters from './WarRoomFilters'
import WarRoomHeader from './WarRoomHeader'

interface WarRoomGridProps {
  filter?: 'all' | 'active' | 'stalled' | 'dead' | 'shipped'
  sortBy?: 'health' | 'activity' | 'created'
}

export default async function WarRoomGrid({
  filter = 'all',
  sortBy = 'health'
}: WarRoomGridProps) {
  const supabase = createServerClient()
  const projects = await getWarRoomProjects(supabase, { filter, sortBy })
  
  const stats = {
    total: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    stalled: projects.filter(p => p.status === 'stalled').length,
    dead: projects.filter(p => p.status === 'dead').length,
    shipped: projects.filter(p => p.status === 'shipped').length,
    factory_health: Math.round(
      projects.reduce((sum, p) => sum + p.health_score, 0) / projects.length
    )
  }

  return (
    <div>
      <WarRoomHeader stats={stats} />
      <WarRoomFilters currentFilter={filter} currentSort={sortBy} />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
        {projects.map(project => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  )
}
```

### ProjectCard (Client Component — needs interactivity)

The ProjectCard is the most important component in the entire system. It must communicate the full state of a project in under 2 seconds. Every pixel must earn its place.

```typescript
// Spec for ProjectCard.tsx
// Required visual elements (in order of visual hierarchy):

interface ProjectCardSpec {
  // ROW 1: Status + Name
  status_indicator: 'colored dot (green=active, amber=stalled, red=dead, blue=shipped)'
  project_name: 'large, bold text'
  
  // ROW 2: Meta
  project_type_badge: 'small pill (SaaS, Mobile, etc.)'
  phase_progress: 'Phase X of Y'
  
  // ROW 3: Health bar
  health_bar: '0-100 filled bar, color gradient (red<40, amber<70, green>=70)'
  health_score: 'number displayed right of bar'
  
  // ROW 4: Current phase title or blocker
  phase_title_or_blocker: 'if has_blocker: show blocker in amber. else: show current phase title'
  
  // ROW 5: Last activity
  last_activity: 'relative time (4h ago, 3 days ago, 47 days ago)'
  
  // ROW 6: CTA (most important row)
  next_action_button: 'single primary action, derived from NextAction type'
}
```

### Next Action Derivation Logic

This is critical business logic. The system must determine the single most important next action for each project:

```typescript
// lib/utils/next-action.ts

export function deriveNextAction(project: WarRoomProject): NextAction {
  // Priority order: blockers > github setup > phase creation > prompts > advancement

  // 1. Has a blocker? Fix it first.
  if (project.has_blocker) {
    return {
      type: 'fix_blocker',
      label: '⚠ Fix blocker first',
      description: project.blocker_description ?? 'Resolve the current blocker',
    }
  }

  // 2. Dead project? Resurrect it.
  if (project.status === 'dead') {
    return {
      type: 'resurrect',
      label: '⚡ Resurrect project',
      description: `${project.days_since_last_activity || 30}+ days dormant. Generate context briefing.`,
    }
  }

  // 3. No GitHub linked? Suggest linking.
  if (!project.github_repo_url) {
    return {
      type: 'link_github',
      label: '🔗 Link GitHub repo',
      description: 'Connect a repo to enable automatic tracking',
    }
  }

  // 4. No phases created? Create phases.
  if (!project.total_phases || project.total_phases === 0) {
    return {
      type: 'create_phases',
      label: '📋 Generate phase plan',
      description: 'Create a phase breakdown with AI',
    }
  }

  // 5. Active phase has unused prompts? Run them.
  if (
    project.active_prompt_chain &&
    project.active_prompt_chain.completed_count < project.active_prompt_chain.prompt_count
  ) {
    const remaining = project.active_prompt_chain.prompt_count - project.active_prompt_chain.completed_count
    return {
      type: 'run_prompt',
      label: `▶ Run next prompt (${remaining} left)`,
      description: `Continue executing the current prompt chain`,
      chain_id: project.active_prompt_chain.id,
    }
  }

  // 6. No prompt chain for current phase? Generate one.
  if (project.active_phase && !project.active_phase.current_prompt_chain_id) {
    return {
      type: 'generate_prompts',
      label: '✨ Generate prompt chain',
      description: `Create prompts for Phase ${project.active_phase.phase_number}: ${project.active_phase.title}`,
      phase_id: project.active_phase?.id,
    }
  }

  // 7. Chain completed but phase not advanced? Advance it.
  if (project.active_phase?.status === 'active') {
    return {
      type: 'advance_phase',
      label: '→ Mark phase complete',
      description: 'All prompts executed. Advance to next phase.',
      phase_id: project.active_phase.id,
    }
  }

  // 8. Default: generate new chain for current state
  return {
    type: 'generate_prompts',
    label: '✨ Generate next prompts',
    description: 'Generate AI prompt chain for current work',
  }
}
```

## 5.4 Health Score Algorithm

```typescript
// lib/health/calculator.ts

interface HealthSignals {
  commits_last_7_days: number
  commits_prev_7_days: number
  days_since_last_activity: number
  phases_complete: number
  phases_total: number
  has_blocker: boolean
  blocker_age_days: number | null
  has_active_prompt_chain: boolean
  active_chain_progress: number  // 0-1 (completed/total)
}

export function calculateHealthScore(signals: HealthSignals): HealthScore {
  
  // --- COMMIT VELOCITY SCORE (25% weight) ---
  // Compares recent activity to baseline
  let commitVelocityScore: number
  if (signals.commits_last_7_days === 0 && signals.commits_prev_7_days === 0) {
    commitVelocityScore = 0  // No activity at all
  } else if (signals.commits_prev_7_days === 0) {
    commitVelocityScore = 100  // Starting from zero, any commits = great
  } else {
    const ratio = signals.commits_last_7_days / signals.commits_prev_7_days
    commitVelocityScore = Math.min(100, Math.round(ratio * 50 + 50))
    // ratio=1.0 → 100 (same pace)
    // ratio=0.5 → 75 (slowing)
    // ratio=0.0 → 50 (stopped vs previous activity)
    // ratio=2.0 → 100 (accelerating, capped)
  }

  // --- PHASE PROGRESS SCORE (20% weight) ---
  let phaseProgressScore: number
  if (signals.phases_total === 0) {
    phaseProgressScore = 30  // No phases defined yet (not zero — they might be new)
  } else {
    phaseProgressScore = Math.round(
      (signals.phases_complete / signals.phases_total) * 100
    )
  }

  // --- RECENCY SCORE (30% weight) ---
  // Most impactful single signal — reflects current engagement
  let recencyScore: number
  const d = signals.days_since_last_activity
  if (d === 0) recencyScore = 100
  else if (d <= 1) recencyScore = 95
  else if (d <= 2) recencyScore = 85
  else if (d <= 3) recencyScore = 75
  else if (d <= 5) recencyScore = 60
  else if (d <= 7) recencyScore = 45
  else if (d <= 14) recencyScore = 30
  else if (d <= 21) recencyScore = 20
  else if (d <= 30) recencyScore = 10
  else recencyScore = 0  // Dead

  // --- BLOCKER SCORE (15% weight) ---
  let blockerScore: number
  if (!signals.has_blocker) {
    blockerScore = 100
  } else {
    const age = signals.blocker_age_days ?? 0
    if (age <= 1) blockerScore = 60   // Fresh blocker
    else if (age <= 3) blockerScore = 40  // Getting old
    else if (age <= 7) blockerScore = 20  // Stale blocker
    else blockerScore = 0              // Ancient blocker (7+ days)
  }

  // --- PROMPT CHAIN SCORE (10% weight) ---
  let promptChainScore: number
  if (!signals.has_active_prompt_chain) {
    promptChainScore = 20  // No chain = unclear next step
  } else {
    // More incomplete = higher urgency = higher score (you have work to do)
    promptChainScore = Math.round(
      (1 - signals.active_chain_progress) * 80 + 20
    )
  }

  // --- COMPOSITE SCORE ---
  const score = Math.round(
    commitVelocityScore * 0.25 +
    phaseProgressScore  * 0.20 +
    recencyScore        * 0.30 +
    blockerScore        * 0.15 +
    promptChainScore    * 0.10
  )

  return {
    score,
    commit_velocity_score: commitVelocityScore,
    phase_progress_score: phaseProgressScore,
    recency_score: recencyScore,
    blocker_score: blockerScore,
    prompt_chain_score: promptChainScore,
    // Raw signals
    commits_last_7_days: signals.commits_last_7_days,
    commits_prev_7_days: signals.commits_prev_7_days,
    days_since_last_activity: signals.days_since_last_activity,
    phases_complete: signals.phases_complete,
    phases_total: signals.phases_total,
    blocker_age_days: signals.blocker_age_days,
  }
}

// Status derivation from health score + recency
export function deriveProjectStatus(
  currentStatus: ProjectStatus,
  days_since_activity: number,
  mvp_shipped: boolean
): ProjectStatus {
  if (mvp_shipped) return 'shipped'
  if (days_since_activity > 30) return 'dead'
  if (days_since_activity > 7) return 'stalled'
  return 'active'
}
```

---

# PART 6 — PHASE 2: SUB-PROMPT GENERATOR

## 6.1 Why This Is The Killer Feature

Every other feature in this system helps you manage what you've already built. The Sub-Prompt Generator helps you **build what you haven't built yet**.

The current workflow without this system:
1. You want to start Phase 3 of a project
2. You open Claude or Gemini in a new tab
3. You dump in 200 lines of context about your project
4. You ask for "a prompt to build auth"
5. You get a generic prompt that doesn't know your specific stack
6. You iterate for 20 minutes before getting something useful

The workflow with the Sub-Prompt Generator:
1. You click "Generate prompt chain" on a project card
2. The system has already assembled: project description + tech stack + completed phases + previous outputs
3. It generates 8-12 ordered, specific, immediately executable prompts
4. You copy Prompt 1. Paste into Claude. Execute.
5. You paste the output back. Copy Prompt 2. Repeat.

Time saved: ~25 minutes per phase session.

## 6.2 The Prompt Chain Model

A prompt chain is not just a list of prompts. It is a **structured execution plan** where:

- Each prompt builds on the previous one
- Each prompt has a clear, verifiable output
- The sequence is ordered by dependency (can't build the API before the schema)
- The context of previous outputs informs subsequent prompts

```
PROMPT CHAIN: "Phase 3 — Authentication System"
Project: BuildFlow (Next.js + Supabase + TypeScript)

┌─────────────────────────────────────────────────────────┐
│ PROMPT 1 (type: schema)                                 │
│ "Design the Supabase auth configuration for..."        │
│ Expected output: Auth config code                       │
│ Status: ✅ output_logged                               │
└─────────────────────────────────────────────────────────┘
         │
         ▼ (uses output of prompt 1 as context)
┌─────────────────────────────────────────────────────────┐
│ PROMPT 2 (type: api)                                    │
│ "Given the auth config above, create the Next.js..."   │
│ Expected output: API route handler files               │
│ Status: 🔵 copied (in use)                             │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│ PROMPT 3 (type: ui)                                     │
│ "Build the login page component that uses..."           │
│ Expected output: Login page component                  │
│ Status: ⬜ unused                                      │
└─────────────────────────────────────────────────────────┘
```

## 6.3 Context Assembly Algorithm

Before calling the LLM to generate a prompt chain, the system assembles a rich context object. This is what makes the generated prompts specific rather than generic.

```typescript
// lib/resurrection/context-assembler.ts

export async function assembleGenerationContext(
  projectId: string,
  phaseId: string | null,
  supabase: SupabaseClient
): Promise<GenerationContext> {
  
  // 1. Get project details
  const project = await getProject(supabase, projectId)
  
  // 2. Get all phases (for DAG context)
  const phases = await getProjectPhases(supabase, projectId)
  const targetPhase = phases.find(p => p.id === phaseId) ?? null
  const completedPhases = phases.filter(p => p.status === 'complete')
  
  // 3. Get recent prompt chains (what was last generated)
  const recentChains = await getRecentPromptChains(supabase, projectId, 3)
  
  // 4. Get outputs from completed prompts (what was actually built)
  const recentOutputs = await getRecentPromptOutputs(supabase, projectId, 10)
  
  // 5. Get recent commits (what was committed)
  const recentCommits = await getRecentCommits(supabase, projectId, 10)
  
  // 6. Assemble previous work summary
  const previousWorkSummary = assemblePreviousWorkSummary({
    completedPhases,
    recentOutputs,
    recentCommits
  })
  
  return {
    // Project identity
    project_name: project.name,
    project_description: project.description ?? '',
    project_type: project.project_type,
    tech_stack: project.tech_stack,
    
    // Phase context
    phase_number: targetPhase?.phase_number ?? (completedPhases.length + 1),
    phase_title: targetPhase?.title ?? 'Next phase',
    phase_description: targetPhase?.description ?? '',
    total_phases: phases.length,
    
    // What's been built
    completed_phase_titles: completedPhases.map(p => p.title),
    previous_work_summary: previousWorkSummary,
    
    // Last chain summary (prevents duplicate prompts)
    last_chain_summary: recentChains[0]?.description ?? null,
    
    // Recent outputs (gives LLM concrete context)
    recent_outputs: recentOutputs
      .slice(0, 5)
      .map(o => `${o.title}: ${o.output_summary}`)
      .join('\n'),
  }
}

function assemblePreviousWorkSummary(data: {
  completedPhases: Phase[]
  recentOutputs: Prompt[]
  recentCommits: Commit[]
}): string {
  const parts: string[] = []
  
  if (data.completedPhases.length > 0) {
    parts.push(`Completed phases: ${data.completedPhases.map(p => p.title).join(', ')}`)
  }
  
  if (data.recentOutputs.length > 0) {
    parts.push(`Recent work: ${data.recentOutputs
      .filter(o => o.output_summary)
      .map(o => o.output_summary)
      .join('; ')}`
    )
  }
  
  if (data.recentCommits.length > 0) {
    parts.push(`Recent commits: ${data.recentCommits
      .slice(0, 5)
      .map(c => c.message)
      .join('; ')}`
    )
  }
  
  return parts.join('\n')
}
```

## 6.4 Prompt Generation System Prompt

```typescript
// lib/llm/prompts/prompt-generator.ts

export function buildPromptGeneratorSystemPrompt(): string {
  return `You are an expert AI development orchestrator. Your job is to generate a sequence of highly specific, immediately executable prompts for an AI coding assistant (like Claude or Gemini).

The prompts you generate will be used by a solo developer to build software features. Each prompt will be copy-pasted directly into an AI chat interface.

RULES FOR GENERATING PROMPTS:
1. Each prompt must be self-contained — the developer will copy-paste it directly, with no editing required
2. Each prompt must produce one specific, verifiable output
3. Prompts must be sequenced correctly — if Prompt 3 requires code from Prompt 2, that dependency must be explicit
4. Always include the tech stack in context within each prompt
5. Never generate vague prompts like "build the auth system" — always specify files, functions, and expected outputs
6. Include "Reference the output from the previous prompt" when a prompt builds on prior work
7. Each prompt title should be 3-6 words describing the exact deliverable

OUTPUT FORMAT:
Return a JSON array of prompts. Each prompt object must follow this exact structure:
{
  "order_index": 0,  // 0-based
  "title": "Short title of deliverable",
  "prompt_type": "setup|schema|api|ui|auth|integration|test|refactor|debug|documentation|deployment|general",
  "content": "The full prompt text to copy-paste...",
  "expected_output": "One sentence describing what this prompt should produce",
  "context_notes": "Any additional notes for the developer about this prompt"
}

IMPORTANT: Return ONLY the JSON array. No markdown, no preamble, no explanation. The array must be valid JSON that can be parsed directly.`
}

export function buildPromptGeneratorUserPrompt(context: GenerationContext, count: number = 8): string {
  return `Generate ${count} prompts for the following development task:

PROJECT: ${context.project_name}
TYPE: ${context.project_type}
TECH STACK: ${context.tech_stack.join(', ')}
DESCRIPTION: ${context.project_description}

CURRENT PHASE: Phase ${context.phase_number} — ${context.phase_title}
PHASE GOAL: ${context.phase_description}

COMPLETED WORK SO FAR:
${context.completed_phase_titles.length > 0 
  ? `Completed phases: ${context.completed_phase_titles.join(', ')}` 
  : 'This is the first phase — nothing built yet'}
${context.previous_work_summary ? `\nRecent work:\n${context.previous_work_summary}` : ''}
${context.recent_outputs ? `\nRecent AI outputs:\n${context.recent_outputs}` : ''}
${context.last_chain_summary ? `\nLast prompt chain was about: ${context.last_chain_summary}\nDo NOT duplicate prompts from the last chain.` : ''}

Generate ${count} sequential prompts to accomplish Phase ${context.phase_number}. 
Start from where the previous work left off.
Make each prompt specific to the tech stack listed above.`
}
```

## 6.5 The Generator API Route

```typescript
// app/api/prompt-chains/generate/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { getLLMRouter } from '@/lib/llm/router'
import { assembleGenerationContext } from '@/lib/resurrection/context-assembler'
import { buildPromptGeneratorSystemPrompt, buildPromptGeneratorUserPrompt } from '@/lib/llm/prompts/prompt-generator'
import { z } from 'zod'

const RequestSchema = z.object({
  project_id: z.string().uuid(),
  phase_id: z.string().uuid().optional(),
  context_overrides: z.object({
    specific_instructions: z.string().optional(),
    architecture_notes: z.string().optional(),
  }).optional(),
  chain_count: z.number().min(3).max(15).default(8),
  provider: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const supabase = createServerClient()
  
  // Auth check
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  
  // Validate request
  const body = await req.json()
  const parsed = RequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
  }
  const { project_id, phase_id, context_overrides, chain_count, provider } = parsed.data
  
  // Verify project ownership
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('id', project_id)
    .eq('user_id', user.id)
    .single()
  
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }
  
  // Assemble full context
  const context = await assembleGenerationContext(project_id, phase_id ?? null, supabase)
  
  // Apply any overrides from the request
  if (context_overrides?.specific_instructions) {
    context.specific_instructions = context_overrides.specific_instructions
  }
  if (context_overrides?.architecture_notes) {
    context.architecture_notes = context_overrides.architecture_notes
  }
  
  // Get LLM router — prompt generation uses Tier 3 (Groq 70B) or higher
  const router = getLLMRouter()
  const startTime = Date.now()
  
  let rawResponse: string
  let modelUsed: string
  let tokensUsed: number
  let costUsd: number
  
  try {
    const result = await router.complete({
      purpose: 'prompt_generation',
      min_tier: 3,  // At least Groq 70B for quality
      preferred_provider: provider,
      messages: [
        {
          role: 'system',
          content: buildPromptGeneratorSystemPrompt()
        },
        {
          role: 'user',
          content: buildPromptGeneratorUserPrompt(context, chain_count)
        }
      ],
      max_tokens: 4000,
      temperature: 0.7,
    })
    
    rawResponse = result.content
    modelUsed = result.model
    tokensUsed = result.tokens_used
    costUsd = result.cost_usd
    
  } catch (error) {
    console.error('LLM generation failed:', error)
    return NextResponse.json({ error: 'Generation failed. Check LLM provider status.' }, { status: 500 })
  }
  
  // Parse the JSON response
  let promptsData: Array<{
    order_index: number
    title: string
    prompt_type: string
    content: string
    expected_output: string
    context_notes: string
  }>
  
  try {
    // Strip any accidental markdown fences
    const cleaned = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    promptsData = JSON.parse(cleaned)
  } catch (parseError) {
    console.error('Failed to parse LLM response as JSON:', rawResponse)
    return NextResponse.json({ error: 'Generation produced invalid output. Please try again.' }, { status: 500 })
  }
  
  // Create the prompt chain in DB
  const { data: chain, error: chainError } = await supabase
    .from('prompt_chains')
    .insert({
      project_id,
      phase_id: phase_id ?? null,
      title: `Phase ${context.phase_number} — ${context.phase_title}`,
      description: `AI-generated prompt chain for ${context.phase_title}`,
      generated_by: mapProviderToEnum(modelUsed),
      generation_context: context,
      status: 'draft',
      prompt_count: promptsData.length,
      completed_count: 0,
    })
    .select()
    .single()
  
  if (chainError || !chain) {
    return NextResponse.json({ error: 'Failed to save prompt chain' }, { status: 500 })
  }
  
  // Create individual prompts
  const promptInserts = promptsData.map(p => ({
    chain_id: chain.id,
    project_id,
    order_index: p.order_index,
    title: p.title,
    prompt_type: p.prompt_type,
    content: p.content,
    expected_output: p.expected_output,
    context_notes: p.context_notes,
    status: 'unused' as const,
  }))
  
  const { data: prompts, error: promptsError } = await supabase
    .from('prompts')
    .insert(promptInserts)
    .select()
  
  if (promptsError) {
    // Rollback chain
    await supabase.from('prompt_chains').delete().eq('id', chain.id)
    return NextResponse.json({ error: 'Failed to save prompts' }, { status: 500 })
  }
  
  // Link to phase if provided
  if (phase_id) {
    await supabase
      .from('phases')
      .update({ current_prompt_chain_id: chain.id })
      .eq('id', phase_id)
  }
  
  // Log LLM usage
  const costInr = costUsd * 83.5
  await supabase.from('llm_usage').insert({
    project_id,
    provider: modelUsed.split('/')[0],
    model: modelUsed,
    purpose: 'prompt_generation',
    input_tokens: tokensUsed,
    output_tokens: 0,  // Will be updated if we track separately
    cost_usd: costUsd,
    latency_ms: Date.now() - startTime,
  })
  
  return NextResponse.json({
    chain,
    prompts,
    tokens_used: tokensUsed,
    cost_inr: costInr,
    model_used: modelUsed,
    generation_time_ms: Date.now() - startTime,
  })
}
```

## 6.6 Chain Continuation Logic

When a chain is completed (all prompts executed and outputs logged), the system can automatically generate a continuation chain:

```typescript
// lib/resurrection/continuation-resolver.ts

export async function generateContinuationChain(
  completedChainId: string,
  supabase: SupabaseClient
): Promise<PromptChain> {
  
  // 1. Get the completed chain and its prompts
  const completedChain = await getPromptChainWithPrompts(supabase, completedChainId)
  
  // 2. Build a summary of what was produced
  const outputSummary = completedChain.prompts
    .filter(p => p.output_summary)
    .map(p => `- ${p.title}: ${p.output_summary}`)
    .join('\n')
  
  // 3. Assemble context for the continuation
  const context = await assembleGenerationContext(
    completedChain.project_id,
    completedChain.phase_id,
    supabase
  )
  
  // 4. Override with what was just built
  context.previous_work_summary = outputSummary
  context.last_chain_summary = completedChain.description
  
  // 5. Add continuation instruction
  context.specific_instructions = `This is a CONTINUATION of the previous chain.
The previous chain produced:
${outputSummary}

Generate prompts for what comes NEXT. Do not repeat anything from the previous chain.
Focus on: integrating what was built, testing it, and moving toward phase completion.`
  
  // 6. Call the generator (same logic as fresh generation)
  // ... (delegates to the same generator function)
  
  // 7. Link continuation
  const newChain = await generatePromptChain(context, completedChain.project_id)
  
  await supabase
    .from('prompt_chains')
    .update({ parent_chain_id: completedChainId })
    .eq('id', newChain.id)
  
  return newChain
}
```

---

# PART 7 — PHASE 3: GITHUB APP INTEGRATION

## 7.1 GitHub App vs OAuth — Final Decision

**OAuth:** Requires user to authorize each repo individually. 15 repos = 15 authorization flows. Tokens expire. No webhook management. No org-level access.

**GitHub App:** One installation covers the entire org or all selected repos. One webhook endpoint for all repos. Long-lived installation tokens. App has its own identity. Centralized webhook management.

**Decision: GitHub App. Non-negotiable for 15+ repos.**

## 7.2 GitHub App Configuration

```
GitHub App Configuration:
  Name: BuildContinuityEngine (or your preferred name)
  Homepage URL: https://your-vercel-domain.vercel.app
  Webhook URL: https://your-vercel-domain.vercel.app/api/webhooks/github
  Webhook Secret: [generated, stored in GITHUB_WEBHOOK_SECRET env var]
  
Permissions Required:
  Repository:
    - Contents: Read (for reading file tree + diffs)
    - Metadata: Read (required for all apps)
    - Commit statuses: Read + Write (for posting audit results as commit statuses)
  
  Organization: None required (single-user)
  
Webhook Events to Subscribe:
  - push (primary event)
  - create (new branch/tag)
  - delete (deleted branch/tag)
  - repository (repo created/deleted/archived)
  - pull_request (optional, for PR-based workflows)
```

## 7.3 Webhook Handler Architecture

```typescript
// app/api/webhooks/github/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { enqueueAuditJob } from '@/lib/queue/queues'
import { parseCommitPayload } from '@/lib/github/commit-parser'
import { resolveProjectFromRepo } from '@/lib/github/repo-resolver'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const headers = req.headers
  
  // Verify webhook signature via Svix
  const wh = new Webhook(process.env.GITHUB_WEBHOOK_SECRET!)
  
  let event: GitHubWebhookPayload
  try {
    // Svix uses these specific headers from GitHub
    event = wh.verify(body, {
      'x-hub-signature-256': headers.get('x-hub-signature-256') ?? '',
      'x-github-event': headers.get('x-github-event') ?? '',
      'x-github-delivery': headers.get('x-github-delivery') ?? '',
    }) as GitHubWebhookPayload
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }
  
  const eventType = headers.get('x-github-event')
  
  // Only process push events for now
  if (eventType !== 'push') {
    return NextResponse.json({ message: `Event ${eventType} acknowledged but not processed` })
  }
  
  // Skip branch deletions
  if (event.after === '0000000000000000000000000000000000000000') {
    return NextResponse.json({ message: 'Branch deletion, skipped' })
  }
  
  const supabase = createServiceClient()  // Service role for webhook processing
  
  // Resolve which project this repo belongs to
  const project = await resolveProjectFromRepo(
    supabase,
    event.repository.html_url,
    event.repository.id
  )
  
  if (!project) {
    // Repo not linked to any project yet — store the event for later linking
    console.log(`Unlinked repo push: ${event.repository.full_name}`)
    return NextResponse.json({ message: 'Repository not linked to any project' })
  }
  
  // Parse all commits in the push
  const parsedCommits = event.commits.map(commit => parseCommitPayload(commit, project.id))
  
  // Store commits in DB
  for (const commit of parsedCommits) {
    await supabase
      .from('commits')
      .upsert(commit, { onConflict: 'project_id,sha', ignoreDuplicates: true })
  }
  
  // Update project last_activity_at
  await supabase
    .from('projects')
    .update({
      last_commit_at: parsedCommits[0]?.committed_at ?? new Date().toISOString(),
      last_activity_at: new Date().toISOString(),
    })
    .eq('id', project.id)
  
  // Find the active phase for this project
  const { data: activePhase } = await supabase
    .from('phases')
    .select('*')
    .eq('project_id', project.id)
    .eq('status', 'active')
    .single()
  
  if (!activePhase) {
    // No active phase — still update health score
    await enqueueHealthJob({ project_id: project.id })
    return NextResponse.json({ message: 'Commits ingested, no active phase to audit' })
  }
  
  // Get the most recent commit SHA
  const latestCommitSha = parsedCommits[0]?.sha ?? event.after
  
  // Enqueue audit job (async — don't block the webhook response)
  await enqueueAuditJob({
    project_id: project.id,
    phase_id: activePhase.id,
    commit_sha: latestCommitSha,
    repo_url: event.repository.html_url,
    diff_data: {
      files_changed: parsedCommits.flatMap(c => c.files_changed),
      files_added: parsedCommits.flatMap(c => c.files_added),
      files_deleted: parsedCommits.flatMap(c => c.files_deleted),
      commit_messages: parsedCommits.map(c => c.message),
    }
  })
  
  // Also enqueue health score recomputation
  await enqueueHealthJob({ project_id: project.id })
  
  return NextResponse.json({
    message: 'Webhook processed',
    commits_ingested: parsedCommits.length,
    audit_queued: true,
    project_id: project.id,
    phase_id: activePhase.id,
  })
}
```

---

# PART 8 — PHASE 4: AUDITOR PIPELINE

## 8.1 Two-Pass Architecture

The Two-Pass Auditor is the most cost-sensitive part of the system. Every design decision prioritizes minimizing LLM usage while maintaining audit quality.

```
PASS 1: STRUCTURAL CHECK
Duration: <50ms
Cost: ₹0 (no LLM)
Decision tree:
  1. Check required files exist (from completion_criteria.required_files)
  2. Check required keywords appear in commit messages
  3. Check additions/deletions ratio makes sense for the phase
  4. Check file types changed match expected file types
  
Result:
  - PASS: All structural checks pass → advance phase without LLM
  - FAIL: Structural checks fail → log failure, no LLM needed
  - NEEDS_SEMANTIC: Structural checks pass but not conclusive → proceed to Pass 2

Only ~30% of commits need Pass 2.

PASS 2: SEMANTIC CHECK  
Duration: ~2-5s
Cost: ~₹2.50/call (Groq Llama-3 8B at 8k tokens)
Decision:
  - Context assembled: criteria description + diff summary (NOT full diff — too expensive)
  - LLM asked: "Does this diff satisfy [criteria]? Answer YES/NO/PARTIAL with reason."
  - Result parsed + stored

Budget math:
  15 projects × 3 commits/day avg = 45 commits/day
  30% need semantic check = ~14 LLM calls/day
  14 × ₹2.50 = ₹35/day = ₹1,050/month
  Remaining budget for prompt generation + resurrection: ₹3,950/month ✓
```

## 8.2 Structural Checker

```typescript
// lib/auditor/structural-checker.ts

export interface StructuralCheckInput {
  phase: Phase
  files_added: string[]
  files_changed: string[]
  files_deleted: string[]
  commit_messages: string[]
  additions: number
  deletions: number
}

export type StructuralCheckResult = 
  | { result: 'PASS'; evidence: CriteriaResult[] }
  | { result: 'FAIL'; evidence: CriteriaResult[]; reason: string }
  | { result: 'NEEDS_SEMANTIC'; evidence: CriteriaResult[] }

export function runStructuralCheck(input: StructuralCheckInput): StructuralCheckResult {
  const criteria = input.phase.completion_criteria
  const evidence: CriteriaResult[] = []
  let failureReasons: string[] = []
  let passCount = 0
  let totalChecks = 0

  // --- CHECK 1: Required files ---
  if (criteria.required_files.length > 0) {
    const allChangedFiles = [
      ...input.files_added,
      ...input.files_changed,
    ]
    
    for (const requiredFile of criteria.required_files) {
      totalChecks++
      // Support glob-like matching (e.g., "app/api/auth/*")
      const met = allChangedFiles.some(f => fileMatchesCriteria(f, requiredFile))
      
      evidence.push({
        criterion: `Required file: ${requiredFile}`,
        met,
        evidence: met 
          ? `Found matching file: ${allChangedFiles.find(f => fileMatchesCriteria(f, requiredFile))}` 
          : `No file matching ${requiredFile} found in changed files`
      })
      
      if (met) passCount++
      else failureReasons.push(`Missing required file: ${requiredFile}`)
    }
  }

  // --- CHECK 2: Required keywords in commit messages ---
  if (criteria.required_keywords.length > 0) {
    const combinedMessages = input.commit_messages.join(' ').toLowerCase()
    
    for (const keyword of criteria.required_keywords) {
      totalChecks++
      const met = combinedMessages.includes(keyword.toLowerCase())
      
      evidence.push({
        criterion: `Keyword in commits: "${keyword}"`,
        met,
        evidence: met
          ? `Found "${keyword}" in commit messages`
          : `Keyword "${keyword}" not found in any commit message`
      })
      
      if (met) passCount++
    }
  }

  // --- CHECK 3: Activity threshold ---
  // Phases that do real work should have meaningful diffs
  totalChecks++
  const meaningfulDiff = input.additions > 10 || input.files_added.length > 0
  evidence.push({
    criterion: 'Meaningful code changes',
    met: meaningfulDiff,
    evidence: `${input.additions} lines added, ${input.files_added.length} new files`
  })
  if (meaningfulDiff) passCount++

  // --- DECISION ---
  
  // If verification type is manual, always return NEEDS_SEMANTIC (human review)
  if (criteria.verification_type === 'manual') {
    return { result: 'NEEDS_SEMANTIC', evidence }
  }
  
  // If all required files and keywords are present: PASS
  if (totalChecks > 0 && passCount === totalChecks) {
    return { result: 'PASS', evidence }
  }
  
  // If required files are explicitly missing: FAIL
  const requiredFileMet = evidence
    .filter(e => e.criterion.startsWith('Required file:'))
    .every(e => e.met)
  
  if (!requiredFileMet && criteria.required_files.length > 0) {
    return { 
      result: 'FAIL', 
      evidence, 
      reason: failureReasons.join('; ')
    }
  }
  
  // Inconclusive: escalate to semantic
  return { result: 'NEEDS_SEMANTIC', evidence }
}

function fileMatchesCriteria(filePath: string, criterion: string): boolean {
  // Simple glob: support * wildcard
  if (criterion.includes('*')) {
    const regex = new RegExp(
      '^' + criterion.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$'
    )
    return regex.test(filePath)
  }
  return filePath.includes(criterion) || filePath === criterion
}
```

## 8.3 The LLM Router (Complete Design)

```typescript
// lib/llm/router.ts
// This is the single most important infrastructure file in the system.
// Every LLM call goes through here. Budget, fallback, and routing all live here.

export interface LLMRouterConfig {
  monthly_budget_inr: number
  current_spend_inr: number  // From DB this billing month
  preferred_tier: number
}

export interface LLMCompletionRequest {
  purpose: LLMUsagePurpose
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  max_tokens: number
  temperature?: number
  min_tier?: number           // Minimum tier required (e.g., 3 for prompt generation)
  preferred_provider?: string // Override: "groq", "anthropic", etc.
  project_id?: string
}

export interface LLMCompletionResult {
  content: string
  model: string
  tokens_used: number
  cost_usd: number
  provider: string
  latency_ms: number
}

// Provider configurations
const PROVIDERS: Record<string, ProviderConfig> = {
  groq_8b: {
    name: 'groq',
    model: 'llama-3-8b-8192',
    tier: 2,
    cost_per_1k_input_usd: 0.00005,
    cost_per_1k_output_usd: 0.00008,
    max_tokens: 8192,
    suitable_for: ['code_audit_semantic'],
  },
  groq_70b: {
    name: 'groq',
    model: 'llama-3-70b-8192',
    tier: 3,
    cost_per_1k_input_usd: 0.00059,
    cost_per_1k_output_usd: 0.00079,
    max_tokens: 8192,
    suitable_for: ['code_audit_semantic', 'prompt_generation', 'phase_summarization'],
  },
  claude_sonnet: {
    name: 'anthropic',
    model: 'claude-sonnet-4-5',
    tier: 4,
    cost_per_1k_input_usd: 0.003,
    cost_per_1k_output_usd: 0.015,
    max_tokens: 8192,
    suitable_for: ['resurrection_briefing', 'prompt_generation', 'content_generation'],
  },
  gpt4o: {
    name: 'openai',
    model: 'gpt-4o',
    tier: 4,
    cost_per_1k_input_usd: 0.005,
    cost_per_1k_output_usd: 0.015,
    max_tokens: 4096,
    suitable_for: ['resurrection_briefing', 'content_generation'],
  },
  gemini_pro: {
    name: 'gemini',
    model: 'gemini-1.5-pro',
    tier: 4,
    cost_per_1k_input_usd: 0.00125,
    cost_per_1k_output_usd: 0.005,
    max_tokens: 8192,
    suitable_for: ['prompt_generation', 'content_generation'],
  },
}

// Routing priority per purpose (ordered: first that's available + within budget)
const PURPOSE_ROUTING: Record<LLMUsagePurpose, string[]> = {
  code_audit_semantic:  ['groq_8b', 'groq_70b'],
  prompt_generation:    ['groq_70b', 'gemini_pro', 'claude_sonnet'],
  resurrection_briefing: ['claude_sonnet', 'gemini_pro', 'gpt4o'],
  content_generation:   ['groq_70b', 'gemini_pro', 'claude_sonnet'],
  phase_summarization:  ['groq_8b', 'groq_70b'],
  other:                ['groq_8b'],
}

export class LLMRouter {
  private config: LLMRouterConfig
  
  constructor(config: LLMRouterConfig) {
    this.config = config
  }
  
  async complete(request: LLMCompletionRequest): Promise<LLMCompletionResult> {
    // 1. Budget guard
    const remainingBudget = this.config.monthly_budget_inr - this.config.current_spend_inr
    const estimatedCallCost = this.estimateCallCost(request)
    
    if (estimatedCallCost * 83.5 > remainingBudget * 0.1) {
      // This call would use more than 10% of remaining budget — log warning
      console.warn(`High-cost LLM call: ~₹${(estimatedCallCost * 83.5).toFixed(2)} | Budget remaining: ₹${remainingBudget}`)
    }
    
    if (remainingBudget < 100) {
      // Emergency: under ₹100 remaining — only allow Tier 2 or below
      console.warn('Budget critically low. Restricting to Tier 2 max.')
      request.min_tier = Math.min(request.min_tier ?? 2, 2)
    }
    
    // 2. Select provider
    const provider = this.selectProvider(request)
    if (!provider) {
      throw new Error(`No available provider for purpose: ${request.purpose}`)
    }
    
    // 3. Execute call
    const startTime = Date.now()
    const result = await this.executeCall(provider, request)
    const latency = Date.now() - startTime
    
    return {
      ...result,
      latency_ms: latency,
    }
  }
  
  private selectProvider(request: LLMCompletionRequest): ProviderConfig | null {
    // If specific provider requested and valid
    if (request.preferred_provider) {
      const specific = Object.values(PROVIDERS).find(
        p => p.name === request.preferred_provider
      )
      if (specific && specific.tier >= (request.min_tier ?? 0)) {
        return specific
      }
    }
    
    // Route by purpose
    const candidates = PURPOSE_ROUTING[request.purpose] ?? ['groq_8b']
    
    for (const candidateKey of candidates) {
      const provider = PROVIDERS[candidateKey]
      if (!provider) continue
      
      // Check tier requirement
      if (request.min_tier && provider.tier < request.min_tier) continue
      
      // Check if provider has API key configured
      if (!this.isProviderConfigured(provider.name)) continue
      
      return provider
    }
    
    // Fallback to cheapest available
    return this.getCheapestAvailable(request.min_tier)
  }
  
  private isProviderConfigured(name: string): boolean {
    const envKeys: Record<string, string> = {
      groq: 'GROQ_API_KEY',
      anthropic: 'ANTHROPIC_API_KEY',
      openai: 'OPENAI_API_KEY',
      gemini: 'GOOGLE_AI_API_KEY',
    }
    return !!process.env[envKeys[name]]
  }
  
  private async executeCall(
    provider: ProviderConfig, 
    request: LLMCompletionRequest
  ): Promise<Omit<LLMCompletionResult, 'latency_ms'>> {
    switch (provider.name) {
      case 'groq':
        return this.callGroq(provider, request)
      case 'anthropic':
        return this.callAnthropic(provider, request)
      case 'openai':
        return this.callOpenAI(provider, request)
      case 'gemini':
        return this.callGemini(provider, request)
      default:
        throw new Error(`Unknown provider: ${provider.name}`)
    }
  }
  
  private estimateCallCost(request: LLMCompletionRequest): number {
    // Rough estimate based on message length
    const inputChars = request.messages.reduce((sum, m) => sum + m.content.length, 0)
    const estimatedInputTokens = inputChars / 4  // ~4 chars per token
    const estimatedOutputTokens = request.max_tokens * 0.5  // Assume 50% utilization
    
    // Use groq_8b pricing as baseline estimate
    return (
      (estimatedInputTokens / 1000) * 0.00005 +
      (estimatedOutputTokens / 1000) * 0.00008
    )
  }
  
  private getCheapestAvailable(minTier?: number): ProviderConfig | null {
    return Object.values(PROVIDERS)
      .filter(p => {
        if (minTier && p.tier < minTier) return false
        return this.isProviderConfigured(p.name)
      })
      .sort((a, b) => a.cost_per_1k_input_usd - b.cost_per_1k_input_usd)[0] ?? null
  }
}
```

---

# PART 9 — PHASE 5: RESURRECTION ENGINE

## 9.1 The Dead Project Problem

A dead project (30+ days dormant) represents a specific cognitive challenge. It's not that you don't care about it — it's that the mental overhead of re-entering it feels too high relative to your current momentum. The Resurrection Engine reduces that overhead to near-zero.

## 9.2 Context Assembly for Dead Projects

```typescript
// lib/resurrection/context-assembler.ts (extended for resurrection)

export async function assembleResurrectionContext(
  projectId: string,
  supabase: SupabaseClient
): Promise<ResurrectionContextInput> {
  
  const [
    project,
    phases,
    recentChains,
    recentPrompts,
    recentCommits,
    auditResults,
    latestHealthScore,
  ] = await Promise.all([
    getProject(supabase, projectId),
    getProjectPhases(supabase, projectId),
    getPromptChains(supabase, projectId, 5),
    getRecentPromptOutputs(supabase, projectId, 20),
    getRecentCommits(supabase, projectId, 20),
    getAuditResults(supabase, projectId, 5),
    getLatestHealthScore(supabase, projectId),
  ])
  
  // Find the last active state
  const activePhase = phases.find(p => p.status === 'active')
  const completedPhases = phases.filter(p => p.status === 'complete')
  const lastChain = recentChains[0]
  const lastUsedPrompts = recentPrompts.filter(p => p.status === 'output_logged')
  const lastUnusedPrompts = recentPrompts.filter(p => p.status === 'unused')
  
  // Determine last known blocker
  const failedAudits = auditResults.filter(a => a.status === 'fail' || a.status === 'partial')
  const lastBlocker = failedAudits[0]
    ? failedAudits[0].criteria_results.find(c => !c.met)?.criterion
    : null

  return {
    project_name: project.name,
    project_description: project.description ?? '',
    tech_stack: project.tech_stack,
    days_dormant: latestHealthScore?.days_since_last_activity ?? 0,
    
    // Phase context
    total_phases: phases.length,
    completed_phases: completedPhases.map(p => ({
      number: p.phase_number,
      title: p.title,
      completed_at: p.completed_at,
    })),
    active_phase: activePhase ? {
      number: activePhase.phase_number,
      title: activePhase.title,
      description: activePhase.description ?? '',
      criteria: activePhase.completion_criteria,
    } : null,
    
    // Prompt history
    last_chain_title: lastChain?.title ?? null,
    last_chain_description: lastChain?.description ?? null,
    recently_built: lastUsedPrompts.map(p => ({
      title: p.title,
      output_summary: p.output_summary ?? '',
    })),
    unused_prompts: lastUnusedPrompts.map(p => ({
      title: p.title,
      content_preview: p.content.substring(0, 100) + '...',
    })),
    
    // Commit history
    last_commit: recentCommits[0] ? {
      message: recentCommits[0].message,
      committed_at: recentCommits[0].committed_at,
      files_changed: recentCommits[0].files_changed,
    } : null,
    
    // Last blocker
    last_known_blocker: lastBlocker ?? project.blocker_description,
  }
}
```

## 9.3 Resurrection Briefing Prompt

```typescript
// lib/llm/prompts/resurrection.ts

export function buildResurrectionSystemPrompt(): string {
  return `You are a senior software development assistant helping a developer re-enter a project they haven't worked on in weeks or months.

Your job is to generate a crisp, actionable resurrection briefing based on the project's history data. The developer is about to sit down to work on this project for the first time in ${days} days.

Structure your response as a JSON object with these exact fields:
{
  "where_you_left_off": "2-3 sentences describing the exact state of the project when work stopped",
  "what_was_built": "Bullet list of the most important things that were completed",
  "what_was_blocking": "The specific issue or uncertainty that may have caused the work to stop (or 'No clear blocker identified' if not apparent)",
  "next_action": "One single sentence: the EXACT next thing to do to make progress. Be very specific.",
  "context_summary": "Full markdown briefing (200-400 words) that covers: project overview, completed work, current state, suggested approach for today's session"
}

Return ONLY valid JSON. No markdown fences. No preamble.`
}

export function buildResurrectionUserPrompt(context: ResurrectionContextInput): string {
  return `Help me re-enter this project I haven't touched in ${context.days_dormant} days:

PROJECT: ${context.project_name}
DESCRIPTION: ${context.project_description}
TECH STACK: ${context.tech_stack.join(', ')}

PHASE PROGRESS: ${context.completed_phases.length} of ${context.total_phases} phases complete
${context.completed_phases.length > 0 ? `Completed: ${context.completed_phases.map(p => p.title).join(', ')}` : ''}

ACTIVE PHASE: ${context.active_phase 
  ? `Phase ${context.active_phase.number} — "${context.active_phase.title}"\n${context.active_phase.description}` 
  : 'No active phase'}

WHAT WAS RECENTLY BUILT:
${context.recently_built.length > 0 
  ? context.recently_built.map(p => `- ${p.title}: ${p.output_summary}`).join('\n')
  : 'No logged outputs found'}

LAST COMMIT: ${context.last_commit 
  ? `"${context.last_commit.message}" (${new Date(context.last_commit.committed_at).toLocaleDateString()})` 
  : 'No commits found'}

LAST KNOWN BLOCKER: ${context.last_known_blocker ?? 'None identified'}

UNUSED PROMPTS FROM LAST SESSION:
${context.unused_prompts.length > 0
  ? context.unused_prompts.map(p => `- ${p.title}: ${p.content_preview}`).join('\n')
  : 'None'}

Generate the resurrection briefing.`
}
```

---

# PART 10 — PHASE 6: FINANCIAL TRACKER

## 10.1 The ₹25L / 3-Year Model

This is not a spreadsheet. It is a **live prediction engine** that adjusts in real-time as projects ship and revenue comes in.

The model:

```
INPUT VARIABLES (per project):
  - estimated_mrr_inr: Your estimate of monthly recurring revenue after launch
  - estimated_launch_date: When you think the MVP ships
  - launch_confidence: 0-100 (how confident are you in the launch date?)

COMPUTATION:
  For each project:
    revenue_curve = model_revenue_ramp(mrr, launch_date, months_until_launch)
  
  Global factory revenue = sum of all project revenue curves
  
  Goal: ₹25,00,000 (₹25 Lakhs) cumulative over 3 years from goal_start_date

DISPLAY:
  - Per-project: "₹8,000 MRR × 18 months left = ₹1,44,000 contribution to goal"
  - Global: "Current trajectory hits ₹18.2L by Year 3. Need ₹6.8L more. Ship 2 more projects."
```

## 10.2 Revenue Ramp Model

```typescript
// lib/financial/projector.ts

// Revenue doesn't start at full MRR day 1.
// A typical SaaS ramps over 6-12 months to full MRR.
// This model approximates that ramp.

export function modelRevenueRamp(
  fullMrrInr: number,
  launchDate: Date,
  modelingDate: Date = new Date()
): MonthlyRevenueSeries {
  const months: { date: Date; revenue: number }[] = []
  
  // Generate 36-month projection
  for (let monthOffset = 0; monthOffset < 36; monthOffset++) {
    const month = addMonths(modelingDate, monthOffset)
    
    if (month < launchDate) {
      months.push({ date: month, revenue: 0 })
      continue
    }
    
    const monthsSinceLaunch = differenceInMonths(month, launchDate)
    
    // S-curve ramp: 0 → full MRR over ~12 months
    // Month 1: 10% of MRR, Month 3: 30%, Month 6: 60%, Month 12: 90%, Month 18+: 100%
    const rampFactor = Math.min(1, 1 - Math.exp(-monthsSinceLaunch * 0.18))
    
    months.push({
      date: month,
      revenue: Math.round(fullMrrInr * rampFactor)
    })
  }
  
  return months
}

export function computeGoalProgress(
  projects: Project[],
  projections: FinancialProjection[],
  goalInr: number,
  goalYears: number,
  goalStartDate: Date
): GlobalFinancialSummary {
  
  // Sum all project revenue curves
  const monthlyTotals = new Map<string, number>()
  
  for (const projection of projections.filter(p => p.project_id)) {
    const project = projects.find(p => p.id === projection.project_id)
    if (!project || !projection.estimated_launch_date) continue
    
    const series = modelRevenueRamp(
      projection.estimated_mrr_inr,
      new Date(projection.estimated_launch_date),
      goalStartDate
    )
    
    for (const { date, revenue } of series) {
      const key = formatMonth(date)
      monthlyTotals.set(key, (monthlyTotals.get(key) ?? 0) + revenue)
    }
  }
  
  // Compute cumulative revenue
  let cumulative = 0
  const goalEndDate = addYears(goalStartDate, goalYears)
  const cumulativeSeries: { month: string; cumulative: number; monthly: number }[] = []
  
  for (const [month, monthly] of monthlyTotals.entries()) {
    const monthDate = parseMonth(month)
    if (monthDate > goalEndDate) break
    
    cumulative += monthly
    cumulativeSeries.push({ month, cumulative, monthly })
  }
  
  // When does it hit the goal?
  const hitGoalEntry = cumulativeSeries.find(s => s.cumulative >= goalInr)
  const projectedGoalDate = hitGoalEntry ? parseMonth(hitGoalEntry.month) : null
  
  // Is it on track?
  const onTrack = projectedGoalDate !== null && projectedGoalDate <= goalEndDate
  
  // Gap analysis
  const projectedAtGoalEnd = cumulativeSeries.find(s => {
    const d = parseMonth(s.month)
    return isSameMonth(d, goalEndDate) || d > goalEndDate
  })?.cumulative ?? 0
  
  const gap = goalInr - projectedAtGoalEnd
  
  return {
    total_projected_3yr_revenue: projectedAtGoalEnd,
    goal_inr: goalInr,
    gap_inr: Math.max(0, gap),
    on_track: onTrack,
    projected_goal_hit_date: projectedGoalDate?.toISOString() ?? null,
    monthly_series: cumulativeSeries,
    ship_rate_needed: gap > 0 ? computeShipRateNeeded(gap, goalEndDate) : 0,
  }
}

function computeShipRateNeeded(
  gapInr: number,
  goalEndDate: Date,
  avgMrrPerProject: number = 8000  // ₹8k MRR per project is a reasonable baseline
): number {
  // How many additional projects need to ship to close the gap?
  const monthsRemaining = differenceInMonths(goalEndDate, new Date())
  const avgContribution = avgMrrPerProject * monthsRemaining * 0.5  // 50% ramp adjustment
  return Math.ceil(gapInr / avgContribution)
}
```

---

# PART 11 — PHASE 7: CONTENT ENGINE

## 11.1 Content Trigger Events

Content is generated automatically when meaningful events happen. This is not about posting for posting's sake — it's about converting real developer progress into a public "build in public" narrative.

```typescript
// lib/content/trigger-detector.ts

export type ContentTriggerEvent = {
  type: ContentTrigger
  project: Project
  phase?: Phase
  context: string  // Human-readable trigger context
}

export function detectContentTrigger(
  event: 'phase_advanced' | 'project_shipped' | 'milestone_hit',
  data: { project: Project; phase?: Phase; milestone?: string }
): ContentTriggerEvent | null {
  
  switch (event) {
    case 'phase_advanced':
      if (!data.phase) return null
      return {
        type: 'phase_complete',
        project: data.project,
        phase: data.phase,
        context: `Phase ${data.phase.phase_number} completed: "${data.phase.title}" on ${data.project.name}`
      }
    
    case 'project_shipped':
      return {
        type: 'project_shipped',
        project: data.project,
        context: `MVP shipped: ${data.project.name} — ${data.project.description}`
      }
    
    case 'milestone_hit':
      return {
        type: 'milestone_hit',
        project: data.project,
        context: data.milestone ?? 'Milestone achieved'
      }
    
    default:
      return null
  }
}
```

## 11.2 Content Generation System Prompts

```typescript
// lib/llm/prompts/content.ts

export function buildTwitterThreadPrompt(trigger: ContentTriggerEvent): string {
  return `Generate a Twitter/X thread about a software development milestone. 
This is for a "build in public" account with a faceless tech persona.

TONE: Direct, technical, zero fluff. Like a senior dev sharing genuine progress.
NOT: Motivational, cringe, overly casual. 
NOT: "So excited to share..." or "Grateful for..."

TRIGGER: ${trigger.context}
PROJECT TYPE: ${trigger.project.project_type}
TECH STACK: ${trigger.project.tech_stack.join(', ')}

Generate a thread of 5-8 tweets.

FORMAT — return JSON array of tweet strings:
["Tweet 1 text...", "Tweet 2 text...", ...]

Rules:
- Tweet 1: Hook that states what was built, no clickbait
- Tweets 2-5: Technical details, specific decisions, what was hard
- Tweet 6-7 (optional): Code snippet or architecture insight
- Last tweet: What's next / current project status

Return ONLY the JSON array.`
}

export function buildYouTubeScriptPrompt(trigger: ContentTriggerEvent): string {
  return `Generate a YouTube Shorts script (60 seconds max) about a development milestone.

This is for a faceless "build in public" channel. No face on camera. 
Screen recordings of code, terminal, and browser.

TRIGGER: ${trigger.context}
TECH STACK: ${trigger.project.tech_stack.join(', ')}

FORMAT — return JSON object:
{
  "hook": "First 5 seconds — text that appears on screen",
  "segments": [
    { "timestamp": "0:00", "visuals": "what's on screen", "voiceover": "narration text" }
  ],
  "cta": "Last 5 seconds CTA"
}

Keep it technical. Show real code. No fluff.

Return ONLY the JSON object.`
}
```

---

# PART 12 — PHASE 8: MIDNIGHT MODE

## 12.1 The Midnight Operator Experience

Midnight mode is activated by pressing **⌘+M** (or via the sidebar button). It is a full-screen takeover that suppresses all secondary information and surfaces one — and only one — thing to do right now.

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                               ⌘M exit│
│                                                                      │
│  02:41                                                               │
│  ───────                                                             │
│  Tuesday                                                             │
│                                                                      │
│                                                                      │
│          BUILDFLOW                          Phase 3 of 7             │
│          ─────────────────────────────────────────────────          │
│                                                                      │
│          Auth + DB Layer                                             │
│                                                                      │
│          ┌───────────────────────────────────────────────┐          │
│          │ NEXT PROMPT                              [COPY]│          │
│          │                                               │          │
│          │ "Create the Supabase auth middleware for      │          │
│          │  Next.js App Router. The middleware should   │          │
│          │  check for a valid session on all /app/*     │          │
│          │  routes and redirect to /login if not..."    │          │
│          │                                               │          │
│          │                         Prompt 3 of 8        │          │
│          └───────────────────────────────────────────────┘          │
│                                                                      │
│          [✓ Done, show next]    [⚡ Different project]              │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## 12.2 Focus State Logic

```typescript
// stores/midnight-mode.store.ts

interface MidnightModeState {
  isActive: boolean
  currentProjectId: string | null
  currentPromptId: string | null
  sessionStart: Date | null
  promptsCompleted: number
  
  activate: (projectId?: string) => void
  deactivate: () => void
  markPromptDone: (promptId: string, output?: string) => void
  nextProject: () => void
}

// The midnight mode resolves which project to show based on:
// 1. If a specific project is passed: use that
// 2. Otherwise: highest priority project (health score + next action urgency)
// The "next prompt" shown is the first unused prompt in the current chain
```

---

# PART 13 — LLM ROUTER (IMPLEMENTATION DETAILS)

## 13.1 Provider Implementations

```typescript
// lib/llm/providers/groq.ts

import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function callGroq(
  model: string,
  messages: Array<{ role: string; content: string }>,
  maxTokens: number,
  temperature: number = 0.7
): Promise<{ content: string; tokens_used: number; cost_usd: number }> {
  
  const completion = await groq.chat.completions.create({
    model,
    messages: messages as any,
    max_tokens: maxTokens,
    temperature,
  })
  
  const content = completion.choices[0]?.message?.content ?? ''
  const inputTokens = completion.usage?.prompt_tokens ?? 0
  const outputTokens = completion.usage?.completion_tokens ?? 0
  
  // Groq pricing
  const costPerKInput = model.includes('70b') ? 0.00059 : 0.00005
  const costPerKOutput = model.includes('70b') ? 0.00079 : 0.00008
  const costUsd = (inputTokens / 1000) * costPerKInput + (outputTokens / 1000) * costPerKOutput
  
  return {
    content,
    tokens_used: inputTokens + outputTokens,
    cost_usd: costUsd,
  }
}
```

```typescript
// lib/llm/providers/anthropic.ts

import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function callAnthropic(
  model: string,
  messages: Array<{ role: string; content: string }>,
  maxTokens: number,
  temperature: number = 0.7
): Promise<{ content: string; tokens_used: number; cost_usd: number }> {
  
  // Separate system message from user messages
  const systemMessage = messages.find(m => m.role === 'system')?.content ?? ''
  const userMessages = messages.filter(m => m.role !== 'system')
  
  const response = await anthropic.messages.create({
    model,
    max_tokens: maxTokens,
    temperature,
    system: systemMessage,
    messages: userMessages as any,
  })
  
  const content = response.content[0]?.type === 'text' 
    ? response.content[0].text 
    : ''
  
  const inputTokens = response.usage.input_tokens
  const outputTokens = response.usage.output_tokens
  
  // Claude Sonnet pricing
  const costUsd = (inputTokens / 1000) * 0.003 + (outputTokens / 1000) * 0.015
  
  return {
    content,
    tokens_used: inputTokens + outputTokens,
    cost_usd: costUsd,
  }
}
```

## 13.2 Budget Guard Implementation

```typescript
// lib/llm/budget-guard.ts

export class BudgetGuard {
  private monthlyBudgetInr: number
  private supabase: SupabaseClient
  
  constructor(monthlyBudgetInr: number, supabase: SupabaseClient) {
    this.monthlyBudgetInr = monthlyBudgetInr
    this.supabase = supabase
  }
  
  async getCurrentSpend(): Promise<number> {
    const currentMonth = new Date().toISOString().slice(0, 7)  // "2024-01"
    
    const { data } = await this.supabase
      .from('llm_usage')
      .select('cost_inr')
      .eq('billing_month', currentMonth)
    
    return data?.reduce((sum, row) => sum + row.cost_inr, 0) ?? 0
  }
  
  async getRemainingBudget(): Promise<number> {
    const spent = await this.getCurrentSpend()
    return Math.max(0, this.monthlyBudgetInr - spent)
  }
  
  async canAfford(estimatedCostInr: number): Promise<{
    allowed: boolean
    remaining: number
    wouldLeave: number
  }> {
    const remaining = await this.getRemainingBudget()
    const wouldLeave = remaining - estimatedCostInr
    
    return {
      allowed: wouldLeave >= 0,
      remaining,
      wouldLeave,
    }
  }
  
  async getAlertLevel(): Promise<'normal' | 'warning' | 'critical' | 'exhausted'> {
    const remaining = await this.getRemainingBudget()
    const pct = remaining / this.monthlyBudgetInr
    
    if (pct <= 0) return 'exhausted'
    if (pct <= 0.1) return 'critical'    // < 10% remaining
    if (pct <= 0.25) return 'warning'    // < 25% remaining
    return 'normal'
  }
}
```

---

# PART 14 — BUILD EXECUTION PROMPTS

These are the exact prompts to use to build this system. Each prompt is scoped to one task and can be copy-pasted directly into Claude or Gemini.

## 14.1 Phase 0 — Data Model Build Prompts

---

**PROMPT P0-1: Project Setup**
```
You are building a Next.js 14 (App Router) application called "Build Continuity Engine" — a project management tool for a solo developer running 15+ simultaneous AI-assisted software projects.

Set up the project with this exact configuration:

Framework: Next.js 14 with App Router
Package manager: pnpm
TypeScript: strict mode

Install these dependencies:
- @supabase/supabase-js @supabase/ssr
- @tanstack/react-query @tanstack/react-query-devtools
- zustand
- zod
- react-hook-form @hookform/resolvers
- lucide-react
- recharts
- date-fns
- clsx tailwind-merge

Install shadcn/ui with these components:
button, card, badge, dialog, input, textarea, select, progress, 
tooltip, toast, separator, tabs, label, avatar, dropdown-menu, 
sheet, scroll-area, skeleton

Create the folder structure:
apps/web/
  app/(auth)/
  app/(app)/war-room/
  app/(app)/projects/
  app/api/
  components/war-room/
  components/phases/
  components/prompts/
  components/shared/
  lib/supabase/
  lib/llm/
  lib/github/
  lib/health/
  stores/
  hooks/
  types/

Configure Tailwind with dark mode support (class-based).
Configure the root layout with dark theme as default.
Set up the Supabase client (both browser and server variants using @supabase/ssr).

Do NOT create any page content yet. Only setup.
Show me every file you create with full content.
```

---

**PROMPT P0-2: Supabase Schema**
```
You are setting up the Supabase database schema for a Build Continuity Engine application.

The application manages:
- Projects (15+ concurrent software projects)
- Phases (DAG-structured development phases per project)
- Prompt chains (AI-generated sequences of development prompts)
- Individual prompts (within chains)
- GitHub commits (ingested via webhook)
- Audit results (code verification results)
- Health scores (computed project health)
- Financial projections (₹ MRR estimates)
- Content drafts (Twitter threads, YouTube scripts)
- LLM usage tracking (cost monitoring)
- Resurrection sessions (dead project briefings)

Create the complete Supabase migration file at supabase/migrations/20240101000000_init.sql

This migration must include:
1. All ENUMs
2. All tables with exact column types, constraints, and defaults
3. All indexes
4. Row Level Security enablement
5. All RLS policies (single-user: user can only access their own data)
6. The monthly_llm_spend view

Key business rules to encode:
- Projects have a soft-delete (deleted_at field)
- Health scores are time-series (many per project)
- Phases depend on other phases via UUID array (DAG)
- Financial projections can be global (project_id IS NULL) or per-project
- LLM usage has a billing_month generated column for aggregation

Use UUID primary keys everywhere.
Always include created_at and updated_at timestamps.
[Then paste the exact schema from this architecture document — Part 4.2]
```

---

**PROMPT P0-3: TypeScript Types**
```
Given this Supabase SQL schema:
[paste the schema from P0-2]

Generate the complete TypeScript type definitions that mirror this schema exactly.

Create the file at: apps/web/types/database.ts

Requirements:
- One TypeScript interface for every table
- All ENUMs as TypeScript union types
- Composite types for: WarRoomProject, NextAction, GenerationContext
- All API request/response types
- Export everything

Also create apps/web/lib/supabase/queries/projects.ts with these typed query functions:
- getWarRoomProjects(supabase, filters) → WarRoomProject[]
- getProject(supabase, projectId) → Project
- createProject(supabase, data) → Project
- updateProject(supabase, projectId, data) → Project
- softDeleteProject(supabase, projectId) → void

Use proper TypeScript generics and return types throughout.
No any types. Strict mode compliance.
```

---

## 14.2 Phase 1 — War Room UI Build Prompts

---

**PROMPT P1-1: App Shell**
```
Build the main application shell for a dark-mode developer tool called "Build Continuity Engine."

Create these files:
1. app/(app)/layout.tsx — App shell with sidebar
2. components/shared/Sidebar.tsx — Navigation sidebar

Sidebar navigation items:
- War Room (icon: Crosshair) — primary view, always highlighted
- Factory (icon: Building2) — all projects overview
- Finances (icon: TrendingUp) — financial tracker
- Content (icon: Zap) — content queue
- Settings (icon: Settings)

Midnight mode toggle button at the bottom of sidebar (⌘M shortcut).

Design spec:
- Pure dark background (#0a0a0a)
- Sidebar: narrow (56px collapsed, 220px expanded), collapsible
- Sidebar items: icon + label, active state is a subtle highlight (not bright)
- Font: system monospace for numbers, system sans-serif for text
- The entire application should feel like a terminal/IDE, not a SaaS dashboard

Include keyboard shortcuts:
- ⌘1 = War Room
- ⌘2 = Factory
- ⌘3 = Finances
- ⌘M = Toggle midnight mode

Show me every file with full content.
```

---

**PROMPT P1-2: Project Card Component**
```
Build the ProjectCard component for the War Room view.

This card displays the state of a single software project. It is the most important UI component in the application.

The card must show (in order):
1. Status dot (green=active, amber=stalled, red=dead, blue=shipped) + project name
2. Project type badge + "Phase X of Y" 
3. Health bar: 0-100 filled bar (red<40, amber<70, green>=70) + score number
4. Either: current phase title (if healthy) OR blocker description (if has_blocker, in amber)
5. Last activity time (relative: "4h ago", "3 days ago")
6. Single CTA button (the next action — type and label come from props)

The card should have different visual treatments:
- Active: standard dark card with green status dot
- Stalled: slight amber tint on left border
- Dead: desaturated, ghosted appearance with red "DEAD" label
- Shipped: blue accent, success state

Props interface:
interface ProjectCardProps {
  project: WarRoomProject  // Use the full type from types/database.ts
  onAction: (action: NextAction) => void
  isLoading?: boolean
}

The CTA button should:
- For 'generate_prompts': purple/violet accent (it's the key action)
- For 'run_prompt': green accent
- For 'fix_blocker': amber accent
- For 'resurrect': red/coral accent with ⚡ icon
- For 'link_github': gray/neutral

Include a skeleton loading variant.
No external libraries except shadcn/ui and lucide-react.
Full TypeScript. No any types.
```

---

**PROMPT P1-3: War Room Grid Page**
```
Build the War Room main page at app/(app)/war-room/page.tsx

This is a React Server Component. It:
1. Fetches all projects for the current user using getWarRoomProjects()
2. Computes factory-level stats (total, active, stalled, dead, shipped, avg health)
3. Passes projects to client components for rendering

Also create:
- WarRoomGrid.tsx (server component) — the grid of ProjectCard components
- WarRoomHeader.tsx (client component) — factory health summary + filter tabs
- WarRoomFilters.tsx (client component) — filter + sort controls

Filter options: All | Active | Stalled | Dead | Shipped
Sort options: Health Score | Last Activity | Created Date | Name

The header should show:
"FACTORY STATUS" — then a row of 4 stat pills:
● Active: 4  ⚠ Stalled: 3  ☠ Dead: 2  ✓ Shipped: 6
And: Factory Health: 73/100

Grid layout: 
- 3 columns on desktop, 2 on tablet, 1 on mobile
- Cards sorted by health score (lowest first — they need attention most)
- Dead projects at the bottom by default

Empty state: If no projects exist yet, show a centered card with:
"No projects in the factory yet. Add your first project to get started."
with a "Add Project" button

Implement proper URL-based filtering (search params) so filters persist on refresh.
Full TypeScript. Server components where possible.
```

---

**PROMPT P1-4: Project Creation Wizard**
```
Build a new project creation flow at app/(app)/projects/new/page.tsx

This is a multi-step wizard (not a long form):

STEP 1 — Identity
- Project name (text input)
- Project type (card selector: SaaS Web, Mobile App, AI Agent, API Backend, Chrome Extension, Content Tool)
- Description (textarea, 2-3 sentences)

STEP 2 — Tech Stack
- Visual badge selector for common technologies:
  Frontend: Next.js, React, Vue, Svelte, Vanilla JS
  Backend: Node.js, Python, Go, Ruby
  Database: Supabase, PlanetScale, MongoDB, Postgres
  Deployment: Vercel, Railway, Render, AWS, GCP
  AI/LLM: OpenAI, Anthropic, Groq, Gemini
- Plus a free-text input to add custom items
- Selected items show as removable badges

STEP 3 — Financial Goal
- Estimated MRR after launch (INR number input with ₹ prefix)
- Estimated launch date (date picker — optional)
- MVP description (textarea — "What does done look like?")

STEP 4 — Phase Setup (optional, can skip)
- Quick option: "Generate phases with AI" (button)
- Manual option: "I'll set up phases later"
- If AI generation: show a loading state, call POST /api/phases/generate

Upon completion: redirect to the new project's /phases page.

Design: Clean, focused step-by-step. Progress indicator at top.
Show which step you're on. Can go back. Don't lose data between steps.

Full TypeScript. Form validation with Zod.
```

---

## 14.3 Phase 2 — Sub-Prompt Generator Build Prompts

---

**PROMPT P2-1: Prompt Chain List View**
```
Build the Prompt Vault view for a project at app/(app)/projects/[projectId]/prompts/page.tsx

This page shows all prompt chains for a project, ordered by creation date (newest first).

For each chain, show a ChainCard with:
- Chain title and description
- Progress: "5 of 8 prompts completed"
- Progress bar (filled based on completed/total)
- Status badge (draft/active/completed/archived)
- "Generated by: Claude/Gemini/etc." label
- Creation date
- Click to expand: shows all prompts in the chain

When a chain is expanded, show each prompt as a PromptItem:
- Order number + title
- Status badge (unused/copied/used/output_logged) with different colors
- Copy button (copies content to clipboard, marks as 'copied')
- The prompt content (collapsible, shows first 3 lines by default)
- If output_logged: show output_summary with checkmark

Above the chain list: a prominent "Generate New Chain" button that opens a modal.

The modal (GenerateChainModal) should have:
- Phase selector (dropdown of project phases)
- "Additional instructions" textarea (optional)
- "Architecture notes" textarea (optional)  
- Number of prompts slider (3-15, default 8)
- "Generate" button (shows loading state during generation)

When generation completes, animate the new chain into the list at the top.

Full TypeScript. Use SWR or TanStack Query for data fetching.
Handle loading and error states.
```

---

**PROMPT P2-2: Generate Chain API Route**
```
Build the prompt chain generation API route at app/api/prompt-chains/generate/route.ts

This route:
1. Authenticates the user via Supabase
2. Validates the request body using Zod
3. Assembles the generation context by querying DB for:
   - Project details (name, description, tech stack)
   - All phases (to understand what's complete)
   - Recent prompt chains (to avoid duplicates)
   - Recent logged prompt outputs (what was actually built)
4. Calls the LLM router to generate prompts
5. Parses the JSON response from LLM
6. Saves the prompt chain and all prompts to DB
7. Links to phase if phase_id provided
8. Logs LLM usage
9. Returns the full chain with prompts

Also build:
- lib/llm/router.ts (the full LLM router class)
- lib/llm/providers/groq.ts (Groq API integration)
- lib/llm/prompts/prompt-generator.ts (system and user prompts)
- lib/resurrection/context-assembler.ts (context assembly logic)
- lib/llm/cost-tracker.ts (log usage to DB)

The LLM router must:
- Default to Groq Llama-3 70B for prompt generation
- Fall back to Gemini 1.5 Pro if Groq fails
- Fall back to Claude Sonnet if both fail
- Track cost per call
- Enforce budget guard (read from user_preferences.monthly_llm_budget_inr)

Error handling:
- If LLM returns invalid JSON: retry once with explicit instruction to fix JSON
- If all providers fail: return 503 with clear error message
- If budget exceeded: return 429 with remaining budget info

Full TypeScript. Proper error handling. Log everything.
```

---

# PART 15 — ENVIRONMENT VARIABLES

```bash
# .env.local.example
# Copy to .env.local and fill in your values

# ========================================
# SUPABASE
# ========================================
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # SERVER ONLY

# ========================================
# LLM PROVIDERS
# ========================================
GROQ_API_KEY=gsk_...
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GOOGLE_AI_API_KEY=AIza...

# ========================================
# GITHUB APP
# ========================================
GITHUB_APP_ID=12345
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n..."
GITHUB_WEBHOOK_SECRET=your-webhook-secret
GITHUB_CLIENT_ID=Iv1.abc123
GITHUB_CLIENT_SECRET=abc123

# ========================================
# WEBHOOK SECURITY
# ========================================
SVIX_SECRET=whsec_...  # From Svix dashboard

# ========================================
# QUEUE (Upstash Redis)
# ========================================
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token

# ========================================
# APPLICATION
# ========================================
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your-secret-32-chars-minimum
NODE_ENV=development

# ========================================
# FINANCIAL SETTINGS (can be set in app)
# ========================================
DEFAULT_FINANCIAL_GOAL_INR=2500000
DEFAULT_FINANCIAL_GOAL_YEARS=3
DEFAULT_LLM_BUDGET_INR=5000
USD_TO_INR_RATE=83.5
```

---

# PART 16 — DEPLOYMENT STRATEGY

## 16.1 Vercel Deployment

```
Production deployment target: Vercel
  - Automatic deploys on push to main
  - Preview deployments on PRs
  - Environment variables set in Vercel dashboard

Vercel configuration (vercel.json):
{
  "functions": {
    "app/api/webhooks/github/route.ts": {
      "maxDuration": 10  // Webhooks need fast response
    },
    "app/api/prompt-chains/generate/route.ts": {
      "maxDuration": 30  // LLM calls can take up to 30s
    },
    "app/api/projects/*/resurrect/route.ts": {
      "maxDuration": 60  // Resurrection is expensive
    }
  }
}

Important: Workers (BullMQ) cannot run on Vercel's serverless infrastructure.
Option A: Run workers on Railway (recommended — always-on, cheap)
Option B: Use Vercel Cron Jobs to poll the queue
Option C: Use Supabase Edge Functions for lightweight queue processing

Recommendation: Railway for workers ($5/month, always-on Node.js process)
```

## 16.2 Worker Deployment (Railway)

```dockerfile
# workers/Dockerfile
FROM node:20-alpine

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

COPY . .
RUN pnpm build

CMD ["node", "dist/index.js"]
```

---

# PART 17 — CRITICAL DECISIONS LOG

| Decision | Options Considered | Choice Made | Reason |
|---|---|---|---|
| Vector DB for blueprints | Pinecone, pgvector, no vector DB | No vector DB (Phase 1) | Blueprints are generated on-demand, not pre-stored. DAG is better modeled as JSONB. |
| Auth strategy | NextAuth, Supabase Auth, Clerk | Supabase Auth | Already in stack. Magic link = perfect for solo operator (no password to forget) |
| LLM default tier | Always GPT-4o, Groq-first, rule-based default | Rule-based → Groq | ₹5k/month budget demands cost discipline. 60%+ of verifications can skip LLM entirely. |
| GitHub integration method | OAuth, GitHub App, Manual entry | GitHub App | 15+ repos require centralized management. OAuth is per-repo hell. |
| Job queue | Custom scheduler, BullMQ, Vercel Cron | BullMQ + Upstash | Production-grade retry logic, dead-letter queues, priority levels. 2 hours to set up vs 3 months to build. |
| Frontend state | Redux, Jotai, Zustand, TanStack | Zustand (client) + TanStack Query (server) | Zustand for UI state (filter, midnight mode), TanStack for server cache. Clean separation. |
| Phase DAG storage | Neo4j, dedicated graph DB, JSONB arrays | JSONB array in Postgres | 7 phases max per project. Full graph DB for 7 nodes is massive over-engineering. JSONB array + validator function is sufficient. |
| MVP gate | GitHub sync required, manual entry OK | Manual entry is MVP | Context blindness is the problem, not commit tracking. Immediate value on day one. |
| Content engine mode | Fully auto, AI draft + review, on-demand | AI draft + review | Auto-publishing is high-risk for brand. Draft + review is 10% of the overhead with 90% of the benefit. |
| Dashboard design | Kanban, Gantt, Status table, Card grid | Card grid (War Room) | Midnight operator mental model. Cards surface the one action per project. Kanban requires too much scanning. |

---

# APPENDIX A — IMMEDIATE FIRST SESSION PLAN

When you sit down to start building this system, here is the exact sequence:

**Day 1 (2-3 hours)**
1. Run `pnpm create next-app@latest build-continuity-engine --typescript --tailwind --app`
2. Run P0-1 prompt (project setup)
3. Create Supabase project at supabase.com
4. Run P0-2 prompt (schema) → apply migration via Supabase CLI
5. Run P0-3 prompt (TypeScript types)

**Day 2 (3-4 hours)**
1. Run P1-1 prompt (app shell + sidebar)
2. Run P1-2 prompt (ProjectCard component)
3. Manually enter 3-4 of your 15 projects to test the war room

**Day 3 (2-3 hours)**
1. Run P1-3 prompt (War Room grid page)
2. Run P1-4 prompt (Project creation wizard)
3. Enter all 15 projects

**Day 4 (4-5 hours)**
1. Run P2-1 prompt (Prompt Vault UI)
2. Run P2-2 prompt (Generation API route)
3. Test generation with your first real project

**Total: ~12-15 hours to a working system that solves your core problem.**

---

# APPENDIX B — PROMPT CHAIN TEMPLATES BY PROJECT TYPE

## SaaS Web App (Next.js + Supabase)

Phase 1 chain template (8 prompts):
1. Database schema design
2. Supabase migration + RLS policies
3. Authentication setup (Supabase Auth + middleware)
4. Core data models + CRUD API routes
5. Main layout + navigation shell
6. Primary feature UI (the core value)
7. Payment integration (Stripe) or auth gates
8. Deployment configuration + environment setup

## AI Agent

Phase 1 chain template (8 prompts):
1. Agent architecture design
2. Tool definitions + function signatures
3. System prompt engineering
4. Tool implementation (file operations, API calls, etc.)
5. Agent loop + memory management
6. Input/output interface (CLI or web)
7. Error handling + rate limiting
8. Testing + evaluation framework

## Chrome Extension

Phase 1 chain template (6 prompts):
1. Manifest V3 setup + permissions
2. Background service worker
3. Content script + DOM interaction
4. Popup UI component
5. Storage API + state management
6. Build configuration + packaging

---

*End of Build Continuity Engine — Master Architecture Document v1.0*
*Generated: Phase 0 complete. Ready for execution.*
*Total estimated build time: 15-20 development sessions*
*North Star: Under 60 seconds from "sit down" to "first prompt executing"*
