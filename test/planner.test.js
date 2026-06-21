import test from "node:test";
import assert from "node:assert/strict";
import { createOutline, validateOutlineInput } from "../src/planner.js";
import { routeRequest } from "../src/worker.js";

test("creates requested deck lengths", () => {
  assert.equal(createOutline({ title: "A", length: "brief" }).slides.length, 6);
  assert.equal(createOutline({ title: "A", length: "standard" }).slides.length, 9);
  assert.equal(createOutline({ title: "A", length: "detailed" }).slides.length, 12);
});

test("requires a title and bounds notes", () => {
  assert.equal(validateOutlineInput({ title: "" }), "title_required");
  assert.equal(validateOutlineInput({ title: "A", notes: "x".repeat(90001) }), "notes_too_large");
});

test("outline API returns editable slide structure", async () => {
  const response = await routeRequest(new Request("https://example.com/api/outline", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: "Launch", audience: "Founders", goal: "Approve the pilot", notes: "Problem\nEvidence", length: "brief" }) }));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.slides.length, 6);
  assert.equal(body.model_calls, undefined);
});

test("health endpoint works", async () => {
  const response = await routeRequest(new Request("https://example.com/health"));
  assert.equal(response.status, 200);
});
