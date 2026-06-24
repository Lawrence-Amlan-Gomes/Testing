import { formatGreeting } from '../utils';

describe('formatGreeting', () => {
  it('returns default greeting when no name given', () => {
    const result = formatGreeting();
    expect(result).toBe('Hello! Welcome to the app.');
  });

  it('includes the name in the greeting when name is provided', () => {
    const result = formatGreeting('Lawrence');
    expect(result).toBe('Hello, Lawrence! Welcome to the app.');
  });

  it('trims whitespace from the name', () => {
    const result = formatGreeting('  Lawrence  ');
    expect(result).toBe('Hello, Lawrence! Welcome to the app.');
  });

  it('returns default greeting when name is empty string', () => {
    const result = formatGreeting('');
    expect(result).toBe('Hello! Welcome to the app.');
  });

  it('returns default greeting when name is only whitespace', () => {
    const result = formatGreeting('   ');
    expect(result).toBe('Hello! Welcome to the app.');
  });
});
