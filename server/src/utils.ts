export function formatGreeting(name?: string): string {
  if (!name || name.trim() === '') {
    return 'Hello! Welcome to the app.';
  }
  return `Hello, ${name.trim()}! Welcome to the app.`;
}
