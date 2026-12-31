export function appUrl(): string {
  return (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function mcpUrl(): string {
  return `${appUrl()}/api/mcp`;
}
