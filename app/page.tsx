import { publicEntries } from "./db";
import Home from "./home";
export default async function Page() {
  return <Home entries={await publicEntries()} />;
}
