"use client";

import { useEffect, useState, use, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Copy,
  Check,
  Edit3,
  Trash2,
  Terminal,
  Paperclip,
  Download,
  Upload,
  MessageSquarePlus,
  ExternalLink,
  AlertTriangle,
  Lightbulb,
  BookOpen,
} from "lucide-react";
import {
  STATUSES,
  DIFFICULTY_STYLES,
  STATUS_STYLES,
  DOMAIN_COLOR_CLASSES,
} from "@/lib/constants";
import { cn, formatBytes } from "@/lib/utils";

interface ChallengeFileMeta {
  id: string;
  fileName: string;
  mimeType: string;
  category: string;
  sizeBytes: number;
  createdAt: string;
}

interface ClarificationItem {
  id: string;
  question: string;
  officialAnswer: string;
  answeredBy: string;
  isPublicFaq: boolean;
  createdAt: string;
}

interface ChallengeDetail {
  id: string;
  code: string;
  title: string;
  authorName: string;
  authorContact: string;
  difficulty: string;
  points: number;
  status: string;
  description: string;
  flag: string;
  decoyFlags: string[];
  flagFormat: string;
  deploymentType: string;
  dockerDetails: string;
  solutionNotes: string;
  commonPitfalls: string;
  allowedHints: string;
  infraHost: string;
  infraPort: number | null;
  containerName: string;
  externalFileUrl: string;
  tags: string;
  domain: {
    id: string;
    name: string;
    slug: string;
    color: string;
  };
  files: ChallengeFileMeta[];
  clarifications: ClarificationItem[];
}

export default function ChallengeSupportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [challenge, setChallenge] = useState<ChallengeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFlag, setShowFlag] = useState(false);
  const [copiedFlag, setCopiedFlag] = useState(false);

  // File upload state
  const [uploading, setUploading] = useState(false);
  const [fileCategory, setFileCategory] = useState<"PARTICIPANT" | "SOLUTION">(
    "PARTICIPANT"
  );
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Doubt / Clarification form state
  const [question, setQuestion] = useState("");
  const [officialAnswer, setOfficialAnswer] = useState("");
  const [answeredBy, setAnsweredBy] = useState("");
  const [isPublicFaq, setIsPublicFaq] = useState(false);
  const [postingClarification, setPostingClarification] = useState(false);

  const loadChallenge = useCallback(async () => {
    try {
      const res = await fetch(`/api/challenges/${id}`);
      if (res.ok) {
        const data = await res.json();
        setChallenge(data.challenge);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge]);

  const handleStatusChange = async (newStatus: string) => {
    if (!challenge) return;
    const res = await fetch(`/api/challenges/${challenge.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setChallenge(data.challenge);
    }
  };

  const handleDelete = async () => {
    if (!challenge) return;
    if (
      !window.confirm(
        `Delete ${challenge.code} (${challenge.title})? This cannot be undone.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/challenges/${challenge.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/challenges");
    }
  };

  const copyFlag = async () => {
    if (!challenge) return;
    await navigator.clipboard.writeText(challenge.flag);
    setCopiedFlag(true);
    setTimeout(() => setCopiedFlag(false), 1800);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !challenge) return;
    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", fileCategory);
      const res = await fetch(`/api/challenges/${challenge.id}/files`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }
      await loadChallenge();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    const res = await fetch(`/api/files/${fileId}`, { method: "DELETE" });
    if (res.ok) {
      await loadChallenge();
    }
  };

  const handleAddClarification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    setPostingClarification(true);
    try {
      const res = await fetch(
        `/api/challenges/${challenge.id}/clarifications`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            officialAnswer,
            answeredBy,
            isPublicFaq,
          }),
        }
      );
      if (res.ok) {
        setQuestion("");
        setOfficialAnswer("");
        setIsPublicFaq(false);
        await loadChallenge();
      }
    } finally {
      setPostingClarification(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-zinc-400">
        Loading Support Mode...
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="p-8 text-center text-sm text-red-400">
        Challenge not found.
      </div>
    );
  }

  const domColor =
    DOMAIN_COLOR_CLASSES[challenge.domain.color]?.badge ??
    "bg-zinc-800 text-zinc-300 border-zinc-700";

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={`/challenges?domain=${challenge.domain.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {challenge.domain.name}
          </Link>
          <span className="font-mono text-sm font-bold text-emerald-400">
            {challenge.code}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={challenge.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-xs font-semibold focus:outline-none",
              STATUS_STYLES[challenge.status] || "bg-zinc-900 border-zinc-700"
            )}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-zinc-950 text-zinc-100">
                Status: {s.replace("_", " ")}
              </option>
            ))}
          </select>

          <Link
            href={`/challenges/${challenge.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Title & Badges */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "rounded border px-2 py-0.5 text-xs font-medium",
              domColor
            )}
          >
            {challenge.domain.name}
          </span>
          <span
            className={cn(
              "rounded border px-2 py-0.5 text-xs font-semibold",
              DIFFICULTY_STYLES[challenge.difficulty] || ""
            )}
          >
            {challenge.difficulty}
          </span>
          <span className="rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-200">
            {challenge.points} pts
          </span>
          <span className="text-xs text-zinc-400">
            Author:{" "}
            <strong className="text-zinc-200">{challenge.authorName}</strong>
            {challenge.authorContact ? ` (${challenge.authorContact})` : ""}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-zinc-100">
          {challenge.title}
        </h1>

        {challenge.tags && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {challenge.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
              .map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-zinc-800/80 px-2 py-0.5 font-mono text-[11px] text-zinc-400"
                >
                  #{tag}
                </span>
              ))}
          </div>
        )}

        {/* Masked Flag Box */}
        <div className="mt-5 flex flex-col gap-3 rounded-lg border border-emerald-500/30 bg-zinc-950 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              Real Flag (Format: {challenge.flagFormat || "xploitx{...}"})
            </div>
            <div className="mt-1 font-mono text-sm text-zinc-100 break-all">
              {showFlag ? (
                challenge.flag
              ) : (
                <span className="select-none blur-sm text-zinc-500">
                  xploitx&#123;hidden_flag_click_reveal_to_view&#125;
                </span>
              )}
            </div>
            {challenge.decoyFlags && challenge.decoyFlags.length > 0 && (
              <div className="mt-3 border-t border-zinc-800/80 pt-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                  Decoy Flags ({challenge.decoyFlags.length})
                </div>
                <div className="mt-1 space-y-1">
                  {challenge.decoyFlags.map((df, i) => (
                    <div
                      key={i}
                      className="font-mono text-xs text-amber-200/90 break-all"
                    >
                      {showFlag ? (
                        df
                      ) : (
                        <span className="select-none blur-sm text-zinc-600">
                          xploitx&#123;decoy_flag_hidden&#125;
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowFlag((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              {showFlag ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" /> Hide
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" /> Reveal
                </>
              )}
            </button>
            <button
              type="button"
              onClick={copyFlag}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/30"
            >
              {copiedFlag ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Support Mode Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Prompt, Solution, Pitfalls, Hints */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-300">
              <BookOpen className="h-4 w-4 text-sky-400" />
              Participant Prompt
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
              {challenge.description || "No participant description provided."}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-emerald-400">
              <Terminal className="h-4 w-4" />
              Internal Solution &amp; Walkthrough (Creators Only)
            </h2>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-200">
              {challenge.solutionNotes ||
                "No walkthrough added yet. Edit this challenge to add solve notes for the team."}
            </pre>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-amber-500/20 bg-amber-950/10 p-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <AlertTriangle className="h-4 w-4" />
                Common Participant Pitfalls
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-300">
                {challenge.commonPitfalls || "None documented."}
              </p>
            </div>

            <div className="rounded-xl border border-sky-500/20 bg-sky-950/10 p-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                <Lightbulb className="h-4 w-4" />
                Allowed Hints (Safe to Share)
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-300">
                {challenge.allowedHints || "No pre-approved hints."}
              </p>
            </div>
          </div>

          {/* Live Doubt / Clarification Log */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-5">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-100">
                <MessageSquarePlus className="h-4 w-4 text-emerald-400" />
                Live Doubt &amp; Clarification Log (
                {challenge.clarifications.length})
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Log participant doubts and official answers here so every tech
                member gives consistent replies.
              </p>
            </div>

            <form
              onSubmit={handleAddClarification}
              className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-950 p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Participant doubt (e.g. Is brute force allowed?)"
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
                <input
                  required
                  value={answeredBy}
                  onChange={(e) => setAnsweredBy(e.target.value)}
                  placeholder="Your name / handle (e.g. Jeshu)"
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <textarea
                required
                rows={2}
                value={officialAnswer}
                onChange={(e) => setOfficialAnswer(e.target.value)}
                placeholder="Official answer / clarification given to participant..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={isPublicFaq}
                    onChange={(e) => setIsPublicFaq(e.target.checked)}
                    className="rounded border-zinc-700 bg-zinc-900 text-emerald-500"
                  />
                  Mark as Official FAQ / Broadcasted
                </label>
                <button
                  type="submit"
                  disabled={postingClarification}
                  className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  {postingClarification ? "Saving..." : "Log Clarification"}
                </button>
              </div>
            </form>

            {challenge.clarifications.length === 0 ? (
              <p className="text-sm text-zinc-500">
                No doubts logged for this challenge yet.
              </p>
            ) : (
              <div className="space-y-3">
                {challenge.clarifications.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                      <span>
                        Answered by{" "}
                        <strong className="text-zinc-200">
                          {item.answeredBy}
                        </strong>
                      </span>
                      <div className="flex items-center gap-2">
                        {item.isPublicFaq && (
                          <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300 border border-sky-500/30">
                            OFFICIAL FAQ
                          </span>
                        )}
                        <span>
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm font-medium text-zinc-200">
                      Q: {item.question}
                    </p>
                    <p className="mt-1 text-sm text-emerald-300/90">
                      A: {item.officialAnswer}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Infra & Attachments */}
        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                Deployment &amp; Docker
              </h2>
              <span
                className={cn(
                  "rounded border px-2 py-0.5 text-[10px] font-bold uppercase",
                  challenge.deploymentType === "DOCKER"
                    ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                    : "border-zinc-700 bg-zinc-800 text-zinc-300"
                )}
              >
                {challenge.deploymentType === "DOCKER" ? "Docker" : "Static"}
              </span>
            </div>
            {challenge.deploymentType === "DOCKER" && challenge.dockerDetails && (
              <pre className="whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-sky-200">
                {challenge.dockerDetails}
              </pre>
            )}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-2 border-b border-zinc-800/80 pb-2">
                <span className="text-zinc-400">Host / URL</span>
                <span className="font-mono text-zinc-200 break-all">
                  {challenge.infraHost || "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2 border-b border-zinc-800/80 pb-2">
                <span className="text-zinc-400">Port</span>
                <span className="font-mono text-zinc-200">
                  {challenge.infraPort ?? "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2 pb-1">
                <span className="text-zinc-400">Container</span>
                <span className="font-mono text-zinc-200 break-all">
                  {challenge.containerName || "—"}
                </span>
              </div>
            </div>

            {challenge.externalFileUrl && (
              <a
                href={challenge.externalFileUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open External File Link
              </a>
            )}
          </div>

          {/* Attachments */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-300">
                <Paperclip className="h-4 w-4 text-emerald-400" />
                Challenge Files ({challenge.files.length})
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Stored directly in MongoDB (max 4 MB per file).
              </p>
            </div>

            <div className="space-y-2">
              <select
                value={fileCategory}
                onChange={(e) =>
                  setFileCategory(e.target.value as "PARTICIPANT" | "SOLUTION")
                }
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-200 focus:outline-none"
              >
                <option value="PARTICIPANT">Participant Artifact</option>
                <option value="SOLUTION">Internal Solution / Solve Script</option>
              </select>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 bg-zinc-950 px-3 py-3 text-xs font-medium text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300 transition-colors">
                <Upload className="h-4 w-4" />
                {uploading ? "Uploading..." : "Click to upload file (≤ 4 MB)"}
                <input
                  type="file"
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {uploadError && (
                <p className="text-xs text-red-400">{uploadError}</p>
              )}
            </div>

            {challenge.files.length > 0 && (
              <div className="space-y-2">
                {challenge.files.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-zinc-200">
                        {f.fileName}
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        {f.category} • {formatBytes(f.sizeBytes)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`/api/files/${f.id}`}
                        className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-emerald-400"
                        title="Download"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteFile(f.id)}
                        className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-red-400"
                        title="Delete file"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
