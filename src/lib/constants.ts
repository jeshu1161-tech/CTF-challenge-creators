export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD", "INSANE"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const STATUSES = [
  "DRAFT",
  "IN_REVIEW",
  "VERIFIED",
  "BROKEN",
  "ARCHIVED",
] as const;
export type ChallengeStatus = (typeof STATUSES)[number];

export const DIFFICULTY_STYLES: Record<string, string> = {
  EASY: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  MEDIUM: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  HARD: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  INSANE: "bg-purple-500/15 text-purple-300 border-purple-500/30",
};

export const STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  IN_REVIEW: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  VERIFIED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  BROKEN: "bg-red-500/20 text-red-300 border-red-500/40",
  ARCHIVED: "bg-neutral-500/15 text-neutral-400 border-neutral-500/30",
};

export const DOMAIN_COLOR_CLASSES: Record<
  string,
  { badge: string; border: string; accent: string; bar: string }
> = {
  sky: {
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    border: "hover:border-sky-500/50",
    accent: "text-sky-400",
    bar: "bg-sky-500",
  },
  emerald: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    border: "hover:border-emerald-500/50",
    accent: "text-emerald-400",
    bar: "bg-emerald-500",
  },
  rose: {
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    border: "hover:border-rose-500/50",
    accent: "text-rose-400",
    bar: "bg-rose-500",
  },
  amber: {
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    border: "hover:border-amber-500/50",
    accent: "text-amber-400",
    bar: "bg-amber-500",
  },
  violet: {
    badge: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    border: "hover:border-violet-500/50",
    accent: "text-violet-400",
    bar: "bg-violet-500",
  },
  fuchsia: {
    badge: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30",
    border: "hover:border-fuchsia-500/50",
    accent: "text-fuchsia-400",
    bar: "bg-fuchsia-500",
  },
  cyan: {
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    border: "hover:border-cyan-500/50",
    accent: "text-cyan-400",
    bar: "bg-cyan-500",
  },
  orange: {
    badge: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    border: "hover:border-orange-500/50",
    accent: "text-orange-400",
    bar: "bg-orange-500",
  },
};
