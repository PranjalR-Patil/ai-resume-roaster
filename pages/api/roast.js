import { getSession } from "../../lib/auth";
import { roastResume, AIError } from "../../lib/ai";
import { saveRoast, countRecentRoasts } from "../../lib/db";
import { MIN_RESUME_CHARS, MAX_RESUME_CHARS } from "../../lib/constants";

// Vercel: allow up to 60 seconds, because the AI call (with retries) can be slow.
export const config = { maxDuration: 60 };

// POST /api/roast  { resume, fileName? }  -> { id, score, headline, roast, strengths, weaknesses, suggestions }
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });

  const session = await getSession(req, res);
  if (!session?.user?.id) return res.status(401).json({ error: "Please sign in first." });

  const resume = typeof req.body?.resume === "string" ? req.body.resume.trim() : "";
  if (!resume) return res.status(400).json({ error: "Please include your resume text in the 'resume' field." });
  if (resume.length < MIN_RESUME_CHARS) {
    return res.status(400).json({
      error: `Resume must be at least ${MIN_RESUME_CHARS} characters (you sent ${resume.length}).`,
    });
  }
  if (resume.length > MAX_RESUME_CHARS) {
    return res.status(400).json({ error: `Resume must be at most ${MAX_RESUME_CHARS} characters.` });
  }

  const fileName = typeof req.body?.fileName === "string" ? req.body.fileName.slice(0, 120) : null;
  const userId = session.user.id;

  try {
    // Protect the AI quota: limit how many roasts one user can request per hour.
    const limit = Number(process.env.ROAST_LIMIT_PER_HOUR || 10);
    if ((await countRecentRoasts(userId, 60)) >= limit) {
      return res.status(429).json({ error: `Roast limit reached (${limit} per hour). Please try again later.` });
    }

    const result = await roastResume(resume);

    const saved = await saveRoast({
      userId,
      userEmail: session.user.email,
      fileName,
      resumeText: resume,
      result,
    });

    res.status(200).json({ id: saved.id, ...result });
  } catch (err) {
    if (err instanceof AIError) return res.status(err.busy ? 503 : 500).json({ error: err.message });
    console.error("Roast failed:", err.message);
    res.status(500).json({ error: "Something went wrong saving or generating your roast. Please try again." });
  }
}
