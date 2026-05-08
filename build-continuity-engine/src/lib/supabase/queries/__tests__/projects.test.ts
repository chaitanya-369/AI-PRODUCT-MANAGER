import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createProject } from '../projects';
import { createClient } from '../../server';
import type { Mock } from 'vitest';

// Mock the server module that exports createClient
vi.mock('../../server', () => ({
  createClient: vi.fn(),
}));

describe('createProject', () => {
  let mockSupabase: {
    auth: { getUser: Mock };
    from: Mock;
  };
  let mockQueryBuilder: {
    insert: Mock;
    select: Mock;
    single: Mock;
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockQueryBuilder = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    };

    mockSupabase = {
      auth: {
        getUser: vi.fn(),
      },
      from: vi.fn(() => mockQueryBuilder),
    };

    (createClient as Mock).mockResolvedValue(mockSupabase);

    // Silence console.error to keep test output clean during expected errors
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('Unauthenticated state', () => {
    it('throws an Unauthorized error when auth.getUser returns an error', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: null, error: new Error('Auth error') });

      await expect(createProject({ name: 'Test Project' })).rejects.toThrow('Unauthorized');
      expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    it('throws an Unauthorized error when userData.user is missing', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null });

      await expect(createProject({ name: 'Test Project' })).rejects.toThrow('Unauthorized');
      expect(mockSupabase.from).not.toHaveBeenCalled();
    });
  });

  describe('Authenticated state - Success', () => {
    it('creates a project successfully and injects the user_id', async () => {
      const mockUserId = 'user-123';
      const mockProjectData = { name: 'New Project', description: 'Test' };
      const expectedReturnedProject = { id: 'proj-1', ...mockProjectData, user_id: mockUserId };

      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: mockUserId } },
        error: null
      });

      mockQueryBuilder.single.mockResolvedValue({
        data: expectedReturnedProject,
        error: null
      });

      const result = await createProject(mockProjectData);

      expect(result).toEqual(expectedReturnedProject);

      expect(mockSupabase.from).toHaveBeenCalledWith('projects');
      expect(mockQueryBuilder.insert).toHaveBeenCalledWith({
        ...mockProjectData,
        user_id: mockUserId
      });
      expect(mockQueryBuilder.select).toHaveBeenCalled();
      expect(mockQueryBuilder.single).toHaveBeenCalled();
    });
  });

  describe('Authenticated state - Error', () => {
    it('throws a Failed to create project error when database insertion fails', async () => {
      const mockUserId = 'user-123';
      const mockProjectData = { name: 'New Project' };

      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { id: mockUserId } },
        error: null
      });

      mockQueryBuilder.single.mockResolvedValue({
        data: null,
        error: new Error('Database Error')
      });

      await expect(createProject(mockProjectData)).rejects.toThrow('Failed to create project');

      expect(console.error).toHaveBeenCalledWith('Error creating project:', expect.any(Error));
    });
  });
});
