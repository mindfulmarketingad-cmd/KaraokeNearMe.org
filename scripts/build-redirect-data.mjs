// Builds the compact lookup middleware uses for HTTP 301s.
// Keeps the edge bundle off the full 2MB listings file.
import { readFileSync, writeFileSync } from "node:fs";

const MIN_VENUES = 3;
const listings = JSON.parse(readFileSync("lib/listings.json", "utf8"));
const statesSrc = readFileSync("lib/states.ts", "utf8");
const listingsSrc = readFileSync("lib/listings.ts", "utf8");

const stateRe = /slug:\s*"([^"]+)",\s*abbr:\s*"([^"]+)"/g;
const stateSlugs = [];
const abbrToState = {};
for (const match of statesSrc.matchAll(stateRe)) {
  const slug = match[1];
  const abbr = match[2].toLowerCase();
  stateSlugs.push(slug);
  abbrToState[abbr] = slug;
}

if (stateSlugs.length < 50) {
  throw new Error(`Expected 50 states plus DC, parsed ${stateSlugs.length}`);
}

const prefixes = [...listingsSrc.matchAll(/slugPrefix:\s*"([^"]+)"/g)].map((m) => m[1]);
if (prefixes.length < 10) {
  throw new Error(`Expected find-page slug prefixes, parsed ${prefixes.length}`);
}
prefixes.sort((a, b) => b.length - a.length || a.localeCompare(b));

const cities = {};
for (const listing of listings) {
  const key = `${listing.stateSlug}/${listing.citySlug}`;
  cities[key] = (cities[key] ?? 0) + 1;
}

const minInSource = listingsSrc.match(/MIN_INDEXABLE_CITY_VENUES\s*=\s*(\d+)/);
if (!minInSource || Number(minInSource[1]) !== MIN_VENUES) {
  throw new Error("MIN_INDEXABLE_CITY_VENUES in lib/listings.ts does not match the redirect builder");
}

const data = {
  minVenues: MIN_VENUES,
  stateSlugs,
  abbrToState,
  listingSlugs: listings.map((l) => l.slug),
  cities,
  findPrefixes: prefixes,
};

writeFileSync("lib/redirectData.json", JSON.stringify(data));
console.log(
  `redirect data: ${data.listingSlugs.length} venues, ${Object.keys(cities).length} cities, ${prefixes.length} find prefixes`
);
