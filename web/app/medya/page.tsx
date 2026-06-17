import { NarrativePage } from "@/components/site/page-template";
import { generateSiteMetadata, getSiteBundle, getStaticPage } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("tr", "media");
}

export default async function TurkishMediaPage() {
  const bundle = await getSiteBundle("tr");
  const page = await getStaticPage("tr", "media");

  return <NarrativePage bundle={bundle} page={page} />;
}
