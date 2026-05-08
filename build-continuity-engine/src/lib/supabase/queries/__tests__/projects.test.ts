import { getProjectBySlug } from '../projects';
import { createClient } from '../../server';

jest.mock('../../server', () => ({
  createClient: jest.fn(),
}));

describe('getProjectBySlug error handling', () => {
  it('returns null when error code is PGRST116', async () => {
    const mockSupabase = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      is: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({
        data: null,
        error: { code: 'PGRST116' },
      }),
    };
    (createClient as jest.Mock).mockResolvedValue(mockSupabase);

    const result = await getProjectBySlug('test-slug');
    expect(result).toBeNull();
  });

  it('throws an error for other error codes', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const mockSupabase = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      is: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({
        data: null,
        error: { code: 'OTHER_ERROR' },
      }),
    };
    (createClient as jest.Mock).mockResolvedValue(mockSupabase);

    await expect(getProjectBySlug('test-slug')).rejects.toThrow('Failed to fetch project');
    expect(consoleSpy).toHaveBeenCalledWith('Error fetching project:', { code: 'OTHER_ERROR' });
    consoleSpy.mockRestore();
  });
});
