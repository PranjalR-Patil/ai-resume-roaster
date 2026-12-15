import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSession, signIn } from "next-auth/react";
import Header from "../components/Header";
import { getSession } from "../lib/auth";

const STEPS = [
  ["Upload", "Drop in your PDF resume, or paste the text."],
  ["Get roasted", "Claude scores it and tears into the weak spots."],
  ["Fix it", "Three concrete punches, saved to your history."],
];

export default function Home() {
  const { data: session } = useSession();
  const { query } = useRouter();

  return (
    <>
      <Head>
        <title>AI Resume Roaster</title>
        <meta name="description" content="Upload your resume and get a witty, actionable roast." />
      </Head>
      <Header />

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:pt-16">
        <section className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent-soft">SaaS Warmup</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">AI Resume Roaster</h1>
          <p className="mt-4 text-lg font-semibold text-white/90 sm:text-xl">Roast my resume — but make it actionable.</p>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Paste a real resume chunk. Claude delivers a witty takedown and three constructive punches so recruiters
            stop yawning before they hit bullet three.
          </p>

          {query.signin && !session && (
            <p role="status" className="mx-auto mt-6 max-w-md rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
              Please sign in to roast a resume.
            </p>
          )}

          <div className="mt-8">
            {session ? (
              <Link href="/upload" className="inline-block rounded-full bg-accent px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-accent/30 transition hover:bg-accent-soft">
                Roast My Resume
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/upload" })}
                className="rounded-full bg-accent px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-accent/30 transition hover:bg-accent-soft"
              >
                Sign in with Google to start
              </button>
            )}
          </div>
        </section>

        <ol className="mt-16 grid gap-4 sm:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="rounded-2xl border border-line bg-panel p-5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-sm font-bold text-accent-soft">{i + 1}</span>
              <h2 className="mt-3 font-bold text-white">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}

export async function getServerSideProps({ req, res }) {
  const session = await getSession(req, res);
  return { props: { session: session ? JSON.parse(JSON.stringify(session)) : null } };
}
