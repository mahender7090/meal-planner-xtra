import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { buildBff } from "../src/app.ts";

test("the BFF gives the user app on the main address, and keeps its own calls", async () => {
  const userAppFolder = mkdtempSync(join(tmpdir(), "user-app-"));
  writeFileSync(join(userAppFolder, "index.html"), "<h1>My meal plan</h1>");
  const nowhere = "http://127.0.0.1:1";
  const bff = buildBff({ identityUrl: nowhere, recipesUrl: nowhere, planningUrl: nowhere, timeoutMs: 200, userAppFolder });
  try {
    const page = await bff.inject("/");
    expect(page.statusCode).toBe(200);
    expect(page.headers["content-type"]).toMatch("text/html");
    expect(page.body).toContain("My meal plan");
    expect((await bff.inject("/health")).json()).toEqual({ status: "ok" });
    expect((await bff.inject("/api/weeks/2027-W99")).statusCode).toBe(400);
  } finally {
    await bff.close();
    rmSync(userAppFolder, { recursive: true });
  }
});
