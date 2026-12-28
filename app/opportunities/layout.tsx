import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Opportunities in Namibia",
  description: "Explore verified jobs, internships, volunteering, mentorship and training opportunities through Dariva.",
  alternates: { canonical: "https://dariva.co/opportunities" },
};

export default function OpportunitiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
