"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, Terminal } from "lucide-react";
import {
  DIFFICULTY_STYLES,
  STATUS_STYLES,
  DOMAIN_COLOR_CLASSES,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SearchResult {
  id: string;
  code: string;
  title: string;
  authorName: string;
  difficulty: string;
  status: string;
  infraHost: string;
  infraPort: number | null;
  domain: {
    name: string;
    slug: string;
    color: string;
  };
}

interface CommandSearchProps {
  open: boolean;
  onClose: () => void;
}

export function CommandSearch({ open, onClose }: CommandSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchResults = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "20" });
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/challenges?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.challenges || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      fetchResults(query);
    }, 150);
    return () => clearTimeout(timer);
  }, [query, open, fetchResults]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm pt-16 sm:pt-24 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3">
          <Search className="h-5 w-5 text-emerald-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by code (WEB-042), title, author, port, or tag..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-zinc-800/60">
          {loading ? (
            <div className="p-6 text-center text-sm text-zinc-400">
              Searching challenges...
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500">
              No challenges match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((ch) => {
              const domainColor =
                DOMAIN_COLOR_CLASSES[ch.domain.color]?.badge ??
                "bg-zinc-800 text-zinc-300 border-zinc-700";
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push(`/challenges/${ch.id}`);
                  }}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-zinc-800/60 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {ch.code}
                      </span>
                      <span className="truncate font-medium text-sm text-zinc-100">
                        {ch.title}
                      </span>
                      <span
                        className={cn(
                          "rounded border px-1.5 py-0.5 text-[10px] font-medium",
                          domainColor
                        )}
                      >
                        {ch.domain.name}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                      <span>by {ch.authorName}</span>
                      {(ch.infraHost || ch.infraPort) && (
                        <span className="flex items-center gap-1 font-mono text-zinc-300">
                          <Terminal className="h-3 w-3 text-zinc-500" />
                          {ch.infraHost}
                          {ch.infraPort ? `:${ch.infraPort}` : ""}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                        DIFFICULTY_STYLES[ch.difficulty] || ""
                      )}
                    >
                      {ch.difficulty}
                    </span>
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                        STATUS_STYLES[ch.status] || ""
                      )}
                    >
                      {ch.status.replace("_", " ")}
                    </span>
                    <ArrowRight className="h-4 w-4 text-zinc-500" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
