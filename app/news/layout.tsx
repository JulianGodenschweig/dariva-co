import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dariva Newsroom",
  description: "Read programme announcements, community stories and updates published by Dariva.",
  alternates: { canonical: "https://dariva.co/news" },
};

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
