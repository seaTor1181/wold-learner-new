// src/app/layout.tsx
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import HeaderProgress from "../components/HeaderProgress"; // client component showing Points/Streak

export const metadata: Metadata = {
  title: "Wold Learner",
  description: "Early literacy practice",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lettersOnly = process.env.NEXT_PUBLIC_LETTERS_ONLY === "true";

  return (
    <html lang="en">
      <body className="min-h-dvh bg-white text-gray-900">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3">
            <nav className="flex items-center gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 hover:bg-gray-50"
              >
                <span role="img" aria-label="home">🏠</span>
                <span>Home — בית</span>
              </Link>

              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 hover:bg-gray-50"
              >
                <span role="img" aria-label="settings">⚙️</span>
                <span>Admin</span>
              </Link>

              {/* Hide Words link in letters-only mode */}
              {!lettersOnly && (
                <Link
                  href="/words"
                  className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 hover:bg-gray-50"
                >
                  <span role="img" aria-label="abc">🔤</span>
                  <span>Words</span>
                </Link>
              )}
            </nav>

            {/* Live Points / Streak */}
            <div className="text-sm">
              <HeaderProgress />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
