import NextAuth from "next-auth";
import { authOptions } from "../../../lib/auth";

// NextAuth reads the catch-all part of the URL from a query param named "nextauth",
// but this file is named [...newAuth], so we copy the value across before handing over.
export default function handler(req, res) {
  req.query.nextauth = req.query.newAuth;
  return NextAuth(req, res, authOptions);
}
