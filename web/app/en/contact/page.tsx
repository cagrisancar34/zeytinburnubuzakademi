import { NarrativePage } from "@/components/site/page-template";
import { generateSiteMetadata, getSiteBundle, getStaticPage } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("en", "contact");
}

export default async function EnglishContactPage() {
  const bundle = await getSiteBundle("en");
  const page = await getStaticPage("en", "contact");

  return <NarrativePage bundle={bundle} page={page} />;
}
