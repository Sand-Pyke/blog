import { publicEntries } from "./db";
import Home from "./home";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  return (
    <Home entries={await publicEntries()} sent={!!(await searchParams).sent} />
  );
}
