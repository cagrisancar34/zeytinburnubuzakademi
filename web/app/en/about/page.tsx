import { NarrativePage } from "@/components/site/page-template";
import { generateSiteMetadata, getSiteBundle, getStaticPage } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("en", "about");
}

export default async function EnglishAboutPage() {
  const bundle = await getSiteBundle("en");
  const page = await getStaticPage("en", "about");

  return <NarrativePage bundle={bundle} page={page} />;
}
