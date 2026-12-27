import { NextRequest, NextResponse } from "next/server";
import yaml from "js-yaml";
import { prisma } from "@/lib/prisma";
import { ensureDomainsSeeded } from "@/lib/seed-domains";
import { generateNextChallengeCode } from "@/lib/challenge-code";

interface ImportItem {
  code?: string;
  title?: string;
  name?: string;
  domain?: string;
  category?: string;
  author?: string;
  authorName?: string;
  authorContact?: string;
  difficulty?: string;
  points?: number;
  value?: number;
  status?: string;
  description?: string;
  flag?: string;
  flags?: string[];
  flagFormat?: string;
  solutionNotes?: string;
  writeup?: string;
  commonPitfalls?: string;
  allowedHints?: string;
  hints?: string[];
  infraHost?: string;
  host?: string;
  infraPort?: number | null;
  port?: number | null;
  containerName?: string;
  externalFileUrl?: string;
  tags?: string | string[];
}

export async function POST(req: NextRequest) {
  try {
    await ensureDomainsSeeded();
    const body = await req.json();
    const { format = "json", payload } = body;

    if (!payload) {
      return NextResponse.json(
        { error: "payload is required" },
        { status: 400 }
      );
    }

    let items: ImportItem[] = [];
    if (typeof payload === "string") {
      if (format === "yaml") {
        const parsed = yaml.load(payload);
        items = Array.isArray(parsed) ? parsed : [parsed as ImportItem];
      } else {
        const parsed = JSON.parse(payload);
        items = Array.isArray(parsed) ? parsed : [parsed];
      }
    } else if (Array.isArray(payload)) {
      items = payload;
    } else {
      items = [payload];
    }

    const domains = await prisma.domain.findMany();
    const findDomain = (raw?: string) => {
      if (!raw) return null;
      const needle = raw.trim().toLowerCase();
      return (
        domains.find(
          (d) =>
            d.slug.toLowerCase() === needle ||
            d.name.toLowerCase() === needle ||
            d.codePrefix.toLowerCase() === needle
        ) ?? null
      );
    };

    const results = {
      created: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const title = (item.title || item.name || "").trim();
      const domain = findDomain(item.domain || item.category);
      const flag = (
        item.flag ||
        (Array.isArray(item.flags) ? item.flags[0] : "") ||
        ""
      ).trim();
      const authorName = (item.authorName || item.author || "Tech Team").trim();

      if (!title || !domain || !flag) {
        results.skipped++;
        results.errors.push(
          `Row ${i + 1}: Missing required title, valid domain, or flag.`
        );
        continue;
      }

      const code =
        item.code && item.code.trim().length > 0
          ? item.code.trim().toUpperCase()
          : await generateNextChallengeCode(domain.id, domain.codePrefix);

      const tagsStr = Array.isArray(item.tags)
        ? item.tags.join(",")
        : String(item.tags || "");

      const hintsStr =
        item.allowedHints ||
        (Array.isArray(item.hints) ? item.hints.join("\n") : "");

      try {
        await prisma.challenge.upsert({
          where: { code },
          update: {
            title,
            domainId: domain.id,
            authorName,
            authorContact: item.authorContact || "",
            difficulty: (item.difficulty || "MEDIUM").toUpperCase(),
            points: Number(item.points ?? item.value ?? 100) || 100,
            status: (item.status || "DRAFT").toUpperCase(),
            description: item.description || "",
            flag,
            flagFormat: item.flagFormat || "xploitx{...}",
            solutionNotes: item.solutionNotes || item.writeup || "",
            commonPitfalls: item.commonPitfalls || "",
            allowedHints: hintsStr,
            infraHost: item.infraHost || item.host || "",
            infraPort: item.infraPort ?? item.port ?? null,
            containerName: item.containerName || "",
            externalFileUrl: item.externalFileUrl || "",
            tags: tagsStr,
          },
          create: {
            code,
            title,
            domainId: domain.id,
            authorName,
            authorContact: item.authorContact || "",
            difficulty: (item.difficulty || "MEDIUM").toUpperCase(),
            points: Number(item.points ?? item.value ?? 100) || 100,
            status: (item.status || "DRAFT").toUpperCase(),
            description: item.description || "",
            flag,
            flagFormat: item.flagFormat || "xploitx{...}",
            solutionNotes: item.solutionNotes || item.writeup || "",
            commonPitfalls: item.commonPitfalls || "",
            allowedHints: hintsStr,
            infraHost: item.infraHost || item.host || "",
            infraPort: item.infraPort ?? item.port ?? null,
            containerName: item.containerName || "",
            externalFileUrl: item.externalFileUrl || "",
            tags: tagsStr,
          },
        });
        results.created++;
      } catch (err) {
        results.skipped++;
        results.errors.push(
          `Row ${i + 1} (${code}): ${err instanceof Error ? err.message : "Failed"}`
        );
      }
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("POST /api/import error:", error);
    return NextResponse.json(
      { error: "Invalid JSON or YAML payload" },
      { status: 400 }
    );
  }
}
