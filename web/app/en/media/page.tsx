import { NarrativePage } from "@/components/site/page-template";
import { generateSiteMetadata, getSiteBundle, getStaticPage } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("en", "media");
}

export default async function EnglishMediaPage() {
  const bundle = await getSiteBundle("en");
  const page = await getStaticPage("en", "media");

  return <NarrativePage bundle={bundle} page={page} />;
}
