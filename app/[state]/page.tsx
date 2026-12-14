import { permanentRedirect, notFound } from "next/navigation";
import { getStateBySlug, states } from "@/lib/states";
import { legacyRedirect } from "@/lib/legacyRedirects";

// Short state URLs from the June build, e.g. /california/.
// The canonical state page is /find/karaoke-{state}/.
export function generateStaticParams() {
  return states.map((s) => ({ state: s.slug }));
}

export const dynamicParams = false;

export default async function LegacyStateRedirect({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state } = await params;
  if (!getStateBySlug(state)) notFound();
  const destination = legacyRedirect(`/${state}/`);
  if (destination) permanentRedirect(destination);
  notFound();
}
