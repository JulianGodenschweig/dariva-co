import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dariva Member Portal",
  description: "Secure sign-in and learner, coach, partner and administrator access for the Dariva digital platform.",
  alternates: { canonical: "https://dariva.co/portal" },
  robots: { index: false, follow: false },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
