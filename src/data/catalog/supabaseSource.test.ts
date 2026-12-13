import { describe, it, expect, vi } from "vitest";

// The real Supabase client, its every request answered from the browser suite's fixture catalog
// (e2e/fixtures/: five public series and one staged, `zulu`, the most popular of all) as PostgREST
// would. So the case reads the query the app really sends, not a stand-in for it.
vi.mock("@/integrations/supabase/client", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const { answer } = await import("../../../e2e/fixtures/postgrest");
  const fixtureFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const headers = new Headers(init?.headers);
    const a = answer(url, init?.method ?? "GET", headers.get("accept") ?? "");
    if (!a) throw new Error(`the fixture answers no request ${url}`);
    return new Response(init?.method === "HEAD" ? null : a.body, { status: a.status, headers: a.headers });
  };
  return {
    supabase: createClient("https://fixture.supabase.co", "fixture-key", {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: fixtureFetch },
    }),
  };
});

const { supabaseCatalogSource } = await import("./supabaseSource");

describe("the detail page's rank (RM58 fix 8, P39)", () => {
  it("counts public series only: a staged series above it is not counted", async () => {
    // alpha is the most popular public series; only the staged zulu is above it
    const alpha = await supabaseCatalogSource.getById("alpha");
    expect(alpha?.ranking.anilist).toBe(1);
    const bravo = await supabaseCatalogSource.getById("bravo");
    expect(bravo?.ranking.anilist).toBe(2);
  });

  it("is the series' place in the list", async () => {
    const list = await supabaseCatalogSource.list();
    for (const s of list) {
      const one = await supabaseCatalogSource.getById(s.id);
      expect(one?.ranking.anilist).toBe(s.ranking.anilist);
    }
  });
});
