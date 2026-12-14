import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getStateBySlug } from "@/lib/states";
import {
  FIND_TYPE_LABELS,
  findableCities,
  findPagesForCity,
  isIndexableCity,
  listingsForCity,
} from "@/lib/listings";
import { legacyRedirect } from "@/lib/legacyRedirects";
import StarRating from "@/components/StarRating";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return findableCities().map((city) => ({
    state: city.stateSlug,
    city: city.citySlug,
  }));
}

export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ state: string; city: string }>;
}): Promise<Metadata> {
  const { state: stateSlug, city: citySlug } = await params;
  const state = getStateBySlug(stateSlug);
  const venues = state ? listingsForCity(stateSlug, citySlug) : [];
  if (!state || !isIndexableCity(stateSlug, citySlug) || venues.length === 0) return {};
  const cityName = venues[0].city;
  const description = `${venues.length} karaoke venues in ${cityName}, ${state.name}. Compare bars, private rooms, hours, and directions.`;
  return {
    title: `Karaoke in ${cityName}, ${state.abbr}`,
    description,
    alternates: { canonical: `/${stateSlug}/${citySlug}/` },
    openGraph: {
      title: `Karaoke in ${cityName}, ${state.abbr}`,
      description,
      url: `/${stateSlug}/${citySlug}/`,
      type: "website",
    },
  };
}

export default async function CityPage({
  params,
}: {
  params: Promise<{ state: string; city: string }>;
}) {
  const { state: stateSlug, city: citySlug } = await params;
  const destination = legacyRedirect(`/${stateSlug}/${citySlug}/`);
  if (destination) permanentRedirect(destination);

  const state = getStateBySlug(stateSlug);
  const venues = listingsForCity(stateSlug, citySlug);
  if (!state || !isIndexableCity(stateSlug, citySlug) || venues.length === 0) notFound();

  const cityName = venues[0].city;
  const privateRooms = venues.filter((v) => v.serviceSlugs.includes("private-karaoke-rooms")).length;
  const withFridayHours = venues.filter((v) =>
    (v.hours ?? []).some((h) => h.day === "Friday" && !h.closed)
  ).length;
  const related = findPagesForCity(stateSlug, citySlug);
  const mapPage = related.find((p) => p.kind === "city");
  const otherFindPages = related.filter((p) => p.kind !== "city");
  const nearby = findableCities()
    .filter((c) => c.stateSlug === stateSlug && c.citySlug !== citySlug)
    .slice(0, 8);

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Karaoke in ${cityName}, ${state.name}`,
    itemListElement: venues.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: v.name,
      url: `${site.url}/partners/${v.slug}/`,
    })),
  };

  const faq = [
    {
      q: `How many karaoke venues are listed in ${cityName}?`,
      a: `The directory currently lists ${venues.length} karaoke venues in ${cityName}, ${state.name}.`,
    },
    {
      q: `Are there private karaoke rooms in ${cityName}?`,
      a:
        privateRooms > 0
          ? `${privateRooms} of the ${venues.length} listed venues offer private karaoke rooms.`
          : `None of the ${venues.length} listed venues are marked as offering private karaoke rooms. Call ahead if you need a room, since that detail is not on every listing.`,
    },
  ];
  if (withFridayHours > 0) {
    faq.push({
      q: `Which ${cityName} venues publish Friday hours?`,
      a: `${withFridayHours} of the listed venues include Friday hours. Check each listing before you go, because a bar can be open when its karaoke host is not.`,
    });
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <div className="page-head">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href={`/find/karaoke-${state.slug}/`}>{state.name}</Link>
            <span>/</span>
            {cityName}
          </nav>
          <h1>
            Karaoke in {cityName}, {state.abbr}
          </h1>
          <p className="lead">
            {venues.length} karaoke venues in {cityName}, {state.name}. Open a listing for hours,
            address, and directions.
            {privateRooms > 0
              ? ` ${privateRooms} ${privateRooms === 1 ? "has" : "have"} a private room.`
              : ""}
          </p>
          {mapPage && (
            <p>
              <Link href={`/find/${mapPage.findSlug}/`}>Map of karaoke in {cityName}</Link>
            </p>
          )}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <h2>Karaoke venues in {cityName}</h2>
          <div className="grid grid-3" style={{ marginTop: "1.4rem" }}>
            {venues.map((v) => (
              <Link key={v.slug} href={`/partners/${v.slug}/`} className="listing-card">
                <span className="listing-card-name">{v.name}</span>
                <span className="listing-card-meta">
                  {v.type ?? "Karaoke venue"}
                  {v.address ? ` · ${v.address}` : ""}
                </span>
                <StarRating rating={v.rating} reviews={v.reviews} size={14} />
              </Link>
            ))}
          </div>

          {otherFindPages.length > 0 && (
            <>
              <h2 style={{ marginTop: "2.6rem" }}>More ways to search {cityName}</h2>
              <div className="chip-row" style={{ marginTop: "1.2rem" }}>
                {otherFindPages.map((p) => (
                  <Link key={p.findSlug} href={`/find/${p.findSlug}/`} className="chip">
                    {p.kind === "city" ? "Karaoke" : FIND_TYPE_LABELS[p.kind]}
                  </Link>
                ))}
              </div>
            </>
          )}

          <div className="prose" style={{ marginTop: "2.6rem" }}>
            <h2>Questions about karaoke in {cityName}</h2>
            {faq.map((item) => (
              <div key={item.q}>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </div>
            ))}
          </div>

          {nearby.length > 0 && (
            <>
              <h2 style={{ marginTop: "2.6rem" }}>More karaoke in {state.name}</h2>
              <div className="chip-row" style={{ marginTop: "1.2rem" }}>
                {nearby.map((c) => (
                  <Link key={c.citySlug} href={`/${c.stateSlug}/${c.citySlug}/`} className="chip">
                    {c.city}
                  </Link>
                ))}
              </div>
            </>
          )}

          <p style={{ marginTop: "2rem" }}>
            <Link href={`/find/karaoke-${state.slug}/`}>All karaoke in {state.name}</Link>
          </p>
        </div>
      </section>
    </>
  );
}
