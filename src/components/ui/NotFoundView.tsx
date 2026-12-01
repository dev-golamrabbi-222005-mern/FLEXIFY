import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass, AlertTriangle } from "lucide-react";

interface NotFoundViewProps {
  backHref?: string;
  backLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  fullScreen?: boolean;
}

export function NotFoundView({
  backHref = "/",
  backLabel = "Back to Home",
  secondaryHref = "/exercises",
  secondaryLabel = "Explore Exercises",
  fullScreen = true,
}: NotFoundViewProps) {
  return (
    <section
      className={`${
        fullScreen ? "min-h-screen" : "min-h-[75vh]"
      } relative flex items-center justify-center bg-[var(--bg-primary)] px-6 py-16 overflow-hidden`}
    >
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-20"
        style={{ background: "var(--primary)" }}
      />

      <div className="relative z-10 w-full max-w-lg card-glass border border-[var(--border-color)] rounded-3xl p-8 md:p-10 text-center shadow-2xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 text-[var(--primary)]">
          <AlertTriangle size={30} />
        </div>

        <p className="text-xs font-black uppercase tracking-[0.28em] text-[var(--primary)]">
          Error 404
        </p>

        <h1 className="mt-2 text-4xl md:text-5xl font-black tracking-tight text-[var(--text-primary)]">
          Page Not Found
        </h1>

        <p className="mt-4 text-sm md:text-base leading-relaxed text-[var(--text-secondary)]">
          The page or workout route you&apos;re looking for doesn&apos;t exist, was moved, or the URL might be misspelled.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={backHref}
            className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 font-bold rounded-xl shadow-lg"
          >
            <ArrowLeft size={16} />
            <span>{backLabel}</span>
          </Link>

          <Link
            href={secondaryHref}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--primary)] transition-colors"
          >
            <Compass size={16} className="text-[var(--primary)]" />
            <span>{secondaryLabel}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
