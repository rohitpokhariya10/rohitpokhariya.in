import "server-only";
import { cacheLife } from "next/cache";
import { parseContributionsHtml, parseGraphqlCalendar, type ContributionCalendar } from "@/lib/contributions";

const TIMEOUT_MS = 8000;

const QUERY = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;

async function fromGraphql(login: string, token: string): Promise<ContributionCalendar | null> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio-site" },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) return null;
  const json = await res.json();
  return parseGraphqlCalendar(json?.data?.user?.contributionsCollection?.contributionCalendar);
}

async function fromPublicHtml(login: string): Promise<ContributionCalendar | null> {
  const res = await fetch(`https://github.com/users/${encodeURIComponent(login)}/contributions`, {
    headers: { Accept: "text/html", "User-Agent": "portfolio-site" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) return null;
  return parseContributionsHtml(await res.text());
}

/**
 * Contribution calendar for the last year, cached for 6 hours.
 * Returns null when GitHub cannot be reached or the response is not credible;
 * the UI then shows only the linked handle. Never invents cells.
 */
export async function getContributions(login: string): Promise<ContributionCalendar | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 21600, expire: 86400 });
  if (process.env.GITHUB_DISABLE_FETCH === "1") return null;
  try {
    const token = process.env.GITHUB_TOKEN;
    if (token) {
      const viaApi = await fromGraphql(login, token).catch(() => null);
      if (viaApi) return viaApi;
    }
    return await fromPublicHtml(login);
  } catch {
    return null;
  }
}
