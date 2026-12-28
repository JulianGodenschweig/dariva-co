import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Dariva",
  description: "Contact Dariva Community Counselling about programmes, partnerships, workplace wellness and volunteering.",
  alternates: { canonical: "https://dariva.co/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
