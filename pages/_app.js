import { SessionProvider } from "next-auth/react";
import "../styles/globals.css";

// pageProps.session is filled in on the server by getServerSideProps, so the header
// knows who is signed in without a flash of "Sign in".
export default function App({ Component, pageProps: { session, ...pageProps } }) {
  return (
    <SessionProvider session={session}>
      <Component {...pageProps} />
    </SessionProvider>
  );
}
