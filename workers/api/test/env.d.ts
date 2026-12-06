declare module '*.sql?raw' {
  const text: string;
  export default text;
}
declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    SITE_URL: string;
    EDGE_CACHE?: string;
    AGENT_TOKEN?: string;
    IP_SALT?: string;
    TEST_MIGRATIONS: import('cloudflare:test').D1Migration[];
  }
}
