"use client";

import { useEffect, useState, use } from "react";
import { ChallengeForm, ChallengeFormValues } from "@/components/ChallengeForm";

export default function EditChallengePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [initial, setInitial] = useState<Partial<ChallengeFormValues> | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/challenges/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.challenge) {
          const c = d.challenge;
          setInitial({
            id: c.id,
            code: c.code,
            title: c.title,
            domainId: c.domainId,
            authorName: c.authorName,
            authorContact: c.authorContact,
            difficulty: c.difficulty,
            points: c.points,
            status: c.status,
            description: c.description,
            flag: c.flag,
            flagFormat: c.flagFormat,
            solutionNotes: c.solutionNotes,
            commonPitfalls: c.commonPitfalls,
            allowedHints: c.allowedHints,
            infraHost: c.infraHost,
            infraPort: c.infraPort ? String(c.infraPort) : "",
            containerName: c.containerName,
            externalFileUrl: c.externalFileUrl,
            tags: c.tags,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-zinc-400">
        Loading challenge...
      </div>
    );
  }

  if (!initial) {
    return (
      <div className="p-8 text-center text-sm text-red-400">
        Challenge not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">
          Edit {initial.code} — {initial.title}
        </h1>
      </div>
      <ChallengeForm mode="edit" initialValues={initial} />
    </div>
  );
}
