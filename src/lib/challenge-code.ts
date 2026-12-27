import { prisma } from "./prisma";

export async function generateNextChallengeCode(
  domainId: string,
  codePrefix: string
): Promise<string> {
  const existing = await prisma.challenge.findMany({
    where: { domainId },
    select: { code: true },
  });

  let maxNum = 0;
  const regex = new RegExp(`^${codePrefix}-(\\d+)$`, "i");
  for (const row of existing) {
    const match = row.code.match(regex);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  }

  const nextNum = String(maxNum + 1).padStart(3, "0");
  return `${codePrefix}-${nextNum}`;
}
