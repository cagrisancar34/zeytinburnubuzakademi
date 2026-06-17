import { NarrativePage } from "@/components/site/page-template";
import { generateSiteMetadata, getSiteBundle, getStaticPage } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("tr", "contact");
}

export default async function TurkishContactPage() {
  const bundle = await getSiteBundle("tr");
  const page = await getStaticPage("tr", "contact");

  return <NarrativePage bundle={bundle} page={page} />;
}
