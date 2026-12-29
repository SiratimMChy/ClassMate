import { Toaster } from "sonner";
import NextAuthProvider from "@/components/providers/NextAuthProvider";
import { AuthProvider } from "@/context/AuthContext";
import SiteShell from "@/components/layouts/SiteShell";
import "./globals.css";

export const metadata = {
  title: "ClassMate Pro — Academic Collaboration Platform",
  description:
    "Unified university academic hub for past exam papers, study resources, AI tutoring, online code compiler, CGPA planning, and campus forms.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.1/css/all.min.css"
        />
      </head>
      <body className="bg-slate-50 text-zinc-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
        <NextAuthProvider>
          <AuthProvider>
            <SiteShell>{children}</SiteShell>
            <Toaster position="top-right" richColors closeButton />
          </AuthProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
