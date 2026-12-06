// Connects the official MCP TypeScript SDK client to a running Worker and calls a tool.
// Usage: npm run dev (in another terminal), then: npm run smoke:mcp [-- http://localhost:8787/mcp]
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const url = new URL(process.argv[2] ?? 'http://localhost:8787/mcp');
const client = new Client({ name: 'openature-smoke', version: '0.0.1' });
await client.connect(new StreamableHTTPClientTransport(url));
const { tools } = await client.listTools();
console.log('tools:', tools.map((t) => t.name).join(', '));
const res = await client.callTool({ name: 'search', arguments: { query: 'solar', limit: 3 } });
const data = res.structuredContent ?? JSON.parse(res.content[0].text);
for (const r of data.results) console.log(`- ${r.name} (${r.pillar}) ${r.url}`);
await client.close();
if (!tools.length) process.exit(1);
