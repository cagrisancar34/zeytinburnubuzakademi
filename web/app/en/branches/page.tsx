import { NarrativePage } from "@/components/site/page-template";
import { generateSiteMetadata, getSiteBundle, getStaticPage } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("en", "branches");
}

export default async function EnglishBranchesPage() {
  const bundle = await getSiteBundle("en");
  const page = await getStaticPage("en", "branches");

  return <NarrativePage bundle={bundle} page={page} />;
}
