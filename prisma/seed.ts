import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DOMAINS = [
  {
    name: "Network",
    slug: "network",
    codePrefix: "NET",
    description: "Packet analysis, routing, protocols, MITM, and network traffic forensics.",
    color: "sky",
    targetCount: 90,
  },
  {
    name: "Web",
    slug: "web",
    codePrefix: "WEB",
    description: "SQLi, XSS, SSRF, auth bypass, API security, and modern web exploitation.",
    color: "emerald",
    targetCount: 90,
  },
  {
    name: "Pwn",
    slug: "pwn",
    codePrefix: "PWN",
    description: "Binary exploitation, buffer overflows, ROP chains, heap, and format strings.",
    color: "rose",
    targetCount: 90,
  },
  {
    name: "OSINT",
    slug: "osint",
    codePrefix: "OSINT",
    description: "Open-source intelligence, geolocation, metadata tracking, and footprinting.",
    color: "amber",
    targetCount: 90,
  },
  {
    name: "Crypto",
    slug: "crypto",
    codePrefix: "CRY",
    description: "Classical ciphers, RSA, AES, ECC, PRNG attacks, and hash weaknesses.",
    color: "violet",
    targetCount: 90,
  },
  {
    name: "Steg",
    slug: "steg",
    codePrefix: "STEG",
    description: "Image, audio, video, and LSB steganography and hidden data extraction.",
    color: "fuchsia",
    targetCount: 90,
  },
  {
    name: "Digital Forensics",
    slug: "digital-forensics",
    codePrefix: "DF",
    description: "Memory dumps, disk images, log analysis, malware triage, and artifact recovery.",
    color: "cyan",
    targetCount: 90,
  },
  {
    name: "Misc",
    slug: "misc",
    codePrefix: "MISC",
    description: "Scripting, jail escapes, hardware/RF, AI prompt injection, and logic puzzles.",
    color: "orange",
    targetCount: 90,
  },
];

async function main() {
  console.log("Seeding XploitX 2.0 8 domains...");

  for (const domain of DOMAINS) {
    await prisma.domain.upsert({
      where: { slug: domain.slug },
      update: {
        name: domain.name,
        codePrefix: domain.codePrefix,
        description: domain.description,
        color: domain.color,
        targetCount: domain.targetCount,
      },
      create: domain,
    });
  }

  const webDomain = await prisma.domain.findUnique({ where: { slug: "web" } });
  const pwnDomain = await prisma.domain.findUnique({ where: { slug: "pwn" } });
  const cryDomain = await prisma.domain.findUnique({ where: { slug: "crypto" } });

  if (webDomain && pwnDomain && cryDomain) {
    const sampleChallenges = [
      {
        code: "WEB-001",
        title: "Cookie Monster's Vault",
        domainId: webDomain.id,
        authorName: "TechLead_A",
        authorContact: "@techlead_a",
        difficulty: "EASY",
        points: 100,
        status: "VERIFIED",
        description:
          "Our intern built an admin portal using JWTs, but forgot to enforce the signing algorithm. Can you forge an admin token and read `/api/flag`?",
        flag: "xploitx{jwt_alg_n0n3_is_classic_2026}",
        flagFormat: "xploitx{...}",
        solutionNotes:
          "1. Decode the JWT cookie.\n2. Change `alg` to `none` and `role` to `admin`.\n3. Strip the signature (keep trailing dot `.`).\n4. Send GET `/api/flag` with the forged cookie.",
        commonPitfalls:
          "Participants often forget to keep the trailing dot `.` after removing the signature in `alg: none` JWTs.",
        allowedHints:
          "Check the JWT header carefully—does the server actually verify the signature algorithm?",
        infraHost: "web001.xploitx.local",
        infraPort: 8081,
        containerName: "xploitx-web-001",
        tags: "jwt,auth,cookies",
      },
      {
        code: "PWN-001",
        title: "Echo Chamber",
        domainId: pwnDomain.id,
        authorName: "BinaryWizard",
        authorContact: "@binwiz",
        difficulty: "MEDIUM",
        points: 250,
        status: "IN_REVIEW",
        description:
          "A simple echo service running on Ubuntu 24.04. Connect via netcat and find a way to call `win()`.",
        flag: "xploitx{r3t2win_stack_align_16}",
        flagFormat: "xploitx{...}",
        solutionNotes:
          "Buffer is 64 bytes. Offset to RIP is 72 bytes. Remember to include a `ret` gadget before `win()` for 16-byte stack alignment on x86_64.",
        commonPitfalls:
          "Works locally without `ret` gadget on older libc, crashes on remote `movaps` without stack alignment.",
        allowedHints:
          "If your exploit works locally but crashes remotely, check x86_64 stack alignment.",
        infraHost: "pwn001.xploitx.local",
        infraPort: 9001,
        containerName: "xploitx-pwn-001",
        tags: "bof,ret2win,x86_64",
      },
      {
        code: "CRY-001",
        title: "Tiny Exponent",
        domainId: cryDomain.id,
        authorName: "CryptoNerd",
        authorContact: "@cryptonerd",
        difficulty: "EASY",
        points: 150,
        status: "VERIFIED",
        description:
          "RSA with `e = 3` and a short unpadded flag. Can you recover the plaintext?",
        flag: "xploitx{h4st4d_or_cub3_r00t}",
        flagFormat: "xploitx{...}",
        solutionNotes:
          "Since `m^3 < n`, simply take the integer cube root of `c` using `gmpy2.iroot(c, 3)` and convert to bytes.",
        commonPitfalls:
          "Standard Python `c ** (1/3)` loses float precision; participants must use integer root (`gmpy2.iroot` or binary search).",
        allowedHints:
          "No need to factor `n`—how big is `m^3` compared to `n`?",
        infraHost: "",
        infraPort: null,
        containerName: "",
        tags: "rsa,small-e",
      },
    ];

    for (const ch of sampleChallenges) {
      await prisma.challenge.upsert({
        where: { code: ch.code },
        update: {},
        create: ch,
      });
    }
  }

  console.log("Seed completed: 8 domains + sample challenges.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
