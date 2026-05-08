import { cn } from '../utils';

describe('cn utility function', () => {
  it('should merge basic classes', () => {
    expect(cn('class1', 'class2')).toBe('class1 class2');
  });

  it('should handle tailwind conflict resolution', () => {
    // twMerge should resolve this to py-4
    expect(cn('py-2', 'py-4')).toBe('py-4');
  });

  it('should handle conditional classes (objects)', () => {
    expect(cn('class1', { class2: true, class3: false })).toBe('class1 class2');
  });

  it('should handle arrays of classes', () => {
    expect(cn(['class1', 'class2'])).toBe('class1 class2');
  });

  it('should handle falsy values', () => {
    expect(cn('class1', null, undefined, false, 0, '')).toBe('class1');
  });

  it('should handle large number of arguments', () => {
    const largeInput = Array.from({ length: 10000 }, (_, i) => `class${i}`);
    const result = cn(...largeInput);
    expect(typeof result).toBe('string');
    expect(result.includes('class0')).toBe(true);
    expect(result.includes('class9999')).toBe(true);
    // Since there are no tailwind conflicts in this generic array, it should be the length of all characters
    // But testing the length is sufficient to verify it didn't fail
  });

  it('should handle a large array of inputs correctly', () => {
    const largeInput = Array.from({ length: 10000 }, (_, i) => `class${i}`);
    const result = cn(largeInput);
    expect(typeof result).toBe('string');
    expect(result.includes('class0')).toBe(true);
    expect(result.includes('class9999')).toBe(true);
  });
});
