import { db, today } from "../db";
export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") !== "same-origin")
    return new Response(null, { status: 403 });
  const path = await req.text();
  if (/^\/(read\/[a-z0-9-]{1,50})?$/.test(path))
    await db.visit.create({ data: { path, day: today() } });
  return new Response(null, { status: 204 });
}
