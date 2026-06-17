import { NarrativePage } from "@/components/site/page-template";
import { generateSiteMetadata, getSiteBundle, getStaticPage } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("tr", "branches");
}

export default async function TurkishBranchesPage() {
  const bundle = await getSiteBundle("tr");
  const page = await getStaticPage("tr", "branches");

  return <NarrativePage bundle={bundle} page={page} />;
}
