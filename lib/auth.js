import GoogleProvider from "next-auth/providers/google";
import { getServerSession } from "next-auth/next";

// One place that describes how sign-in works. Used by the NextAuth route and by every
// page/API route that needs to know who the user is.
export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  // JWT sessions: the login lives in a signed cookie, so no database table is needed for users.
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  // Send signed-out visitors to the home page, which has the "Sign in with Google" button.
  pages: { signIn: "/" },
  callbacks: {
    // Expose the stable Google user id (token.sub) so we can tag each roast with its owner.
    async session({ session, token }) {
      if (session.user) session.user.id = token.sub;
      return session;
    },
  },
};

export function getSession(req, res) {
  return getServerSession(req, res, authOptions);
}
