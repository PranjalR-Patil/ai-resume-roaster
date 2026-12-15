import { getSession } from "../../lib/auth";
import { parsePDF, PdfError } from "../../lib/pdfParser";
import { MAX_PDF_BYTES } from "../../lib/constants";

// We read the raw PDF bytes ourselves, so turn off Next's automatic body parsing.
// Give Vercel up to 60 seconds so cold-start PDF parsing doesn't time out with a 504.
export const config = {
  api: { bodyParser: false },
  maxDuration: 60,
};

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new PdfError("PDF is too large (max 4 MB).", 413);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

// POST /api/upload  (body = the PDF file) -> { text, pages, characters, fileName }
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });

  const session = await getSession(req, res);
  if (!session?.user?.id) return res.status(401).json({ error: "Please sign in first." });

  try {
    if (Number(req.headers["content-length"]) > MAX_PDF_BYTES) {
      throw new PdfError("PDF is too large (max 4 MB).", 413);
    }
    const buffer = await readBody(req, MAX_PDF_BYTES);
    const { text, pages } = await parsePDF(buffer);

    let fileName = "";
    try {
      fileName = decodeURIComponent(String(req.headers["x-file-name"] || "")).slice(0, 120);
    } catch {}

    res.status(200).json({ text, pages, characters: text.length, fileName });
  } catch (err) {
    if (err instanceof PdfError) return res.status(err.status).json({ error: err.message });
    console.error("Upload failed:", err.message);
    res.status(500).json({ error: "Something went wrong reading the file." });
  }
}
