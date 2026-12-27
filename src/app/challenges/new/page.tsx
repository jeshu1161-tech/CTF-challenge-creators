import { ChallengeForm } from "@/components/ChallengeForm";

export default function NewChallengePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">
          Upload New Challenge
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Add a challenge to one of the 8 XploitX 2.0 domains. You can attach
          files right after creating it.
        </p>
      </div>
      <ChallengeForm mode="create" />
    </div>
  );
}
