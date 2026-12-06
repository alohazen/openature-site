// Records from the older private Openature site (alohazen/openature, data/catalog.ts at df5f6cf).
export type CatalogRecord = {
  id: string;
  name: string;
  type: "Company" | "Place" | "Event" | "Organization";
  country: string;
  city: string;
  topic: "Climate" | "Education" | "Hospitality" | "Policy" | "Community";
  status: "Source reviewed" | "Event archived";
  date?: string;
  sourceUrl: string;
  sourceName: string;
};

export const OLD_CATALOG: CatalogRecord[] = [
  { id: "green-school-bali", name: "Green School Bali", type: "Organization", country: "Indonesia", city: "Bali", topic: "Education", status: "Source reviewed", sourceUrl: "https://www.greenschool.org/bali/", sourceName: "Official website" },
  { id: "bawah-reserve", name: "Bawah Reserve", type: "Place", country: "Indonesia", city: "Anambas", topic: "Hospitality", status: "Source reviewed", sourceUrl: "https://www.bawahreserve.com/sustainability/", sourceName: "Official website" },
  { id: "unu-ias", name: "United Nations University Institute for the Advanced Study of Sustainability", type: "Organization", country: "Japan", city: "Tokyo", topic: "Policy", status: "Source reviewed", sourceUrl: "https://unu.edu/ias", sourceName: "Official website" },
  { id: "singapore-sustainability-academy", name: "Singapore Sustainability Academy", type: "Organization", country: "Singapore", city: "Singapore", topic: "Education", status: "Source reviewed", sourceUrl: "https://www.sustainabilityacademy.sg/", sourceName: "Official website" },
  { id: "fairatmos", name: "Fairatmos", type: "Company", country: "Indonesia", city: "Jakarta", topic: "Climate", status: "Source reviewed", sourceUrl: "https://fairatmos.com/", sourceName: "Official website" },
  { id: "adb-sustainable-tourism-forum-2026", name: "ADB Sustainable Tourism Forum 2026", type: "Event", country: "Philippines", city: "Manila", topic: "Hospitality", status: "Event archived", date: "17 Nov 2026", sourceUrl: "https://www.adb.org/news/events/calendar", sourceName: "ADB calendar" },
  { id: "sdg-innovation-summit-malaysia-2026", name: "SDG Innovation Summit Malaysia 2026", type: "Event", country: "Malaysia", city: "Kuala Lumpur", topic: "Community", status: "Event archived", date: "19 Nov 2026", sourceUrl: "https://unu.edu/events", sourceName: "UNU events" },
];
