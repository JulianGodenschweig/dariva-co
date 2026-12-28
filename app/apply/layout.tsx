import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apply to a Dariva Programme",
  description: "Submit an application for a Dariva learning and community programme in Namibia.",
  alternates: { canonical: "https://dariva.co/apply" },
};

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
