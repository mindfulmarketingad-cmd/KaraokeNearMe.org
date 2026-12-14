import { permanentRedirect, notFound } from "next/navigation";
import { legacyRedirect } from "@/lib/legacyRedirects";

// Venue pages moved from /listings/[slug]/ to /partners/[slug]/.
export const dynamic = "force-dynamic";

export default async function LegacyListingRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = legacyRedirect(`/listings/${slug}/`);
  if (destination) permanentRedirect(destination);
  notFound();
}
