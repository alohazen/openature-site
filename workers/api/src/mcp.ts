// MCP server at /mcp, Streamable HTTP transport, stateless: every POST carries one JSON-RPC message
// (or a batch) and gets a plain JSON answer. No sessions, no SSE stream, no Durable Objects, so it runs
// on the Workers free plan with zero extra dependencies. Read-only: it only exposes public data.

import { type Env, HttpError, clampInt, site } from './lib';
import { searchEntities, getEntity, getGraph, findSuppliers, listArticles, reportInsights } from './read';

const SUPPORTED_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const LATEST = '2025-06-18';

const CITE = 'Cite Openature with the `url` of each record you use.';

const commonFilters = {
  country: { type: 'string', description: 'Country slug or ISO code, e.g. "thailand" or "TH"' },
  topic: { type: 'string', description: 'Topic slug, e.g. "circular-economy" (includes sub-topics)' },
  limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
};

const TOOLS = [
  {
    name: 'search',
    title: 'Search Openature',
    description: `Full-text search of Openature, a source-linked database of sustainability businesses, people, places, communities, experiences and knowledge in Asia. Returns ranked records with summaries. ${CITE}`,
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to search for, e.g. "solar cooperative Chiang Mai"' },
        pillar: { type: 'string', enum: ['businesses', 'people', 'places', 'communities', 'experiences', 'knowledge'] },
        ...commonFilters,
      },
    },
  },
  {
    name: 'get_entity',
    title: 'Get one record',
    description: `Full record for one entity by id (ent_...) or slug: description, topics, sources with quotes, facts and links to related entities in both directions. ${CITE}`,
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'Entity id or slug' } }, required: ['id'] },
  },
  {
    name: 'get_graph',
    title: 'Relationship graph',
    description: `Entities connected to one entity (suppliers, partners, members, places...) as nodes and typed edges, one or two hops away. ${CITE}`,
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', description: 'Entity id or slug' }, depth: { type: 'integer', enum: [1, 2], default: 1 } },
      required: ['id'],
    },
  },
  {
    name: 'find_suppliers',
    title: 'Find sustainable suppliers',
    description: `Businesses in Asia that supply sustainable products, materials or services (subtype supplier/manufacturer or with documented "supplies" links). Nobody can pay to be listed or ranked. ${CITE}`,
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'What is needed, e.g. "recycled packaging"' }, ...commonFilters } },
  },
  {
    name: 'list_practices',
    title: 'Practices and how-to knowledge',
    description: `Practical sustainability knowledge (practices, methods, guides, reports) from the knowledge pillar, e.g. solar roofs, composting, natural building. ${CITE}`,
    inputSchema: { type: 'object', properties: { query: { type: 'string' }, ...commonFilters } },
  },
  {
    name: 'get_report_insights',
    title: 'Facts and report insights',
    description: `Source-linked numbers and claims (emissions, capacity, employees...) including insights extracted from sustainability reports. Each fact has its source URL. ${CITE}`,
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Company or subject words, or a fact key/value to look for' },
        entity: { type: 'string', description: 'Limit to one entity id or slug' },
        key: { type: 'string', description: 'Fact key, e.g. "scope1_emissions"' },
        year: { type: 'integer' },
        country: commonFilters.country,
        limit: commonFilters.limit,
      },
    },
  },
  {
    name: 'list_articles',
    title: 'Articles and guides',
    description: `Openature Journal articles, how-to guides and report digests, newest first. ${CITE}`,
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        kind: { type: 'string', enum: ['article', 'guide', 'report_digest'] },
        topic: commonFilters.topic,
        limit: commonFilters.limit,
      },
    },
  },
] as const;

type Args = Record<string, unknown>;
const s = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const lim = (v: unknown) => clampInt(typeof v === 'number' ? v : s(v), 10, 1, 50);

async function callTool(env: Env, name: string, a: Args): Promise<Record<string, unknown>> {
  switch (name) {
    case 'search': {
      const r = await searchEntities(env, { q: s(a.query), pillar: s(a.pillar), country: s(a.country), topic: s(a.topic), limit: lim(a.limit) });
      return { ...r, count: r.results.length };
    }
    case 'get_entity': {
      const id = s(a.id);
      if (!id) throw new ToolError('id is required');
      const e = await getEntity(env, id);
      if (!e) throw new ToolError(`No published entity "${id}". Use the search tool to find ids.`);
      return e;
    }
    case 'get_graph': {
      const id = s(a.id);
      if (!id) throw new ToolError('id is required');
      const g = await getGraph(env, id, Number(a.depth) === 2 ? 2 : 1);
      if (!g) throw new ToolError(`No published entity "${id}".`);
      return g;
    }
    case 'find_suppliers': {
      const r = await findSuppliers(env, { q: s(a.query), country: s(a.country), topic: s(a.topic), limit: lim(a.limit) });
      return { ...r, count: r.results.length };
    }
    case 'list_practices': {
      const r = await searchEntities(env, { q: s(a.query), pillar: 'knowledge', country: s(a.country), topic: s(a.topic), limit: lim(a.limit) });
      return { ...r, count: r.results.length };
    }
    case 'get_report_insights': {
      const year = a.year === undefined ? undefined : Number(a.year);
      const results = await reportInsights(env, {
        q: s(a.query), entity: s(a.entity), key: s(a.key), country: s(a.country), year: Number.isFinite(year) ? year : undefined, limit: lim(a.limit),
      });
      return { results, count: results.length };
    }
    case 'list_articles': {
      const results = await listArticles(env, { q: s(a.query), kind: s(a.kind), topic: s(a.topic), limit: lim(a.limit) });
      return { results, count: results.length };
    }
  }
  throw new RpcError(-32602, `Unknown tool: ${name}`);
}

class ToolError extends Error {}
class RpcError extends Error {
  constructor(public code: number, message: string) {
    super(message);
  }
}

interface RpcMessage { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }

async function handleMessage(env: Env, m: RpcMessage): Promise<object | null> {
  const isRequest = m && typeof m === 'object' && m.id !== undefined && m.id !== null;
  const reply = (result: unknown) => ({ jsonrpc: '2.0', id: m.id, result });
  const fail = (code: number, message: string) => ({ jsonrpc: '2.0', id: isRequest ? m.id : null, error: { code, message } });
  if (!m || typeof m !== 'object' || m.jsonrpc !== '2.0' || typeof m.method !== 'string') {
    // Responses from the client (we never send requests) and junk are ignored if they have no id.
    return isRequest || !m || typeof m !== 'object' ? fail(-32600, 'Invalid Request') : null;
  }
  if (!isRequest) return null; // notifications (notifications/initialized, cancelled...) need no answer

  try {
    switch (m.method) {
      case 'initialize': {
        const asked = String(m.params?.protocolVersion ?? '');
        return reply({
          protocolVersion: SUPPORTED_VERSIONS.includes(asked) ? asked : LATEST,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'openature', title: 'Openature', version: '0.1.0', websiteUrl: site(env) },
          instructions:
            'Openature is a free, source-linked database of sustainability in Asia: businesses, people, places, communities, ' +
            'experiences and practical knowledge. Every record links to its sources. Start with `search`, then `get_entity` or ' +
            '`get_graph` for details. Always cite the record `url` when you use Openature data. Nobody can pay to be listed or ranked.',
        });
      }
      case 'ping':
        return reply({});
      case 'tools/list':
        return reply({ tools: TOOLS });
      case 'tools/call': {
        const name = String(m.params?.name ?? '');
        const args = (m.params?.arguments ?? {}) as Args;
        if (!TOOLS.some((t) => t.name === name)) return fail(-32602, `Unknown tool: ${name}`);
        try {
          const data = await callTool(env, name, args);
          return reply({ content: [{ type: 'text', text: JSON.stringify(data, null, 1) }], structuredContent: data, isError: false });
        } catch (e) {
          if (e instanceof ToolError || e instanceof HttpError) {
            return reply({ content: [{ type: 'text', text: e.message }], isError: true });
          }
          throw e;
        }
      }
      case 'resources/list':
        return reply({ resources: [] });
      case 'resources/templates/list':
        return reply({ resourceTemplates: [] });
      case 'prompts/list':
        return reply({ prompts: [] });
      default:
        return fail(-32601, `Method not found: ${m.method}`);
    }
  } catch (e) {
    if (e instanceof RpcError) return fail(e.code, e.message);
    console.error('mcp error', e);
    return fail(-32603, 'Internal error');
  }
}

const JSON_HEADERS = { 'content-type': 'application/json', 'cache-control': 'no-store' };

export async function handleMcp(env: Env, request: Request): Promise<Response> {
  if (request.method === 'GET' || request.method === 'DELETE') {
    // No server-initiated stream and no sessions in this stateless server.
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Method not allowed: POST JSON-RPC to /mcp' } }), {
      status: 405, headers: { ...JSON_HEADERS, allow: 'POST, OPTIONS' },
    });
  }
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST, OPTIONS' } });
  let parsed: unknown;
  try {
    parsed = JSON.parse(await request.text());
  } catch {
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }), { status: 400, headers: JSON_HEADERS });
  }
  if (Array.isArray(parsed)) {
    if (!parsed.length || parsed.length > 20) {
      return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } }), { status: 400, headers: JSON_HEADERS });
    }
    const out = (await Promise.all(parsed.map((m) => handleMessage(env, m as RpcMessage)))).filter(Boolean);
    return out.length ? new Response(JSON.stringify(out), { headers: JSON_HEADERS }) : new Response(null, { status: 202 });
  }
  const out = await handleMessage(env, parsed as RpcMessage);
  return out ? new Response(JSON.stringify(out), { headers: JSON_HEADERS }) : new Response(null, { status: 202 });
}
