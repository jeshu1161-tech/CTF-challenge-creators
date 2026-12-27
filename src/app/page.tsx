"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  PlusCircle,
  Upload,
  ArrowUpRight,
  Layers,
} from "lucide-react";
import { DOMAIN_COLOR_CLASSES, DIFFICULTY_STYLES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface DomainSummary {
  id: string;
  name: string;
  slug: string;
  codePrefix: string;
  description: string;
  color: string;
  targetCount: number;
  counts: {
    total: number;
    DRAFT: number;
    IN_REVIEW: number;
    VERIFIED: number;
    BROKEN: number;
    ARCHIVED: number;
  };
}

interface BrokenChallenge {
  id: string;
  code: string;
  title: string;
  authorName: string;
  difficulty: string;
  domain: { name: string; color: string };
}

export default function DashboardPage() {
  const [domains, setDomains] = useState<DomainSummary[]>([]);
  const [broken, setBroken] = useState<BrokenChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [domRes, brokenRes] = await Promise.all([
          fetch("/api/domains"),
          fetch("/api/challenges?status=BROKEN&limit=10"),
        ]);

        if (!domRes.ok) throw new Error("Failed to load domains");
        const domData = await domRes.json();
        setDomains(domData.domains || []);

        if (brokenRes.ok) {
          const brokenData = await brokenRes.json();
          setBroken(brokenData.challenges || []);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Database connection failed. Check DATABASE_URL."
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalTarget = domains.reduce((acc, d) => acc + d.targetCount, 0) || 720;
  const totalCreated = domains.reduce((acc, d) => acc + d.counts.total, 0);
  const totalVerified = domains.reduce((acc, d) => acc + d.counts.VERIFIED, 0);
  const totalInReview = domains.reduce((acc, d) => acc + d.counts.IN_REVIEW, 0);
  const totalBroken = domains.reduce((acc, d) => acc + d.counts.BROKEN, 0);
  const overallPct = Math.min(100, Math.round((totalCreated / totalTarget) * 100));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            XploitX 2.0 — Command Center
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage all 720 CTF challenges across 8 domains and resolve
            participant doubts in real time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/challenges/new"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Upload Challenge
          </Link>
          <Link
            href="/import"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            <Upload className="h-4 w-4" />
            Bulk Import
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <p className="font-semibold">Connection Notice</p>
          <p className="mt-1 text-red-200/90">{error}</p>
        </div>
      )}

      {/* Overall Progress & KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
            <span>TOTAL CHALLENGES</span>
            <Layers className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-zinc-100">
              {totalCreated}
            </span>
            <span className="text-sm text-zinc-500">/ {totalTarget}</span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
            <span>VERIFIED &amp; READY</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-400">
            {totalVerified}
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            Tested and ready for live CTF
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
            <span>IN REVIEW</span>
            <Clock className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-sky-400">
            {totalInReview}
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            Awaiting QA / flag verification
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
            <span>BROKEN / FLAGGED</span>
            <AlertTriangle className="h-4 w-4 text-red-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-red-400">
            {totalBroken}
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            Needs immediate creator attention
          </p>
        </div>
      </div>

      {/* Broken Challenge Alerts */}
      {broken.length > 0 && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-300">
            <AlertTriangle className="h-4 w-4" />
            Active Broken Challenge Alerts ({broken.length})
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {broken.map((ch) => (
              <Link
                key={ch.id}
                href={`/challenges/${ch.id}`}
                className="flex items-center justify-between rounded-lg border border-red-500/20 bg-zinc-900/80 px-3 py-2 hover:border-red-500/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-red-400">
                      {ch.code}
                    </span>
                    <span className="truncate text-sm font-medium text-zinc-100">
                      {ch.title}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    {ch.domain.name} • by {ch.authorName}
                  </p>
                </div>
                <span
                  className={cn(
                    "ml-2 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                    DIFFICULTY_STYLES[ch.difficulty] || ""
                  )}
                >
                  {ch.difficulty}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 8 Domains Grid */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-100">
            8 CTF Domains
          </h2>
          <Link
            href="/challenges"
            className="text-sm text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
          >
            View all challenges <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-44 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/50"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {domains.map((domain) => {
              const colors =
                DOMAIN_COLOR_CLASSES[domain.color] ??
                DOMAIN_COLOR_CLASSES.emerald;
              const pct = Math.min(
                100,
                Math.round((domain.counts.total / domain.targetCount) * 100)
              );
              return (
                <Link
                  key={domain.id}
                  href={`/challenges?domain=${domain.slug}`}
                  className={cn(
                    "group flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 transition-all hover:bg-zinc-900",
                    colors.border
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "rounded-md border px-2 py-0.5 font-mono text-xs font-bold",
                          colors.badge
                        )}
                      >
                        {domain.codePrefix}
                      </span>
                      <span className="text-xs font-medium text-zinc-400">
                        {domain.counts.total} / {domain.targetCount}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-semibold text-zinc-100 group-hover:text-white">
                      {domain.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                      {domain.description}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className={cn("h-full transition-all", colors.bar)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" />
                        {domain.counts.VERIFIED} verified
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3 w-3 text-zinc-500" />
                        {domain.counts.DRAFT} draft
                      </span>
                      {domain.counts.BROKEN > 0 && (
                        <span className="text-red-400 font-semibold">
                          {domain.counts.BROKEN} broken
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
