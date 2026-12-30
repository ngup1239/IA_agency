import assert from "node:assert/strict";
import test from "node:test";
import { verifyAdminPassword } from "../src/lib/admin-auth.ts";
import { createAdminPasswordHash } from "./admin-password.mjs";

test("generated admin hashes authenticate only the matching password", async () => {
  const hash = createAdminPasswordHash("a test password with length");

  assert.equal(await verifyAdminPassword("a test password with length", hash), true);
  assert.equal(await verifyAdminPassword("a different password", hash), false);
});
