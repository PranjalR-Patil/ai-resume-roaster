import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Header from "../components/Header";
import UploadDropzone from "../components/UploadDropzone";
import { getSession } from "../lib/auth";
import { listRoasts } from "../lib/db";
import { MIN_RESUME_CHARS, MAX_RESUME_CHARS, MAX_PDF_BYTES } from "../lib/constants";

export default function UploadPage({ history, historyError }) {
  const router = useRouter();

  // State: data that makes React redraw the page when it changes.
  const [resume, setResume] = useState("");
  const [fileName, setFileName] = useState("");
  const [reading, setReading] = useState(false); // extracting text from a PDF
  const [loading, setLoading] = useState(false); // waiting for the roast
  const [error, setError] = useState("");

  const length = resume.trim().length;
  const tooShort = length < MIN_RESUME_CHARS;
  const tooLong = length > MAX_RESUME_CHARS;
  const ready = !tooShort && !tooLong;
  const busy = reading || loading;

  async function handleFile(file) {
    setError("");
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return setError("Please choose a PDF file.");
    }
    if (file.size > MAX_PDF_BYTES) return setError("That PDF is larger than 4 MB.");

    setReading(true);
    try {
      // Send the raw PDF bytes; the server extracts the text and sends it back.
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/pdf", "x-file-name": encodeURIComponent(file.name) },
        body: file,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return setError(data.error || `Upload failed (status ${response.status}).`);
      setResume(data.text);
      setFileName(data.fileName || file.name);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setReading(false);
    }
  }

  async function handleRoast() {
    if (!ready || busy) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, fileName }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return setError(data.error || `Request failed (status ${response.status}).`);
      await router.push(`/feedback/${data.id}`); // the roast is saved, so show its own page
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head><title>Roast a resume | AI Resume Roaster</title></Head>
      <Header />

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-6 sm:pt-10">
        <h1 className="text-center text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Roast a resume</h1>
        <p className="mx-auto mt-3 max-w-lg text-center text-sm text-muted sm:text-base">
          Upload a PDF or paste the text. You can edit it before roasting.
        </p>

        <section className="mt-8 rounded-3xl border border-line bg-panel p-5 shadow-2xl shadow-black/40 sm:p-8">
          <UploadDropzone onFile={handleFile} busy={reading} fileName={fileName} />

          <label htmlFor="resume" className="mb-3 mt-6 block text-sm font-semibold text-white">Resume text</label>
          <textarea
            id="resume"
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            disabled={busy}
            rows={12}
            placeholder="Or paste your resume here: experience, skills, education, that 'Microsoft Office expert' line..."
            className="w-full resize-y rounded-2xl border border-accent/40 bg-panel-2 p-4 text-sm leading-relaxed text-white placeholder:text-muted/70 shadow-[0_0_0_4px_rgba(236,45,145,0.06)] transition focus:border-accent focus:outline-none focus:shadow-[0_0_0_4px_rgba(236,45,145,0.18)] disabled:opacity-60 sm:text-base"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2" role="status" aria-live="polite">
              <span className={`h-2.5 w-2.5 rounded-full ${ready ? "bg-emerald-400" : "bg-amber-400"}`} />
              <span className={ready ? "text-emerald-300" : "text-amber-300"}>
                {ready
                  ? "Ready to roast"
                  : tooLong
                  ? `Too long: remove ${length - MAX_RESUME_CHARS} characters`
                  : `Add ${MIN_RESUME_CHARS - length} more character${MIN_RESUME_CHARS - length === 1 ? "" : "s"}`}
              </span>
            </span>
            <span className="text-muted">{length} / {MIN_RESUME_CHARS} min</span>
          </div>

          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleRoast}
            disabled={!ready || busy}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-accent/30 transition hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft disabled:cursor-not-allowed disabled:bg-accent/30 disabled:text-white/50 disabled:shadow-none"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Roasting...
              </>
            ) : (
              "Roast My Resume"
            )}
          </button>
        </section>

        <section className="mt-12" aria-labelledby="history-title">
          <h2 id="history-title" className="text-lg font-extrabold text-white">Your past roasts</h2>
          {historyError ? (
            <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{historyError}</p>
          ) : history.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Nothing yet. Your roasts will show up here.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {history.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/feedback/${item.id}`}
                    className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-4 transition hover:border-accent/50"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/15 text-lg font-extrabold text-accent-soft">
                      {item.score}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-white">{item.fileName || item.preview}</span>
                      <span className="block truncate text-sm text-muted">{item.headline}</span>
                    </span>
                    <span className="hidden text-xs text-muted sm:block">{item.createdAt.slice(0, 10)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}

// Runs on the server before the page is sent. Signed-out visitors are redirected home.
export async function getServerSideProps({ req, res }) {
  const session = await getSession(req, res);
  if (!session?.user?.id) return { redirect: { destination: "/?signin=required", permanent: false } };

  let history = [];
  let historyError = null;
  try {
    history = await listRoasts(session.user.id);
  } catch (err) {
    console.error("History failed:", err.message);
    historyError = "Couldn't load your past roasts right now.";
  }
  return { props: { session: JSON.parse(JSON.stringify(session)), history, historyError } };
}
