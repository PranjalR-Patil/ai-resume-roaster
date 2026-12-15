import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Header() {
  const { data: session } = useSession();

  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
      <Link href="/" className="text-base font-extrabold tracking-tight text-white">
        AI Resume <span className="text-accent-soft">Roaster</span>
      </Link>

      <nav className="flex items-center gap-3 text-sm">
        {session ? (
          <>
            <Link href="/upload" className="hidden font-semibold text-muted transition hover:text-white sm:block">
              My roasts
            </Link>
            {session.user.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={session.user.image} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full border border-line" />
            )}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="rounded-full border border-line px-4 py-1.5 font-semibold text-muted transition hover:border-accent/60 hover:text-white"
            >
              Sign out
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/upload" })}
            className="rounded-full border border-accent/60 px-4 py-1.5 font-semibold text-accent-soft transition hover:bg-accent/10"
          >
            Sign in
          </button>
        )}
      </nav>
    </header>
  );
}
