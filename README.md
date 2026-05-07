# AI Product Manager - Build Continuity Engine

Welcome to the **Build Continuity Engine**—a system whose singular obsession is answering one question at midnight when you sit down exhausted in front of 15 half-built products: *"What do I build next, on which project, and exactly how do I prompt my AI to build it?"*

This is not a project manager. It is not a Kanban board. It is not a sprint tracker. This is a **context exteriorization engine** designed to solve context evaporation in AI-native development workflows.

## The Core Philosophy

When building with AI, prompt chains are the actual unit of work. The "architecture files" for your projects are not documentation; they are executable instructions for AI systems. The engine takes the context that currently lives in your head and in disposable chat windows, and stores it in a structured, queryable, reconstructable form.

### Five Core Insights
1. **The Midnight Operator**: Cognitive load is minimal. Decision fatigue is high. The UI must make the right next action obvious without requiring interpretation.
2. **Prompts Are The Product**: The system treats prompts as first-class citizens: versioned, sequenced, logged, and continuable.
3. **LLMs Are Expensive. Rules Are Free**: Do everything without an LLM first. LLMs are called only when rule-based systems provably cannot make the decision.
4. **Day One Utility**: The system must provide immediate value through manual context entry and the sub-prompt generator, before any integrations are configured.
5. **Dead Projects Are Revenue**: The Resurrection Engine is a portfolio reactivation tool. Every dead project is an option with positive expected value.

## System Architecture

The Build Continuity Engine is composed of eight distinct engines, each independently deployable with a single responsibility:

| Engine | Responsibility |
|--------|---------------|
| **War Room Engine** | Real-time project state visualization |
| **Prompt Generator Engine** | AI-powered next-step prompt chain generation |
| **GitHub Sync Engine** | Commit ingestion and repository linking |
| **Auditor Engine** | Two-pass code verification |
| **DAG Engine** | Phase dependency enforcement |
| **Resurrection Engine** | Dead project context reconstruction |
| **Financial Engine** | Trajectory modeling and goal tracking |
| **Content Engine** | Build-in-public content generation |

### Tech Stack
- **Frontend**: Next.js 14 (App Router), shadcn/ui, Tailwind CSS, Zustand, TanStack Query
- **Backend**: Node.js 20 (via Next.js Route Handlers), BullMQ, Upstash Redis
- **Database**: Supabase (Postgres 15, pgvector, Auth, Storage, Realtime)
- **Intelligence**: Rule-based tier, Local Ollama, Groq (Llama-3), Anthropic (Claude), OpenAI (GPT-4o)

## Project Structure

- `build-continuity-engine/`: The core Next.js application containing the War Room UI, Prompt Vault, and backend API routes.
- `master_architecture.md`: The complete execution blueprint and architectural specification.
- `graphify-out/`: Automated codebase dependency mapping output (via Graphify).
- `*.py`: Supporting integration scripts for various AI platforms (Claude, Nova).

## Getting Started

To run the Build Continuity Engine locally:

1. Navigate to the `build-continuity-engine` directory.
2. Install dependencies using `pnpm install` (or `npm install`).
3. Set up your `.env.local` based on `.env.local.example` (ensure Supabase and Upstash credentials are provided).
4. Run the development server: `pnpm dev`.

For full documentation and architectural deep-dives, please refer to the `master_architecture.md` file.
