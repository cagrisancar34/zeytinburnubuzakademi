import { HomePage } from "@/components/site/home-page";
import { generateSiteMetadata, getSiteBundle } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("tr", "home");
}

export default async function TurkishHomePage() {
  const bundle = await getSiteBundle("tr");

  return <HomePage bundle={bundle} />;
}
