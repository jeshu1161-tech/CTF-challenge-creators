"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  PlusCircle,
  Terminal,
  Paperclip,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import {
  DIFFICULTIES,
  STATUSES,
  DIFFICULTY_STYLES,
  STATUS_STYLES,
  DOMAIN_COLOR_CLASSES,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

interface DomainOption {
  id: string;
  name: string;
  slug: string;
  codePrefix: string;
}

interface ChallengeRow {
  id: string;
  code: string;
  title: string;
  authorName: string;
  difficulty: string;
  points: number;
  status: string;
  infraHost: string;
  infraPort: number | null;
  tags: string;
  domain: {
    name: string;
    slug: string;
    color: string;
  };
  _count: {
    files: number;
    clarifications: number;
  };
}

function ChallengesDirectoryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [domains, setDomains] = useState<DomainOption[]>([]);
  const [challenges, setChallenges] = useState<ChallengeRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [domainFilter, setDomainFilter] = useState(
    searchParams.get("domain") || "all"
  );
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "ALL"
  );
  const [difficultyFilter, setDifficultyFilter] = useState(
    searchParams.get("difficulty") || "ALL"
  );
  const [q, setQ] = useState(searchParams.get("q") || "");

  useEffect(() => {
    fetch("/api/domains")
      .then((r) => r.json())
      .then((d) => setDomains(d.domains || []))
      .catch(() => {});
  }, []);

  const loadChallenges = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "500" });
      if (domainFilter !== "all") params.set("domain", domainFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (difficultyFilter !== "ALL")
        params.set("difficulty", difficultyFilter);
      if (q.trim()) params.set("q", q.trim());

      const res = await fetch(`/api/challenges?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setChallenges(data.challenges || []);
      }
    } finally {
      setLoading(false);
    }
  }, [domainFilter, statusFilter, difficultyFilter, q]);

  useEffect(() => {
    const timer = setTimeout(loadChallenges, 150);
    return () => clearTimeout(timer);
  }, [loadChallenges]);

  const updateUrl = (nextDomain: string) => {
    setDomainFilter(nextDomain);
    const params = new URLSearchParams();
    if (nextDomain !== "all") params.set("domain", nextDomain);
    router.replace(`/challenges${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">
            Challenge Directory
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Flags are hidden in list view. Click any challenge to open Support
            Mode.
          </p>
        </div>
        <Link
          href="/challenges/new"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors self-start"
        >
          <PlusCircle className="h-4 w-4" />
          Upload Challenge
        </Link>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Code, title, author, port, tag..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={domainFilter}
          onChange={(e) => updateUrl(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
        >
          <option value="all">All 8 Domains</option>
          {domains.map((d) => (
            <option key={d.id} value={d.slug}>
              {d.name} ({d.codePrefix})
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
        >
          <option value="ALL">All Difficulties</option>
          {DIFFICULTIES.map((diff) => (
            <option key={diff} value={diff}>
              {diff}
            </option>
          ))}
        </select>
      </div>

      {/* Results Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-400">
            Loading challenges...
          </div>
        ) : challenges.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-zinc-400">
              No challenges found matching your filters.
            </p>
            <Link
              href="/challenges/new"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300"
            >
              <PlusCircle className="h-4 w-4" />
              Create the first challenge
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-800 bg-zinc-950/60 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Title &amp; Author</th>
                  <th className="px-4 py-3">Domain</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Infra</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {challenges.map((ch) => {
                  const domColor =
                    DOMAIN_COLOR_CLASSES[ch.domain.color]?.badge ??
                    "bg-zinc-800 text-zinc-300 border-zinc-700";
                  return (
                    <tr
                      key={ch.id}
                      className="hover:bg-zinc-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-bold text-emerald-400 whitespace-nowrap">
                        {ch.code}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/challenges/${ch.id}`}
                          className="font-medium text-zinc-100 hover:text-emerald-400"
                        >
                          {ch.title}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-zinc-400">
                          <span>by {ch.authorName}</span>
                          <span>{ch.points} pts</span>
                          {ch._count.files > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Paperclip className="h-3 w-3" />
                              {ch._count.files}
                            </span>
                          )}
                          {ch._count.clarifications > 0 && (
                            <span className="inline-flex items-center gap-1 text-sky-400">
                              <MessageSquare className="h-3 w-3" />
                              {ch._count.clarifications}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            "rounded border px-2 py-0.5 text-xs font-medium",
                            domColor
                          )}
                        >
                          {ch.domain.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            "rounded border px-2 py-0.5 text-xs font-semibold",
                            DIFFICULTY_STYLES[ch.difficulty] || ""
                          )}
                        >
                          {ch.difficulty}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-300 whitespace-nowrap">
                        {ch.infraHost || ch.infraPort ? (
                          <span className="inline-flex items-center gap-1">
                            <Terminal className="h-3 w-3 text-zinc-500" />
                            {ch.infraHost}
                            {ch.infraPort ? `:${ch.infraPort}` : ""}
                          </span>
                        ) : (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            "rounded border px-2 py-0.5 text-xs font-semibold",
                            STATUS_STYLES[ch.status] || ""
                          )}
                        >
                          {ch.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/challenges/${ch.id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300 transition-colors"
                        >
                          Open <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChallengesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-zinc-400">
          Loading directory...
        </div>
      }
    >
      <ChallengesDirectoryContent />
    </Suspense>
  );
}
