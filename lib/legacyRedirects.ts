import redirectData from "./redirectData.json" with { type: "json" };

// HTTP 301 targets for URLs the July 2021 directory no longer renders.
// Canonical state pages live at /find/karaoke-{state}/. /states/{state}/
// is itself a redirect to that URL, so legacy links skip the extra hop.

const MIN_VENUES = redirectData.minVenues;
const stateSlugs = new Set(redirectData.stateSlugs);
const listingSlugs = new Set(redirectData.listingSlugs);
const abbrToState = redirectData.abbrToState;
const cities = redirectData.cities;
const findPrefixes = redirectData.findPrefixes;

export function stateCanonicalPath(stateSlug: string): string {
  return `/find/karaoke-${stateSlug}/`;
}

function segments(pathname: string): string[] | null {
  try {
    return pathname
      .split("/")
      .filter(Boolean)
      .map((part) => decodeURIComponent(part).toLowerCase());
  } catch {
    return null;
  }
}

function parseFindCity(rest: string): { stateSlug: string; citySlug: string } | null {
  const dash = rest.lastIndexOf("-");
  if (dash <= 0) return null;
  const abbr = rest.slice(dash + 1);
  if (!/^[a-z]{2}$/.test(abbr)) return null;
  const stateSlug = abbrToState[abbr as keyof typeof abbrToState];
  if (!stateSlug) return null;
  return { stateSlug, citySlug: rest.slice(0, dash) };
}

function parsedFindCity(slug: string): { stateSlug: string; citySlug: string; count: number } | null {
  if (slug.startsWith("karaoke-") && stateSlugs.has(slug.slice("karaoke-".length))) {
    return null;
  }
  for (const prefix of findPrefixes) {
    if (!slug.startsWith(prefix)) continue;
    const parsed = parseFindCity(slug.slice(prefix.length));
    if (!parsed) continue;
    const count = cities[`${parsed.stateSlug}/${parsed.citySlug}` as keyof typeof cities] ?? 0;
    return { ...parsed, count };
  }
  return null;
}

function thinFindRedirect(slug: string): string | null {
  const parsed = parsedFindCity(slug);
  if (!parsed || parsed.count >= MIN_VENUES) return null;
  return stateCanonicalPath(parsed.stateSlug);
}

// Used when a /find/ slug is not a generated page. Indexable cities fall
// through to their city directory; everyone else goes to the state page.
export function unmatchedFindRedirect(slug: string): string | null {
  const parsed = parsedFindCity(slug);
  if (!parsed) return null;
  if (parsed.count >= MIN_VENUES) return `/${parsed.stateSlug}/${parsed.citySlug}/`;
  return stateCanonicalPath(parsed.stateSlug);
}

export function legacyRedirect(pathname: string): string | null {
  const parts = segments(pathname);
  if (!parts || parts.length === 0) return null;

  if (parts[0] === "listings") {
    if (parts.length === 1) return "/partners/";
    if (parts.length === 2 && listingSlugs.has(parts[1])) return `/partners/${parts[1]}/`;
    return null;
  }

  if (parts[0] === "states" && parts.length >= 2 && stateSlugs.has(parts[1])) {
    if (parts.length === 2 || (parts.length === 3 && parts[2] === "map")) {
      return stateCanonicalPath(parts[1]);
    }
    return null;
  }

  if (parts[0] === "find" && parts.length === 2) {
    return thinFindRedirect(parts[1]);
  }

  if (!stateSlugs.has(parts[0])) return null;
  const state = parts[0];
  const statePage = stateCanonicalPath(state);

  if (parts.length === 1) return statePage;

  if (parts.length === 2) {
    const count = cities[`${state}/${parts[1]}` as keyof typeof cities] ?? 0;
    if (count >= MIN_VENUES) return null;
    return statePage;
  }

  if (parts.length === 3) {
    if (listingSlugs.has(parts[2])) return `/partners/${parts[2]}/`;
    const count = cities[`${state}/${parts[1]}` as keyof typeof cities] ?? 0;
    if (count >= MIN_VENUES) return `/${state}/${parts[1]}/`;
    return statePage;
  }

  return null;
}
