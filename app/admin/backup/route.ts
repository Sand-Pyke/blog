import { db, admin, today } from "../../db";
export async function GET() {
  if (!(await admin())) return new Response(null, { status: 403 });
  return Response.json(
    {
      entries: await db.entry.findMany(),
      comments: await db.comment.findMany(),
      visits: await db.visit.findMany(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition":
          'attachment; filename="blog-' + today() + '.json"',
      },
    },
  );
}
