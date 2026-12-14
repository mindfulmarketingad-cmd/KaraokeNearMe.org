import { permanentRedirect, notFound } from "next/navigation";
import { legacyRedirect } from "@/lib/legacyRedirects";

// June venue URLs, /{state}/{city}/{slug}/.
// Existing venues 301 to /partners/{slug}/. Missing venues 301 to the city
// page when that city has 3+ venues, otherwise to the state page.
export const dynamic = "force-dynamic";

export default async function LegacyVenueRedirect({
  params,
}: {
  params: Promise<{ state: string; city: string; slug: string }>;
}) {
  const { state, city, slug } = await params;
  const destination = legacyRedirect(`/${state}/${city}/${slug}/`);
  if (destination) permanentRedirect(destination);
  notFound();
}
