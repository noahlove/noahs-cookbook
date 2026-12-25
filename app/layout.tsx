import type { Metadata, Viewport } from "next";
import { Recursive } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const recursive = Recursive({
  subsets: ["latin", "latin-ext"],
  axes: ["CASL", "MONO", "slnt", "CRSV"],
  variable: "--recursive",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://noahscookbook.com"),
  title: { default: "Noah’s Cookbook", template: "%s | Noah’s Cookbook" },
  description: "Recipes drawn as tables. Ingredients on the left, dinner on the right.",
  openGraph: { siteName: "Noah’s Cookbook", type: "website" },
  twitter: { card: "summary_large_image" }
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#dcebc9" },
    { media: "(prefers-color-scheme: dark)", color: "#10201a" }
  ]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={recursive.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link href="/" className="brand">
            <svg viewBox="0 0 28 24" aria-hidden="true">
              <path d="M1 1h10v7H1zM1 8h10v7H1zM1 15h10v8H1zM11 1h8v14h-8z" />
              <path className="solid" d="M19 1h8v22h-8z" />
              <path d="M11 15h8v8h-8z" />
            </svg>
            Noah’s Cookbook
          </Link>
          <nav aria-label="Main">
            <Link href="/#recipes">Recipes</Link>
            <Link href="/notation">How to read them</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <p>Cooked and typed up by Noah Love.</p>
          <p>
            Notation by Michael Chu of{" "}
            <a href="https://www.cookingforengineers.com">Cooking For Engineers</a>.
          </p>
        </footer>
      </body>
    </html>
  );
}
