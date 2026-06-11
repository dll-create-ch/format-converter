import test from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_ROUTE_ID, ROUTES, getMimeForOutput, getRouteById } from "../src/conversionRegistry.js";

test("default route points to the image conversion route", () => {
  const route = getRouteById(DEFAULT_ROUTE_ID);

  assert.equal(route.id, "image-to-image");
  assert.equal(route.mode, "local");
  assert.deepEqual(route.outputFormats, ["png", "jpg", "webp"]);
});

test("registry includes future cloud vectorization route without enabling it locally", () => {
  const route = getRouteById("jpg-to-svg");

  assert.equal(route.mode, "future-cloud");
  assert.deepEqual(route.outputFormats, ["svg"]);
});

test("output format maps to browser MIME type", () => {
  assert.equal(getMimeForOutput("png"), "image/png");
  assert.equal(getMimeForOutput("jpg"), "image/jpeg");
  assert.equal(getMimeForOutput("webp"), "image/webp");
  assert.equal(getMimeForOutput("pdf"), "application/pdf");
});

test("unknown route falls back to the first route", () => {
  assert.equal(getRouteById("missing-route").id, ROUTES[0].id);
});
