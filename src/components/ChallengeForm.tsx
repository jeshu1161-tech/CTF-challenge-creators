"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  ArrowLeft,
  Plus,
  Trash2,
  FolderUp,
  FileUp,
  X,
} from "lucide-react";
import Link from "next/link";
import { DIFFICULTIES } from "@/lib/constants";
import { formatBytes } from "@/lib/utils";

interface DomainOption {
  id: string;
  name: string;
  slug: string;
  codePrefix: string;
}

export interface ChallengeFormValues {
  id?: string;
  title: string;
  domainId: string;
  difficulty: string;
  flag: string;
  decoyFlags: string[];
  deploymentType: "STATIC" | "DOCKER";
  dockerDetails: string;
  solutionNotes: string;
}

interface ChallengeFormProps {
  mode: "create" | "edit";
  initialValues?: Partial<ChallengeFormValues>;
}

export function ChallengeForm({ mode, initialValues }: ChallengeFormProps) {
  const router = useRouter();
  const [domains, setDomains] = useState<DomainOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [difficulty, setDifficulty] = useState(
    initialValues?.difficulty &&
      ["MEDIUM", "HARD", "INSANE"].includes(initialValues.difficulty)
      ? initialValues.difficulty
      : "MEDIUM"
  );
  const [domainId, setDomainId] = useState(initialValues?.domainId ?? "");
  const [flag, setFlag] = useState(initialValues?.flag ?? "");
  const [decoyFlags, setDecoyFlags] = useState<string[]>(
    initialValues?.decoyFlags && initialValues.decoyFlags.length > 0
      ? initialValues.decoyFlags
      : [""]
  );
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [deploymentType, setDeploymentType] = useState<"STATIC" | "DOCKER">(
    initialValues?.deploymentType === "DOCKER" ? "DOCKER" : "STATIC"
  );
  const [dockerDetails, setDockerDetails] = useState(
    initialValues?.dockerDetails ?? ""
  );
  const [solutionNotes, setSolutionNotes] = useState(
    initialValues?.solutionNotes ?? ""
  );

  useEffect(() => {
    fetch("/api/domains")
      .then((r) => r.json())
      .then((d) => {
        const list: DomainOption[] = d.domains || [];
        setDomains(list);
        if (!domainId && list.length > 0) {
          setDomainId(list[0].id);
        }
      })
      .catch(() => {});
  }, [domainId]);

  const addDecoyFlag = () => {
    setDecoyFlags((prev) => [...prev, ""]);
  };

  const updateDecoyFlag = (index: number, value: string) => {
    setDecoyFlags((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const removeDecoyFlag = (index: number) => {
    setDecoyFlags((prev) =>
      prev.length <= 1 ? [""] : prev.filter((_, i) => i !== index)
    );
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    setSelectedFiles((prev) => [...prev, ...incoming]);
    e.target.value = "";
  };

  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setUploadProgress(null);

    try {
      const endpoint =
        mode === "create"
          ? "/api/challenges"
          : `/api/challenges/${initialValues?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const cleanDecoys = decoyFlags.map((f) => f.trim()).filter(Boolean);

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          difficulty,
          domainId,
          flag,
          decoyFlags: cleanDecoys,
          deploymentType,
          dockerDetails: deploymentType === "DOCKER" ? dockerDetails : "",
          solutionNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save challenge");
      }

      const challengeId = data.challenge.id;

      // Upload selected participant folder/files one by one
      if (selectedFiles.length > 0) {
        for (let i = 0; i < selectedFiles.length; i++) {
          const f = selectedFiles[i];
          const displayName =
            (f as File & { webkitRelativePath?: string }).webkitRelativePath ||
            f.name;
          setUploadProgress(
            `Uploading file ${i + 1} of ${selectedFiles.length}: ${displayName}`
          );

          const formData = new FormData();
          formData.append("file", f, displayName);
          formData.append("category", "PARTICIPANT");

          const uploadRes = await fetch(
            `/api/challenges/${challengeId}/files`,
            {
              method: "POST",
              body: formData,
            }
          );
          if (!uploadRes.ok) {
            const errData = await uploadRes.json().catch(() => ({}));
            throw new Error(
              `Saved challenge, but failed to upload "${displayName}": ${
                errData.error || "Upload error"
              }`
            );
          }
        }
      }

      router.push(`/challenges/${challengeId}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save challenge");
      setSaving(false);
      setUploadProgress(null);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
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
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {mode === "create" ? "Upload Challenge" : "Save Changes"}
        </button>
      </div>

      {uploadProgress && (
        <div className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-sm text-sky-300">
          {uploadProgress}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-5">
        {/* 1. Challenge Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
            Challenge Name *
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Cookie Monster's Vault"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* 2. Challenge Type & 3. Challenge Domain */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
              Challenge Type *
            </label>
            <select
              required
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            >
              {DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  {diff.charAt(0) + diff.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
              Challenge Domain *
            </label>
            <select
              required
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            >
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.codePrefix})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 4. Real Flag */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1.5">
            Real Flag *
          </label>
          <input
            required
            value={flag}
            onChange={(e) => setFlag(e.target.value)}
            placeholder="xploitx{real_flag_here}"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-emerald-300 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* 5. Decoy Flags (Multiple) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300">
              Decoy Flags (Multiple)
            </label>
            <button
              type="button"
              onClick={addDecoyFlag}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Decoy Flag
            </button>
          </div>

          <div className="space-y-2">
            {decoyFlags.map((decoy, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  value={decoy}
                  onChange={(e) => updateDecoyFlag(idx, e.target.value)}
                  placeholder={`xploitx{decoy_flag_${idx + 1}}`}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-amber-200 placeholder-zinc-600 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeDecoyFlag(idx)}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                  title="Remove decoy flag"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Participants Files Folder Upload */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
            Participants Files / Folder Upload
          </label>
          <p className="text-xs text-zinc-500">
            Select an entire folder or individual files (max 4 MB per file).
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 bg-zinc-950 px-4 py-3 text-xs font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300 transition-colors">
              <FolderUp className="h-4 w-4 text-emerald-400" />
              Select Folder
              <input
                type="file"
                multiple
                webkitdirectory=""
                onChange={handleFilesSelected}
                className="hidden"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 bg-zinc-950 px-4 py-3 text-xs font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300 transition-colors">
              <FileUp className="h-4 w-4 text-sky-400" />
              Select Files
              <input
                type="file"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
              />
            </label>
          </div>

          {selectedFiles.length > 0 && (
            <div className="max-h-40 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950 divide-y divide-zinc-800/60">
              {selectedFiles.map((f, idx) => {
                const relPath =
                  (f as File & { webkitRelativePath?: string })
                    .webkitRelativePath || f.name;
                return (
                  <div
                    key={`${relPath}-${idx}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <span className="truncate font-mono text-zinc-300">
                      {relPath}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-zinc-500">
                        {formatBytes(f.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(idx)}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 7. Static vs Docker Challenge + Docker Details */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
              Deployment Type *
            </label>
            <select
              value={deploymentType}
              onChange={(e) =>
                setDeploymentType(
                  e.target.value === "DOCKER" ? "DOCKER" : "STATIC"
                )
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            >
              <option value="STATIC">Static Challenge</option>
              <option value="DOCKER">Docker Challenge</option>
            </select>
          </div>

          {deploymentType === "DOCKER" && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sky-300 mb-1.5">
                Docker Details
              </label>
              <textarea
                rows={3}
                value={dockerDetails}
                onChange={(e) => setDockerDetails(e.target.value)}
                placeholder="Docker image / container name, exposed port, host URL, or docker-compose / run instructions..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder-zinc-600 focus:border-sky-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* 8. Challenge Solving Workflow (Small) */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
            Challenge Solving Workflow (Small)
          </label>
          <textarea
            rows={3}
            value={solutionNotes}
            onChange={(e) => setSolutionNotes(e.target.value)}
            placeholder="Short step-by-step solving workflow for tech members to clarify participant doubts..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
}
