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
            title: c.title,
            domainId: c.domainId,
            difficulty: c.difficulty,
            flag: c.flag,
            decoyFlags: Array.isArray(c.decoyFlags) ? c.decoyFlags : [],
            deploymentType: c.deploymentType === "DOCKER" ? "DOCKER" : "STATIC",
            dockerDetails: c.dockerDetails || "",
            solutionNotes: c.solutionNotes || "",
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
          Edit {initial.title}
        </h1>
      </div>
      <ChallengeForm mode="edit" initialValues={initial} />
    </div>
  );
}
