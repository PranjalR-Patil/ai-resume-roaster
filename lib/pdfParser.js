import { extractText, getDocumentProxy } from "unpdf";

// An error whose message is safe to show to the user, with the HTTP status to send.
export class PdfError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// Turns the raw bytes of a PDF into clean text.
export async function parsePDF(buffer) {
  // Real PDFs start with "%PDF-". This stops people uploading renamed files.
  if (buffer.length < 5 || buffer.subarray(0, 5).toString("latin1") !== "%PDF-") {
    throw new PdfError("That file isn't a PDF. Please upload a .pdf resume.");
  }

  try {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { totalPages, text: rawText } = await extractText(pdf, { mergePages: true });

    const text = rawText
      .replace(/\u0000/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (!text) {
      throw new PdfError(
        "No text found in this PDF. It may be a scanned image. Export it as a text PDF or paste the text instead.",
        422
      );
    }
    return { text, pages: totalPages || 1 };
  } catch (err) {
    if (err instanceof PdfError) throw err;
    console.error("PDF parsing failed:", err.message);
    throw new PdfError("Couldn't read this PDF. It may be corrupted or password-protected.", 422);
  }
}
