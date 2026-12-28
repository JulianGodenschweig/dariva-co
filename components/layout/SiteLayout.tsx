"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function SiteLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const standaloneRoutes = ["/", "/", "/review", "/portal", "/apply", "/news", "/opportunities", "/contact"];
  if (standaloneRoutes.includes(pathname) || pathname.startsWith("/opportunities/")) return <>{children}</>;
  return (
    <>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
