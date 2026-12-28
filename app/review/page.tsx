import type { Metadata } from "next";
import "./review.css";
import ReviewExperience from "./ReviewExperience";

export const metadata: Metadata = {
  title: "Dariva Flow — Private Design Review",
  description: "A non-production design concept for Dariva.co. Prepared for stakeholder review.",
  robots: { index: false, follow: false },
};

export default function ReviewPage() {
  return <ReviewExperience />;
}
