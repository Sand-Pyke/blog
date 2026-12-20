import { admin } from "../../db";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") !== "same-origin" || !(await admin()))
    return new Response(null, { status: 403 });
  const limit = 25 * 1024 * 1024;
  if (Number(req.headers.get("content-length")) > limit)
    return new Response(null, { status: 413 });
  const data = Buffer.from(await req.arrayBuffer());
  if (data.length > limit) return new Response(null, { status: 413 });
  const head = data.subarray(0, 12).toString("latin1");
  const ext =
    data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
      ? "png"
      : data[0] === 255 && data[1] === 216 && data[2] === 255
        ? "jpg"
        : head.startsWith("RIFF") && head.endsWith("WEBP")
          ? "webp"
          : head.startsWith("RIFF") && head.endsWith("WAVE")
            ? "wav"
            : head.startsWith("ID3") ||
                (data[0] === 255 && (data[1] & 254) === 250)
              ? "mp3"
              : null;
  if (!ext) return new Response(null, { status: 415 });
  await mkdir("public/uploads", { recursive: true });
  const url = "/uploads/" + randomUUID() + "." + ext;
  await writeFile("public" + url, data, { flag: "wx" });
  return Response.json({ url });
}
