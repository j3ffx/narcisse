// How an MCP client is told to start `narcisse mcp`. Pure functions, tested in mcp.test.ts.

/** One argument as a shell reads it: quoted when it holds a space or a quote. */
function quoted(arg: string): string {
  return /[\s"]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg;
}

/** The line that adds Narcisse to Claude Code (for this user, every folder). */
export function claudeCodeLine(command: string[]): string {
  return ['claude', 'mcp', 'add', '--scope', 'user', 'narcisse', '--', ...command]
    .map(quoted)
    .join(' ');
}

/** The entry most MCP clients read from their JSON configuration. */
export function clientConfig(command: string[]): string {
  const [executable = '', ...args] = command;
  return JSON.stringify({ mcpServers: { narcisse: { command: executable, args } } }, null, 2);
}
