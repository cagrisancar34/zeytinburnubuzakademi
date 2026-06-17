import { HomePage } from "@/components/site/home-page";
import { generateSiteMetadata, getSiteBundle } from "@/lib/site-content";

export async function generateMetadata() {
  return generateSiteMetadata("en", "home");
}

export default async function EnglishHomePage() {
  const bundle = await getSiteBundle("en");

  return <HomePage bundle={bundle} />;
}
