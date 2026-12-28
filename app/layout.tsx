import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import SiteLayout from "@/components/layout/SiteLayout";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { org } from "@/lib/site";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.dariva.co"),
  title: {
    default: "Dariva.co | Mental Wellness for Namibia & Africa",
    template: "%s | Dariva.co",
  },
  description:
    "Dariva.co equips individuals, businesses and communities with practical mental wellness skills that improve emotional wellbeing, strengthen relationships, reduce workplace stress and help prevent Gender-Based Violence before crisis occurs.",
  keywords: [
    "Dariva",
    "Dariva.co",
    "mental wellness Namibia",
    "community counselling",
    "workplace wellness Namibia",
    "leadership development Africa",
    "GBV prevention",
    "gender-based violence prevention",
    "emotional intelligence training",
    "community counsellor programme",
    "personal growth course",
    "employee wellbeing Namibia",
  ],
  authors: [{ name: org.name }],
  creator: org.name,
  publisher: org.name,
  alternates: { canonical: "https://www.dariva.co" },
  openGraph: {
    title: "Dariva.co | Mental Wellness for Namibia & Africa",
    description:
      "Practical mental wellness skills for individuals, businesses and communities. Learn • Grow • Lead.",
    url: "https://www.dariva.co",
    siteName: org.name,
    images: [
      {
        url: "/images/hero-plains.jpg",
        width: 1200,
        height: 630,
        alt: "Dariva.co — mental wellness across Namibia and Africa",
      },
    ],
    locale: "en_NA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dariva.co | Mental Wellness for Namibia & Africa",
    description:
      "Practical mental wellness skills for individuals, businesses and communities.",
    images: ["/images/hero-plains.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: "u4vbbviY7jzg_36WK7d8KQhJECTOEGOx_sLckGOOI7o",
  },
};

const schemaOrgData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NGO",
      "@id": "https://www.dariva.co/#organization",
      name: org.name,
      url: "https://www.dariva.co",
      logo: {
        "@type": "ImageObject",
        url: "https://www.dariva.co/favicon.png",
        width: 512,
        height: 512,
      },
      description: org.about,
      email: org.email,
      telephone: "+264-81-340-4364",
      sameAs: [],
      areaServed: { "@type": "Country", name: "Namibia" },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+264-81-340-4364",
        email: org.email,
        contactType: "general",
        availableLanguage: ["English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://www.dariva.co/#website",
      url: "https://www.dariva.co",
      name: org.name,
      publisher: { "@id": "https://www.dariva.co/#organization" },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`}>
      <head>
        <link rel="icon" href={`${basePath}/favicon.ico`} sizes="32x32" />
        <link
          rel="icon"
          href={`${basePath}/favicon.png`}
          type="image/png"
          sizes="512x512"
        />
        <link rel="apple-touch-icon" href={`${basePath}/favicon.png`} />
        <meta name="theme-color" content="#070b14" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrgData) }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteLayout>{children}</SiteLayout>
        <WhatsAppButton />
      </body>
    </html>
  );
}
