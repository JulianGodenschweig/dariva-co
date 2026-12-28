import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Request a Dariva Session",
  description: "Request a coaching, workplace wellness or partnership conversation with Dariva in Namibia.",
  alternates: { canonical: "https://dariva.co/book" },
};

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return children;
}
