import { describe, expect, it } from 'vitest';
import { claudeCodeLine, clientConfig } from './mcp';

const COMMAND = ['C:\\Program Files\\Narcisse\\python.exe', '-m', 'narcisse', 'mcp', '--real'];

describe('claudeCodeLine', () => {
  it('quotes the paths that hold a space', () => {
    expect(claudeCodeLine(COMMAND)).toBe(
      'claude mcp add --scope user narcisse -- "C:\\Program Files\\Narcisse\\python.exe" -m narcisse mcp --real',
    );
  });

  it('leaves plain arguments alone', () => {
    expect(claudeCodeLine(['/usr/bin/python3', '-m', 'narcisse', 'mcp', '--demo'])).toBe(
      'claude mcp add --scope user narcisse -- /usr/bin/python3 -m narcisse mcp --demo',
    );
  });
});

describe('clientConfig', () => {
  it('splits the executable from its arguments', () => {
    expect(JSON.parse(clientConfig(COMMAND))).toEqual({
      mcpServers: {
        narcisse: {
          command: 'C:\\Program Files\\Narcisse\\python.exe',
          args: ['-m', 'narcisse', 'mcp', '--real'],
        },
      },
    });
  });
});
