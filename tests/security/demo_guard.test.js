/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "../..");

// 1. Verify proxy.ts is correctly placed at src/proxy.ts (Next.js 16 src/ convention)
assert(
  fs.existsSync(path.join(rootDir, "src/proxy.ts")),
  "src/proxy.ts must exist at same level as src/app"
);
assert(
  !fs.existsSync(path.join(rootDir, "proxy.ts")),
  "Old root proxy.ts must be removed"
);

const proxySrc = fs.readFileSync(path.join(rootDir, "src/proxy.ts"), "utf-8");
assert(
  proxySrc.includes("export async function proxy"),
  "src/proxy.ts must export async function proxy"
);

// 2. Verify demoGuard.ts contains all three demo emails and returns 403
const demoGuardSrc = fs.readFileSync(
  path.join(rootDir, "src/lib/security/demoGuard.ts"),
  "utf-8"
);
for (const email of ["user@flexify.com", "coach@flexify.com", "admin@flexify.com"]) {
  assert(
    demoGuardSrc.includes(email),
    `demoGuard.ts must protect demo email ${email}`
  );
}
assert(
  demoGuardSrc.includes("status: 403"),
  "demoGuard.ts must return HTTP 403 for restricted mutations"
);

// 3. Verify critical API routes invoke guardDemoMutation
const protectedRoutes = [
  "src/app/api/user/me/route.ts",
  "src/app/api/user/me/password/route.ts",
  "src/app/api/admin/users/route.ts",
  "src/app/api/admin/coaches/route.ts",
  "src/app/api/admin/coaches/status/route.ts",
  "src/app/api/admin/content/route.ts",
  "src/app/api/admin/plans/route.ts",
  "src/app/api/admin/payments/route.ts",
  "src/app/api/admin/profile/route.ts",
  "src/app/api/coach/update-profile/route.ts",
  "src/app/api/coach/warn/route.ts",
];

for (const relPath of protectedRoutes) {
  const content = fs.readFileSync(path.join(rootDir, relPath), "utf-8");
  assert(
    content.includes("guardDemoMutation"),
    `API route ${relPath} must enforce guardDemoMutation`
  );
}

// 4. Verify DashboardLayoutClient handles unauthenticated -> /login and only shows RoleSelectionModal for new users
const layoutSrc = fs.readFileSync(
  path.join(rootDir, "src/app/dashboard/DashboardLayoutClient.tsx"),
  "utf-8"
);
assert(
  layoutSrc.includes('status === "unauthenticated"') && layoutSrc.includes('router.replace("/login")'),
  "DashboardLayoutClient must redirect unauthenticated users to /login"
);
assert(
  layoutSrc.includes('dbUser.role === "" && dbUser.status === "none"'),
  "RoleSelectionModal must only display for genuinely new authenticated signups without a role"
);

// 5. Verify Sidebar signOut redirects to /login
const sidebarSrc = fs.readFileSync(
  path.join(rootDir, "src/app/dashboard/sidebar/Sidebar.tsx"),
  "utf-8"
);
assert(
  sidebarSrc.includes('signOut({ callbackUrl: "/login" })'),
  "Dashboard Sidebar Log Out must redirect directly to /login"
);

console.log("✅ ALL DEMO GUARD & AUTH REDIRECT TESTS PASSED!");
