"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[65vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full card-glass border border-[var(--border-color)] rounded-3xl p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <AlertCircle size={24} />
        </div>
        <h2 className="text-xl font-black text-[var(--text-primary)]">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          An unexpected rendering error occurred while loading this view.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold cursor-pointer"
        >
          <RefreshCw size={15} />
          <span>Try Again</span>
        </button>
      </div>
    </div>
  );
}
