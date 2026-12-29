import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { loginUser } from "@/actions/server/auth";
import { collections, dbConnect, isMongoConfigured } from "@/lib/dbConnect";

const providers = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null;
      return await loginUser({
        email: credentials.email,
        password: credentials.password,
      });
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

export const authOptions = {
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET || "classmate-dev-secret-change-in-production",
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (!user?.email) return false;
      if (account?.provider === "credentials") return true;

      if (!isMongoConfigured()) return true;

      const normalizedEmail = user.email.toLowerCase();
      const usersCollection = await dbConnect(collections.USERS);
      const existing = await usersCollection.findOne({ email: normalizedEmail });

      if (existing) {
        await usersCollection.updateOne(
          { _id: existing._id },
          {
            $addToSet: { providers: account?.provider },
            $set: existing.image ? {} : { image: user.image || null },
          }
        );
        return true;
      }

      const result = await usersCollection.insertOne({
        provider: account?.provider || "google",
        providers: [account?.provider || "google"],
        email: normalizedEmail,
        name: user.name || normalizedEmail.split("@")[0],
        image: user.image || null,
        role: "student",
        createdAt: new Date().toISOString(),
      });
      return result.acknowledged;
    },
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "google" && user.email && isMongoConfigured()) {
          const normalizedEmail = user.email.toLowerCase();
          const usersCollection = await dbConnect(collections.USERS);
          const dbUser = await usersCollection.findOne({ email: normalizedEmail });
          token.id = dbUser?._id?.toString() || user.id;
          token.role = dbUser?.role || "student";
          token.email = dbUser?.email || normalizedEmail;
          token.name = dbUser?.name || user.name;
        } else {
          token.id = user.id;
          token.role = user.role || "student";
          token.email = user.email?.toLowerCase();
          token.name = user.name;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role || "student";
        session.user.email = token.email;
        session.user.name = token.name;
      }
      return session;
    },
  },
};
