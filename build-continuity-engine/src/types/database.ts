export type ProjectStatus = 'active' | 'stalled' | 'dead' | 'shipped' | 'archived' | 'deleted';
export type ProjectType = 'saas_web' | 'mobile' | 'ai_agent' | 'api_backend' | 'chrome_extension' | 'content_tool' | 'other';
export type PhaseStatus = 'locked' | 'unlocked' | 'active' | 'complete' | 'skipped';
export type ChainGenerationSource = 'claude' | 'gemini' | 'openai' | 'manual' | 'continuation';
export type ChainStatus = 'draft' | 'active' | 'completed' | 'archived';
export type PromptStatus = 'unused' | 'copied' | 'used' | 'output_logged';
export type PromptType = 'setup' | 'schema' | 'api' | 'ui' | 'auth' | 'integration' | 'test' | 'refactor' | 'debug' | 'review' | 'documentation' | 'deployment' | 'general';
export type AuditResultStatus = 'pass' | 'fail' | 'partial' | 'needs_human_review' | 'skipped';
export type AuditPassType = 'structural' | 'semantic';
export type ContentType = 'twitter_thread' | 'youtube_script' | 'instagram_caption' | 'linkedin_post';
export type ContentTrigger = 'phase_complete' | 'project_shipped' | 'milestone_hit' | 'manual';
export type ContentDraftStatus = 'pending_review' | 'approved' | 'rejected' | 'published';
export type LLMUsagePurpose = 'code_audit_semantic' | 'prompt_generation' | 'resurrection_briefing' | 'content_generation' | 'phase_summarization' | 'other';
export type ResurrectionStatus = 'generating' | 'ready' | 'dismissed';

export interface UserPreferences {
  id: string;
  user_id: string;
  financial_goal_inr: number;
  financial_goal_years: number;
  financial_goal_start_date: string;
  preferred_llm_tier: number;
  monthly_llm_budget_inr: number;
  default_view: 'war-room' | 'factory' | 'midnight';
  midnight_mode_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  description: string | null;
  project_type: ProjectType;
  tech_stack: string[];
  status: ProjectStatus;
  github_repo_url: string | null;
  github_repo_id: number | null;
  github_default_branch: string | null;
  github_webhook_id: number | null;
  current_phase_number: number | null;
  total_phases: number | null;
  health_score: number | null;
  last_commit_at: string | null;
  last_activity_at: string | null;
  has_blocker: boolean;
  blocker_description: string | null;
  mvp_description: string | null;
  mvp_shipped_at: string | null;
  estimated_mrr_inr: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Phase {
  id: string;
  project_id: string;
  phase_number: number;
  title: string;
  description: string | null;
  status: PhaseStatus;
  depends_on: string[];
  completion_criteria: {
    required_files: string[];
    required_keywords: string[];
    description: string;
    verification_type: 'rule_based' | 'semantic' | 'manual';
  };
  estimated_days: number | null;
  started_at: string | null;
  completed_at: string | null;
  current_prompt_chain_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface PromptChain {
  id: string;
  project_id: string;
  phase_id: string | null;
  title: string;
  description: string | null;
  generated_by: ChainGenerationSource;
  generation_context: Record<string, unknown> | null;
  status: ChainStatus;
  prompt_count: number;
  completed_count: number;
  parent_chain_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Prompt {
  id: string;
  chain_id: string;
  project_id: string;
  order_index: number;
  title: string;
  prompt_type: PromptType;
  content: string;
  context_notes: string | null;
  expected_output: string | null;
  status: PromptStatus;
  copied_at: string | null;
  used_at: string | null;
  output_summary: string | null;
  output_full: string | null;
  output_logged_at: string | null;
  used_with_model: string | null;
  created_at: string;
  updated_at: string;
}

export interface Commit {
  id: string;
  project_id: string;
  sha: string;
  short_sha: string;
  message: string;
  author_name: string | null;
  author_email: string | null;
  committed_at: string;
  files_changed: string[];
  files_added: string[];
  files_deleted: string[];
  additions: number;
  deletions: number;
  raw_payload: Record<string, unknown> | null;
  created_at: string;
}

export interface AuditResult {
  id: string;
  project_id: string;
  phase_id: string;
  commit_id: string | null;
  pass_type: AuditPassType;
  status: AuditResultStatus;
  criteria_results: Array<{ criterion: string; met: boolean; evidence: string }>;
  llm_model_used: string | null;
  llm_tokens_used: number | null;
  llm_cost_usd: number | null;
  llm_response: string | null;
  duration_ms: number | null;
  created_at: string;
}

export interface HealthScore {
  id: string;
  project_id: string;
  score: number;
  commit_velocity_score: number;
  phase_progress_score: number;
  recency_score: number;
  blocker_score: number;
  prompt_chain_score: number;
  commits_last_7_days: number;
  commits_prev_7_days: number;
  days_since_last_activity: number;
  phases_complete: number;
  phases_total: number;
  blocker_age_days: number | null;
  computed_at: string;
}

export interface FinancialProjection {
  id: string;
  project_id: string | null;
  estimated_mrr_inr: number;
  estimated_launch_date: string | null;
  launch_confidence: number | null;
  projected_year1_revenue: number | null;
  projected_year2_revenue: number | null;
  projected_year3_revenue: number | null;
  cumulative_3year_revenue: number | null;
  goal_contribution_pct: number | null;
  on_track: boolean | null;
  notes: string | null;
  computed_at: string;
  updated_at: string;
}

export interface ContentDraft {
  id: string;
  project_id: string;
  trigger_type: ContentTrigger;
  trigger_context: string | null;
  content_type: ContentType;
  title: string | null;
  content: string;
  generated_by: string;
  llm_tokens_used: number | null;
  llm_cost_usd: number | null;
  status: ContentDraftStatus;
  reviewer_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LLMUsage {
  id: string;
  project_id: string | null;
  provider: string;
  model: string;
  purpose: LLMUsagePurpose;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  cost_usd: number;
  cost_inr: number;
  latency_ms: number | null;
  billing_month: string;
  created_at: string;
}

export interface ResurrectionSession {
  id: string;
  project_id: string;
  status: ResurrectionStatus;
  where_you_left_off: string | null;
  what_was_blocking: string | null;
  what_was_built: string | null;
  next_action: string | null;
  context_summary: string | null;
  continuation_chain_id: string | null;
  llm_model_used: string | null;
  llm_tokens_used: number | null;
  llm_cost_usd: number | null;
  context_input: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}
