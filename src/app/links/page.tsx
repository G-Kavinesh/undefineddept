import type { Metadata } from "next";
import LinksPage from "@/components/LinksPage";
import { OPEN_GRAPH_BASE, SITE_NAME } from "@/lib/site";

// Link in bio: the one URL that goes on Instagram, TikTok and anywhere else with
// room for a single link.
export const metadata: Metadata = {
  title: "Links",
  description: `Everywhere you can find ${SITE_NAME}: socials, email and website.`,
  alternates: { canonical: "/links" },
  openGraph: { ...OPEN_GRAPH_BASE, url: "/links", title: `Links — ${SITE_NAME}` },
};

export default function Page() {
  return <LinksPage />;
}
