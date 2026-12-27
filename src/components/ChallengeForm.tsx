"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { DIFFICULTIES, STATUSES } from "@/lib/constants";

interface DomainOption {
  id: string;
  name: string;
  slug: string;
  codePrefix: string;
}

export interface ChallengeFormValues {
  id?: string;
  code: string;
  title: string;
  domainId: string;
  authorName: string;
  authorContact: string;
  difficulty: string;
  points: number;
  status: string;
  description: string;
  flag: string;
  flagFormat: string;
  solutionNotes: string;
  commonPitfalls: string;
  allowedHints: string;
  infraHost: string;
  infraPort: string;
  containerName: string;
  externalFileUrl: string;
  tags: string;
}

interface ChallengeFormProps {
  mode: "create" | "edit";
  initialValues?: Partial<ChallengeFormValues>;
}

export function ChallengeForm({ mode, initialValues }: ChallengeFormProps) {
  const router = useRouter();
  const [domains, setDomains] = useState<DomainOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<ChallengeFormValues>({
    code: initialValues?.code ?? "",
    title: initialValues?.title ?? "",
    domainId: initialValues?.domainId ?? "",
    authorName: initialValues?.authorName ?? "",
    authorContact: initialValues?.authorContact ?? "",
    difficulty: initialValues?.difficulty ?? "MEDIUM",
    points: initialValues?.points ?? 100,
    status: initialValues?.status ?? "DRAFT",
    description: initialValues?.description ?? "",
    flag: initialValues?.flag ?? "",
    flagFormat: initialValues?.flagFormat ?? "xploitx{...}",
    solutionNotes: initialValues?.solutionNotes ?? "",
    commonPitfalls: initialValues?.commonPitfalls ?? "",
    allowedHints: initialValues?.allowedHints ?? "",
    infraHost: initialValues?.infraHost ?? "",
    infraPort: initialValues?.infraPort ?? "",
    containerName: initialValues?.containerName ?? "",
    externalFileUrl: initialValues?.externalFileUrl ?? "",
    tags: initialValues?.tags ?? "",
  });

  useEffect(() => {
    fetch("/api/domains")
      .then((r) => r.json())
      .then((d) => {
        const list: DomainOption[] = d.domains || [];
        setDomains(list);
        if (!form.domainId && list.length > 0) {
          setForm((prev) => ({ ...prev, domainId: list[0].id }));
        }
      })
      .catch(() => {});
  }, [form.domainId]);

  const update = (field: keyof ChallengeFormValues, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const endpoint =
        mode === "create"
          ? "/api/challenges"
          : `/api/challenges/${initialValues?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          infraPort: form.infraPort ? Number(form.infraPort) : null,
          points: Number(form.points) || 100,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save challenge");
      }

      router.push(`/challenges/${data.challenge.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save challenge");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={
            mode === "edit" && initialValues?.id
              ? `/challenges/${initialValues.id}`
              : "/challenges"
          }
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {mode === "create" ? "Create Challenge" : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <h2 className="text-base font-semibold text-zinc-100">
          1. Challenge Identity &amp; Metadata
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Domain *
            </label>
            <select
              required
              value={form.domainId}
              onChange={(e) => update("domainId", e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            >
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.codePrefix})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Challenge Code (leave blank to auto-generate)
            </label>
            <input
              value={form.code}
              onChange={(e) => update("code", e.target.value)}
              placeholder="e.g. WEB-042"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => update("status", e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Challenge Title *
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="e.g. Cookie Monster's Vault"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Difficulty
              </label>
              <select
                value={form.difficulty}
                onChange={(e) => update("difficulty", e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
              >
                {DIFFICULTIES.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Points
              </label>
              <input
                type="number"
                value={form.points}
                onChange={(e) => update("points", Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Author Name *
            </label>
            <input
              required
              value={form.authorName}
              onChange={(e) => update("authorName", e.target.value)}
              placeholder="e.g. Jeshu"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Author Contact (Discord / Handle)
            </label>
            <input
              value={form.authorContact}
              onChange={(e) => update("authorContact", e.target.value)}
              placeholder="e.g. @jeshu"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Tags (comma-separated)
            </label>
            <input
              value={form.tags}
              onChange={(e) => update("tags", e.target.value)}
              placeholder="e.g. jwt, sqli, docker"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Flag & Prompt */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <h2 className="text-base font-semibold text-zinc-100">
          2. Flag &amp; Participant Prompt
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Flag *
            </label>
            <input
              required
              value={form.flag}
              onChange={(e) => update("flag", e.target.value)}
              placeholder="xploitx{example_flag_here}"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-emerald-300 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Flag Format
            </label>
            <input
              value={form.flagFormat}
              onChange={(e) => update("flagFormat", e.target.value)}
              placeholder="xploitx{...}"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            Participant Description (Markdown)
          </label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Describe the challenge scenario as participants will see it..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Live CTF Support & Doubt Notes */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <h2 className="text-base font-semibold text-zinc-100">
          3. Internal Support &amp; Doubt-Clarification Notes
        </h2>
        <p className="text-xs text-zinc-400">
          Help fellow tech members clarify participant doubts even if you are
          offline.
        </p>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            Expected Solution / Walkthrough
          </label>
          <textarea
            rows={4}
            value={form.solutionNotes}
            onChange={(e) => update("solutionNotes", e.target.value)}
            placeholder="Step-by-step solve path, key payloads, or script usage..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Common Participant Pitfalls
            </label>
            <textarea
              rows={3}
              value={form.commonPitfalls}
              onChange={(e) => update("commonPitfalls", e.target.value)}
              placeholder="e.g. Needs trailing newline, Python 3.11+, etc."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Allowed Hints (Safe to Share)
            </label>
            <textarea
              rows={3}
              value={form.allowedHints}
              onChange={(e) => update("allowedHints", e.target.value)}
              placeholder="Pre-approved hints tech members can give when participants are stuck..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Infrastructure */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <h2 className="text-base font-semibold text-zinc-100">
          4. Deployment &amp; External File Link
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Host / URL / IP
            </label>
            <input
              value={form.infraHost}
              onChange={(e) => update("infraHost", e.target.value)}
              placeholder="e.g. web042.xploitx.ctf"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Port
            </label>
            <input
              type="number"
              value={form.infraPort}
              onChange={(e) => update("infraPort", e.target.value)}
              placeholder="e.g. 9001"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Docker Container Name
            </label>
            <input
              value={form.containerName}
              onChange={(e) => update("containerName", e.target.value)}
              placeholder="e.g. xploitx-web-042"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              External File URL (for &gt;4MB files)
            </label>
            <input
              value={form.externalFileUrl}
              onChange={(e) => update("externalFileUrl", e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
