import { prisma } from "@/lib/prisma";
import { validateNotice, hasErrors, toNoticeData } from "@/lib/validation";

// Images are uploaded as base64 data URIs, so allow a larger request body than
// the default 1 MB. The form compresses images first; this is headroom.
export const config = {
  api: { bodyParser: { sizeLimit: "4mb" } },
};

// Urgent-first ordering is done here in the query (Prisma orderBy), never in
// the browser. "Urgent" sorts after "Normal" alphabetically, so descending
// puts every Urgent notice above the Normal ones, newest-first within each.
const ORDER_BY = [{ priority: "desc" }, { publishDate: "desc" }];

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const notices = await prisma.notice.findMany({ orderBy: ORDER_BY });
      return res.status(200).json(notices);
    } catch (err) {
      console.error("GET /api/notices failed", err);
      return res.status(500).json({ error: "Could not load notices." });
    }
  }

  if (req.method === "POST") {
    const { errors, data } = validateNotice(req.body);
    if (hasErrors(errors)) return res.status(400).json({ errors });

    try {
      const notice = await prisma.notice.create({ data: toNoticeData(data) });
      return res.status(201).json(notice);
    } catch (err) {
      console.error("POST /api/notices failed", err);
      return res.status(500).json({ error: "Could not create notice." });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
