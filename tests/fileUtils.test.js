import test from "node:test";
import assert from "node:assert/strict";

import { detectMime, formatBytes, getBaseName, getFileExtension, validateFileForRoute } from "../src/fileUtils.js";

function makeFileLike(name, type, size = 100) {
  return { name, type, size };
}

test("formatBytes renders compact units", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(1536), "1.5 KB");
  assert.equal(formatBytes(2 * 1024 * 1024), "2 MB");
});

test("detectMime uses file type first and extension fallback second", () => {
  assert.equal(detectMime(makeFileLike("photo.custom", "image/png")), "image/png");
  assert.equal(detectMime(makeFileLike("photo.jpg", "")), "image/jpeg");
  assert.equal(detectMime(makeFileLike("vector.svg", "")), "image/svg+xml");
  assert.equal(detectMime(makeFileLike("unknown.bin", "")), "application/octet-stream");
});

test("filename helpers split extension and basename", () => {
  assert.equal(getFileExtension("archive.tar.gz"), "gz");
  assert.equal(getFileExtension("README"), "");
  assert.equal(getBaseName("photo.large.jpg"), "photo.large");
  assert.equal(getBaseName("README"), "README");
});

test("validateFileForRoute rejects unsupported formats and oversized files", () => {
  const route = {
    inputKinds: ["image/png"],
    maxFileSizeMb: 1,
  };

  assert.equal(validateFileForRoute(makeFileLike("photo.png", "image/png", 100), route), "");
  assert.match(validateFileForRoute(makeFileLike("note.txt", "text/plain", 100), route), /格式不支持/);
  assert.match(validateFileForRoute(makeFileLike("huge.png", "image/png", 2 * 1024 * 1024), route), /超过 1 MB/);
});
