// Fails the build if copied Google review text is added back to the directory.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const listings = JSON.parse(readFileSync("lib/listings.json", "utf8"));
const bannedKeys = ["googleReviews", "reviewText", "reviewBody", "testimonials"];

for (const listing of listings) {
  for (const key of bannedKeys) {
    if (listing[key] != null) {
      throw new Error(`${listing.slug} has ${key}; do not publish copied or fabricated reviews`);
    }
  }
  if (listing.reviews != null && typeof listing.reviews !== "number") {
    throw new Error(`${listing.slug} reviews must be a count, not review text`);
  }
  const about = listing.about ?? "";
  if (/[“"][^”"]{40,}[”"]/.test(about)) {
    throw new Error(`${listing.slug} about text looks like a quoted review`);
  }
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === ".git") continue;
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else if (/\.(ts|tsx|js|mjs|jsx)$/.test(name)) out.push(path);
  }
  return out;
}

const offenders = [];
for (const path of walk(".")) {
  if (path === join("scripts", "check-reviews.mjs")) continue;
  const src = readFileSync(path, "utf8");
  if (src.includes("googleReviews")) offenders.push(path);
}
if (offenders.length) {
  throw new Error(`googleReviews referenced in ${offenders.join(", ")}`);
}

console.log(`review check ok (${listings.length} listings, counts only)`);
