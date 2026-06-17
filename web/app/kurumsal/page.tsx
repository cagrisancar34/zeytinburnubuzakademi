import { NarrativePage } from "@/components/site/page-template";
import { generateSiteMetadata, getSiteBundle, getStaticPage } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("tr", "about");
}

export default async function TurkishAboutPage() {
  const bundle = await getSiteBundle("tr");
  const page = await getStaticPage("tr", "about");

  return <NarrativePage bundle={bundle} page={page} />;
}
