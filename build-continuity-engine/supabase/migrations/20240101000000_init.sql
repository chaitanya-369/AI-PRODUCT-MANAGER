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

-- Establish foreign key constraint for phases.current_prompt_chain_id
ALTER TABLE phases ADD CONSTRAINT fk_phases_current_prompt_chain 
  FOREIGN KEY (current_prompt_chain_id) REFERENCES prompt_chains(id) ON DELETE SET NULL;

CREATE INDEX idx_phases_current_prompt_chain_id ON phases(current_prompt_chain_id);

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
