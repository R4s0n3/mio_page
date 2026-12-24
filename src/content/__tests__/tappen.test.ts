import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import {
  tappenProjectContent,
  tappenProjectImage,
  tappenProjectName,
  tappenProjectUrl,
} from "@/content/tappen";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const englishMigration = join(
  root,
  "prisma/migrations/20261122220000_tappen_update_english/migration.sql",
);
const appliedMigration = join(
  root,
  "prisma/migrations/20261122120000_tappen_project_update/migration.sql",
);
const regularProjectMigration = join(
  root,
  "prisma/migrations/20261224170000_tappen_regular_project/migration.sql",
);

const userFacing = [tappenProjectName, tappenProjectContent];

describe("tappen project copy", () => {
  it("uses English party game wording for a regular listing", () => {
    expect(tappenProjectContent.toLowerCase()).toMatch(/social party game/);
    expect(
      tappenProjectContent.split(/[.!?]/).filter((part) => part.trim()).length,
    ).toBeLessThanOrEqual(2);
    expect(tappenProjectContent).toMatch(/Tappen Home/);
    expect(tappenProjectContent.toLowerCase()).not.toMatch(
      /pre-?order|christmas|tappen update|\bnow\b/,
    );
  });

  it("avoids dashes and wording the studio does not use", () => {
    const blob = userFacing.join("\n");
    expect(blob).not.toMatch(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212-]/);
    expect(blob.toLowerCase()).not.toMatch(
      /\bnot\b|\bkein(?:e|en|er)?\b|\bnicht\b|therap|trink|drinking|newsletter|deutsch|partyspiel|jetzt spielen|mehr infos|\bneu\b/,
    );
  });

  it("points the project at the public Tappen site", () => {
    expect(tappenProjectUrl).toBe("https://tappen.app");
    expect(tappenProjectImage).toBe("/assets/apps/tappen.png");
  });

  it("keeps earlier migrations and ships regular project copy in a new one", () => {
    const applied = readFileSync(appliedMigration, "utf8");
    const english = readFileSync(englishMigration, "utf8");
    const migration = readFileSync(regularProjectMigration, "utf8");
    const seed = readFileSync(join(root, "prisma/seed.mjs"), "utf8");
    const homepage = readFileSync(join(root, "src/app/page.tsx"), "utf8");

    expect(applied).toContain("Partyspiel");
    expect(english).toContain("Home Edition QR code");
    expect(english).not.toContain("Partyspiel");
    expect(migration).toContain(tappenProjectContent);
    expect(migration).not.toContain("Partyspiel");
    expect(migration).not.toContain("Deutsch");
    expect(seed).toContain(tappenProjectContent);
    expect(seed).not.toContain("Partyspiel");
    expect(seed).toContain(tappenProjectName);
    expect(homepage).not.toContain("TappenUpdate");
    expect(homepage).not.toContain("tappen-update");
  });
});
