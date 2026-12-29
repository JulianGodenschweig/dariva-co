"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const standaloneRoutes = new Set([
  "/",
  "/review",
  "/portal",
  "/apply",
  "/book",
  "/contact",
  "/news",
  "/opportunities"
]);

export default function SiteLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname && standaloneRoutes.has(pathname)) return <>{children}</>;
  return (
    <>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
