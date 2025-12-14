// src/app/words/page.tsx
import { redirect } from "next/navigation";

export const dynamic = "force-static";

export default function WordsPage() {
  if (process.env.NEXT_PUBLIC_LETTERS_ONLY === "true") {
    redirect("/letters");
  }
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm max-w-[700px] mx-auto">
      <div className="text-lg font-semibold mb-2">Words</div>
      <p className="text-sm text-gray-600">
        Words aren’t part of Sprint 1. Set{" "}
        <code>NEXT_PUBLIC_LETTERS_ONLY=false</code> to work on this section.
      </p>
    </div>
  );
}
