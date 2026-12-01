const assert = require("assert");
const fs = require("fs");
const path = require("path");

const settingsDir = path.resolve(__dirname, "../../src/components/dashboard/settings");
const pagePath = path.resolve(__dirname, "../../src/app/dashboard/settings/page.tsx");

const expectedFiles = [
  "types.ts",
  "SettingsHeader.tsx",
  "SettingsTabsNav.tsx",
  "SettingsHeroProfile.tsx",
  "ProfileTab.tsx",
  "FitnessInfoTab.tsx",
  "CoachScheduleTab.tsx",
  "AdminInfoTab.tsx",
  "NotificationsTab.tsx",
  "SecurityTab.tsx",
  "AppearanceTab.tsx",
];

assert(fs.existsSync(settingsDir), "Settings component directory must exist");

for (const file of expectedFiles) {
  const filePath = path.join(settingsDir, file);
  assert(fs.existsSync(filePath), `Settings component ${file} must exist`);
  const lines = fs.readFileSync(filePath, "utf-8").split("\n").length;
  assert(
    lines <= 200,
    `File ${file} has ${lines} lines, exceeding strict 200 line maximum`
  );
}

assert(
  !fs.existsSync(path.join(settingsDir, "ProfilePhotoCard.tsx")),
  "Redundant ProfilePhotoCard.tsx should be removed"
);

const pageContent = fs.readFileSync(pagePath, "utf-8");
assert(!pageContent.includes("ProfilePhotoCard"), "settings/page.tsx must not render ProfilePhotoCard");
assert(pageContent.split("\n").length <= 200, "Settings page.tsx must be <= 200 lines");

const heroContent = fs.readFileSync(path.join(settingsDir, "SettingsHeroProfile.tsx"), "utf-8");
assert(
  heroContent.includes("group-hover:opacity-100") && heroContent.includes("ImageUpload"),
  "SettingsHeroProfile must support hover avatar photo upload"
);

console.log("✓ Settings components verified: hover upload integrated, all files <= 200 lines!");
