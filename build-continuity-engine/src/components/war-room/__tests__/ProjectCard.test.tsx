import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ProjectCard } from '../ProjectCard'
import { Project } from '@/types/database'

const mockProject: Project = {
  id: '1',
  user_id: 'user1',
  name: 'Test Project',
  slug: 'test-project',
  description: 'This is a test project',
  project_type: 'saas_web',
  tech_stack: ['React', 'TypeScript', 'Tailwind'],
  status: 'active',
  github_repo_url: null,
  github_repo_id: null,
  github_default_branch: null,
  github_webhook_id: null,
  current_phase_number: 1,
  total_phases: 5,
  health_score: 85,
  last_commit_at: null,
  last_activity_at: new Date().toISOString(),
  has_blocker: false,
  blocker_description: null,
  mvp_description: null,
  mvp_shipped_at: null,
  estimated_mrr_inr: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  deleted_at: null,
}

describe('ProjectCard', () => {
  it('renders project details correctly', () => {
    render(<ProjectCard project={mockProject} />)

    expect(screen.getByText('Test Project')).toBeInTheDocument()
    expect(screen.getByText('This is a test project')).toBeInTheDocument()
    expect(screen.getByText('active')).toBeInTheDocument()

    // Check progress
    expect(screen.getByText('Phase 1 of 5')).toBeInTheDocument()
    expect(screen.getByText('20%')).toBeInTheDocument()

    // Check tech stack tags
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
    expect(screen.getByText('Tailwind')).toBeInTheDocument()

    // Check health score
    expect(screen.getByText('Health: 85')).toBeInTheDocument()
  })

  it('handles missing description gracefully', () => {
    const projectWithoutDesc = { ...mockProject, description: null }
    render(<ProjectCard project={projectWithoutDesc} />)

    expect(screen.getByText('No description provided.')).toBeInTheDocument()
  })

  it('displays blocker information when present', () => {
    const blockedProject = {
      ...mockProject,
      has_blocker: true,
      blocker_description: 'API is down'
    }
    render(<ProjectCard project={blockedProject} />)

    expect(screen.getByText('Blocked:')).toBeInTheDocument()
    expect(screen.getByText(/API is down/)).toBeInTheDocument()
  })

  it('displays "No recent activity" when last_activity_at is null', () => {
    const inactiveProject = { ...mockProject, last_activity_at: null }
    render(<ProjectCard project={inactiveProject} />)

    expect(screen.getByText('No recent activity')).toBeInTheDocument()
  })

  it('renders correctly with more than 3 tech stack items', () => {
    const projectWithManyTechs = {
      ...mockProject,
      tech_stack: ['React', 'TypeScript', 'Tailwind', 'Postgres', 'Redis']
    }
    render(<ProjectCard project={projectWithManyTechs} />)

    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
    expect(screen.getByText('Tailwind')).toBeInTheDocument()
    expect(screen.getByText('+2')).toBeInTheDocument()
    expect(screen.queryByText('Postgres')).not.toBeInTheDocument()
  })
})
