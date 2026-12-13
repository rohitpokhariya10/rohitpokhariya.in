import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: () => {} }));
const { getContributions } = await import("@/lib/server/github");

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("GitHub contributions (server)", () => {
  it("returns null when GitHub is unreachable or times out", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new DOMException("timed out", "TimeoutError"); }));
    expect(await getContributions("rohitpokhariya10")).toBeNull();
  });
  it("returns null on an error status or implausible payload", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 503 })));
    expect(await getContributions("rohitpokhariya10")).toBeNull();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>ok but empty</html>", { status: 200 })));
    expect(await getContributions("rohitpokhariya10")).toBeNull();
  });
  it("can be disabled entirely", async () => {
    vi.stubEnv("GITHUB_DISABLE_FETCH", "1");
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await getContributions("rohitpokhariya10")).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });
  it("uses GraphQL with a token and never puts the token in the URL", async () => {
    vi.stubEnv("GITHUB_TOKEN", "ghp_test_token");
    const calls: [string, RequestInit][] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      calls.push([url, init]);
      return new Response(JSON.stringify({ data: { user: null } }), { status: 200 });
    }));
    expect(await getContributions("rohitpokhariya10")).toBeNull();
    expect(calls[0][0]).toBe("https://api.github.com/graphql");
    expect(calls.every(([u]) => !u.includes("ghp_test_token"))).toBe(true);
    expect(calls[1][0]).toBe("https://github.com/users/rohitpokhariya10/contributions");
  });
});
