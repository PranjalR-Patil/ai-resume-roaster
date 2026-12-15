// Shared by the browser and the server so the limits never disagree.
export const MIN_RESUME_CHARS = 200;
export const MAX_RESUME_CHARS = 20000;
export const MAX_PDF_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel rejects request bodies over ~4.5 MB)
