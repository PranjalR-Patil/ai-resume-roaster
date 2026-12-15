import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Header from "../../components/Header";
import ScoreCircle from "../../components/ScoreCircle";
import FeedbackCard from "../../components/FeedbackCard";
import { getSession } from "../../lib/auth";
import { getRoast } from "../../lib/db";

export default function FeedbackPage({ roast }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Re-run the roast on the same resume. This creates a new saved roast and opens it.
  async function roastAgain() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: roast.resumeText, fileName: roast.fileName }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return setError(data.error || `Request failed (status ${response.status}).`);
      await router.push(`/feedback/${data.id}`);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const paragraphs = roast.roast.split(/\n{2,}/).filter((p) => p.trim());

  return (
    <>
      <Head><title>Your roast | AI Resume Roaster</title></Head>
      <Header />

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-6 sm:pt-10">
        <Link href="/upload" className="text-sm font-semibold text-muted transition hover:text-white">
          ← Back to my roasts
        </Link>

        <div className="fade-in-up mt-6">
          <section className="flex flex-col items-center gap-6 rounded-3xl border border-accent/30 bg-gradient-to-b from-[#1a1230] to-panel p-6 text-center shadow-2xl shadow-accent/10 sm:flex-row sm:p-8 sm:text-left">
            <ScoreCircle score={roast.score} />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-soft">The verdict</p>
              <h1 className="mt-2 text-2xl font-extrabold leading-tight text-white sm:text-3xl">{roast.headline}</h1>
              {roast.fileName && <p className="mt-2 text-sm text-muted">{roast.fileName}</p>}
            </div>
          </section>

          <section className="mt-6 space-y-4 rounded-3xl border border-line bg-panel p-6 text-base leading-7 text-[#d6daf0] sm:p-8">
            {paragraphs.map((p, i) => (
              <p key={i} className="whitespace-pre-wrap">{p}</p>
            ))}
          </section>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {roast.strengths.length > 0 && <FeedbackCard title="What works" items={roast.strengths} tone="good" />}
            <FeedbackCard title="What hurts" items={roast.weaknesses} tone="bad" />
          </div>

          <div className="mt-4">
            <FeedbackCard title="Three punches to fix it" items={roast.suggestions} tone="action" numbered />
          </div>

          {error && (
            <div role="alert" className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/upload" className="rounded-full bg-accent px-6 py-3 text-sm font-bold text-white shadow-lg shadow-accent/30 transition hover:bg-accent-soft">
              Roast another resume
            </Link>
            <button
              type="button"
              onClick={roastAgain}
              disabled={loading}
              className="rounded-full border border-accent/60 px-6 py-3 text-sm font-bold text-accent-soft transition hover:bg-accent/10 disabled:opacity-50"
            >
              {loading ? "Roasting..." : "Roast this one again"}
            </button>
          </div>
        </div>
      </main>
    </>
  );
}

export async function getServerSideProps({ req, res, params }) {
  const session = await getSession(req, res);
  if (!session?.user?.id) return { redirect: { destination: "/?signin=required", permanent: false } };

  try {
    const roast = await getRoast(params.id, session.user.id);
    if (!roast) return { notFound: true };
    return { props: { session: JSON.parse(JSON.stringify(session)), roast } };
  } catch (err) {
    console.error("Loading roast failed:", err.message);
    throw err; // shows Next's error page instead of pretending the roast doesn't exist
  }
}
