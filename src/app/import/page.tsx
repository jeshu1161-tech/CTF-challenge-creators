"use client";

import { useState } from "react";
import Link from "next/link";
import { Upload, CheckCircle2, AlertCircle, FileCode2 } from "lucide-react";

const SAMPLE_JSON = `[
  {
    "domain": "web",
    "code": "WEB-002",
    "title": "Header Spoof",
    "authorName": "Jeshu",
    "difficulty": "EASY",
    "points": 100,
    "status": "VERIFIED",
    "flag": "xploitx{x_forwarded_for_bypass}",
    "description": "Only localhost can access /admin.",
    "solutionNotes": "Send X-Forwarded-For: 127.0.0.1",
    "commonPitfalls": "Using X-Real-IP instead of X-Forwarded-For.",
    "allowedHints": "Check how reverse proxies pass client IPs.",
    "infraHost": "web002.xploitx.ctf",
    "infraPort": 8082,
    "tags": "headers,ssrf"
  }
]`;

const SAMPLE_YAML = `- domain: network
  code: NET-001
  title: Rogue Beacon
  authorName: NetLead
  difficulty: MEDIUM
  points: 200
  status: IN_REVIEW
  flag: xploitx{dns_exfil_decoded}
  description: Inspect the capture for hidden DNS queries.
  solutionNotes: Filter by dns.qry.name in Wireshark and base64 decode subdomains.
  commonPitfalls: Ignoring TXT records.
  allowedHints: Look closely at DNS traffic.
  tags: pcap,dns`;

export default function BulkImportPage() {
  const [format, setFormat] = useState<"json" | "yaml">("json");
  const [payload, setPayload] = useState(SAMPLE_JSON);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{
    created: number;
    skipped: number;
    errors: string[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (file.name.endsWith(".yml") || file.name.endsWith(".yaml")) {
      setFormat("yaml");
    } else {
      setFormat("json");
    }
    setPayload(text);
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setImporting(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format, payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Import failed");
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">
          Bulk Import Challenges
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Rapidly onboard batches of challenges across all 8 domains using JSON
          or YAML. Existing challenge codes will be updated (upserted).
        </p>
      </div>

      <form
        onSubmit={handleImport}
        className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFormat("json");
                setPayload(SAMPLE_JSON);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                format === "json"
                  ? "bg-emerald-500 text-zinc-950"
                  : "border border-zinc-700 bg-zinc-950 text-zinc-300"
              }`}
            >
              JSON Format
            </button>
            <button
              type="button"
              onClick={() => {
                setFormat("yaml");
                setPayload(SAMPLE_YAML);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                format === "yaml"
                  ? "bg-emerald-500 text-zinc-950"
                  : "border border-zinc-700 bg-zinc-950 text-zinc-300"
              }`}
            >
              YAML Format
            </button>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800">
            <FileCode2 className="h-4 w-4 text-emerald-400" />
            Load .json / .yml file
            <input
              type="file"
              accept=".json,.yml,.yaml"
              onChange={handleFilePick}
              className="hidden"
            />
          </label>
        </div>

        <textarea
          rows={14}
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200 focus:border-emerald-500 focus:outline-none"
        />

        <div className="flex items-center justify-between">
          <p className="text-xs text-zinc-500">
            Valid domain values: network, web, pwn, osint, crypto, steg,
            digital-forensics, misc
          </p>
          <button
            type="submit"
            disabled={importing}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            {importing ? "Importing..." : "Run Import"}
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Import Complete: {result.created} created/updated, {result.skipped}{" "}
            skipped
          </div>
          {result.errors.length > 0 && (
            <ul className="list-disc pl-5 text-xs text-amber-300 space-y-1">
              {result.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
          <div className="pt-2">
            <Link
              href="/challenges"
              className="text-xs font-semibold text-emerald-400 hover:underline"
            >
              View imported challenges →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
