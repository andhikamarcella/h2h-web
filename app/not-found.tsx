import Link from "next/link";
import { Heart } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4 py-12">
      <div className="glass-card w-full rounded-[2.25rem] p-10 text-center">
        <Heart className="mx-auto h-12 w-12 fill-pink-300 text-pink-500" />
        <h1 className="font-display mt-4 text-4xl font-bold text-[#162442]">404 — Page Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This corner of the H2H Universe hasn&apos;t been charted yet. Let&apos;s head back to the
          main portal!
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="glossy-btn rounded-full px-6 py-2.5 text-xs font-bold">
            Return Home
          </Link>
          <Link href="/ai" className="glossy-pink-btn rounded-full px-6 py-2.5 text-xs font-bold">
            Open AI Studio
          </Link>
        </div>
      </div>
    </div>
  );
}
