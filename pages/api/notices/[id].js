import { prisma } from "@/lib/prisma";
import { validateNotice, hasErrors, toNoticeData } from "@/lib/validation";

// Same larger body limit as the collection route, so PUT can carry an image.
export const config = {
  api: { bodyParser: { sizeLimit: "4mb" } },
};

function parseId(query) {
  const id = Number(query?.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export default async function handler(req, res) {
  const id = parseId(req.query);
  if (id === null) return res.status(400).json({ error: "Invalid notice id." });

  if (req.method === "GET") {
    try {
      const notice = await prisma.notice.findUnique({ where: { id } });
      if (!notice) return res.status(404).json({ error: "Notice not found." });
      return res.status(200).json(notice);
    } catch (err) {
      console.error(`GET /api/notices/${id} failed`, err);
      return res.status(500).json({ error: "Could not load notice." });
    }
  }

  if (req.method === "PUT") {
    const { errors, data } = validateNotice(req.body);
    if (hasErrors(errors)) return res.status(400).json({ errors });

    try {
      const notice = await prisma.notice.update({
        where: { id },
        data: toNoticeData(data),
      });
      return res.status(200).json(notice);
    } catch (err) {
      // P2025 = the record being updated does not exist.
      if (err.code === "P2025") return res.status(404).json({ error: "Notice not found." });
      console.error(`PUT /api/notices/${id} failed`, err);
      return res.status(500).json({ error: "Could not update notice." });
    }
  }

  if (req.method === "DELETE") {
    try {
      await prisma.notice.delete({ where: { id } });
      return res.status(204).end();
    } catch (err) {
      if (err.code === "P2025") return res.status(404).json({ error: "Notice not found." });
      console.error(`DELETE /api/notices/${id} failed`, err);
      return res.status(500).json({ error: "Could not delete notice." });
    }
  }

  res.setHeader("Allow", "GET, PUT, DELETE");
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
