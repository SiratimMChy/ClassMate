"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const AUTH_ROUTES = new Set(["/login", "/register", "/forgot-password"]);
const NO_FOOTER_ROUTES = new Set(["/chatbot", "/compiler"]);

const TRANSPARENT_TOP_ROUTES = new Set([
  "/",
  "/cgpa",
  "/front-page",
  "/makeup-exam",
  "/permission",
  "/previous-questions",
  "/submit-question",
  "/study-materials",
  "/club-registration",
]);

export default function SiteShell({ children }) {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Auth pages and Admin routes render their own standalone / admin layout
  if (AUTH_ROUTES.has(pathname) || pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  const isDark = pathname === "/compiler";
  const hideFooter = NO_FOOTER_ROUTES.has(pathname);
  const transparentTop = TRANSPARENT_TOP_ROUTES.has(pathname);
  const homeLink = pathname === "/" ? "#home" : "/";

  return (
    <div
      className={`flex min-h-screen flex-col ${
        isDark ? "bg-obsidian-950 text-slate-100" : "bg-slate-50 text-zinc-900"
      }`}
    >
      <Navbar
        homeLink={homeLink}
        variant={isDark ? "dark" : "light"}
        transparentTop={transparentTop}
      />
      {children}
      {!hideFooter && <Footer />}
    </div>
  );
}
