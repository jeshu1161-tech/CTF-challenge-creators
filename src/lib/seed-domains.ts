import { prisma } from "./prisma";

export const DEFAULT_DOMAINS = [
  {
    name: "Network",
    slug: "network",
    codePrefix: "NET",
    description:
      "Packet analysis, routing, protocols, MITM, and network traffic forensics.",
    color: "sky",
    targetCount: 90,
  },
  {
    name: "Web",
    slug: "web",
    codePrefix: "WEB",
    description:
      "SQLi, XSS, SSRF, auth bypass, API security, and modern web exploitation.",
    color: "emerald",
    targetCount: 90,
  },
  {
    name: "Pwn",
    slug: "pwn",
    codePrefix: "PWN",
    description:
      "Binary exploitation, buffer overflows, ROP chains, heap, and format strings.",
    color: "rose",
    targetCount: 90,
  },
  {
    name: "OSINT",
    slug: "osint",
    codePrefix: "OSINT",
    description:
      "Open-source intelligence, geolocation, metadata tracking, and footprinting.",
    color: "amber",
    targetCount: 90,
  },
  {
    name: "Crypto",
    slug: "crypto",
    codePrefix: "CRY",
    description:
      "Classical ciphers, RSA, AES, ECC, PRNG attacks, and hash weaknesses.",
    color: "violet",
    targetCount: 90,
  },
  {
    name: "Steg",
    slug: "steg",
    codePrefix: "STEG",
    description:
      "Image, audio, video, and LSB steganography and hidden data extraction.",
    color: "fuchsia",
    targetCount: 90,
  },
  {
    name: "Digital Forensics",
    slug: "digital-forensics",
    codePrefix: "DF",
    description:
      "Memory dumps, disk images, log analysis, malware triage, and artifact recovery.",
    color: "cyan",
    targetCount: 90,
  },
  {
    name: "Misc",
    slug: "misc",
    codePrefix: "MISC",
    description:
      "Scripting, jail escapes, hardware/RF, AI prompt injection, and logic puzzles.",
    color: "orange",
    targetCount: 90,
  },
];

let seededOnce = false;

export async function ensureDomainsSeeded() {
  if (seededOnce) return;
  const count = await prisma.domain.count();
  if (count === 0) {
    for (const domain of DEFAULT_DOMAINS) {
      await prisma.domain.upsert({
        where: { slug: domain.slug },
        update: {},
        create: domain,
      });
    }
  }
  seededOnce = true;
}
