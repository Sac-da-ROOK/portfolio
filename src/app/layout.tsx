import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import SeoStructuredData from "@/components/SeoStructuredData";
import PerformanceMonitor from "@/components/PerformanceMonitor";
import EasterEggs from "@/components/EasterEggs";
import PageTransitionProvider from "@/components/PageTransitionProvider";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import BackToTopButton from "@/components/BackToTopButton";
import InteractiveCursor from "@/components/InteractiveCursor";
import AmbientBackground from "@/components/AmbientBackground";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://aarushsrivastava.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aarush Srivastava — STEM Portfolio",
    template: "%s | Aarush Srivastava",
  },
  description:
    "A premium personal STEM portfolio featuring projects, competitions, robotics, chess, and long-term learning progress.",
  applicationName: "Aarush Srivastava STEM Portfolio",
  keywords: [
    "Aarush Srivastava",
    "student STEM portfolio",
    "mathematics",
    "robotics",
    "science competitions",
    "chess",
    "learning journal",
    "projects",
  ],
  creator: "Aarush Srivastava",
  authors: [
    { name: "Aarush Srivastava", url: "https://aarushsrivastava.dev" },
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Aarush Srivastava — STEM Portfolio",
    description:
      "A premium personal STEM portfolio featuring projects, competitions, robotics, chess, and learning milestones.",
    url: siteUrl,
    siteName: "Aarush Srivastava STEM Portfolio",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Aarush Srivastava portfolio preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aarush Srivastava — STEM Portfolio",
    description:
      "A premium personal STEM portfolio featuring projects, competitions, robotics, chess, and learning milestones.",
    creator: "@Sac_da_ROOK",
    images: [`${siteUrl}/og-image.png`],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/apple-touch-icon.png",
    other: [
      {
        rel: "manifest",
        url: "/manifest.json",
      },
    ],
  },
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  themeColor: "#fef3c7",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col overflow-x-hidden">
        <PerformanceMonitor />
        <SeoStructuredData />
        <ScrollProgressBar />
        <BackToTopButton />
        <InteractiveCursor />
        <AmbientBackground />
        <EasterEggs />
        <a href="#main-content" className="skip-link sr-only focus:not-sr-only fixed left-4 top-4 z-50 rounded-md bg-white/5 px-3 py-2 text-sm text-white">Skip to main content</a>
        <PageTransitionProvider>{children}</PageTransitionProvider>

        <footer className="border-t border-slate-200 bg-white/80 text-slate-700 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <p className="font-semibold text-slate-900">Aarush Srivastava</p>
              <p className="mt-1 text-slate-600">STEM portfolio, projects, research, and journal.</p>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-3 text-sm">
              <a href="/#about" className="rounded-full px-2 py-1 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">About</a>
              <a href="/academics" className="rounded-full px-2 py-1 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Academics</a>
              <a href="/projects" className="rounded-full px-2 py-1 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Projects</a>
              <a href="/research" className="rounded-full px-2 py-1 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Research</a>
              <a href="/lab-journal" className="rounded-full px-2 py-1 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Journal</a>
              <Link href="/release-notes" className="rounded-full px-2 py-1 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Release Notes</Link>
              <a href="/#contact" className="rounded-full px-2 py-1 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">Contact</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
