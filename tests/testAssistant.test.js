import test from "node:test";
import assert from "node:assert/strict";

import {
  buildTestReport,
  createTestAssistantState,
  isTestMode,
  recordConversionError,
  recordConversionSuccess,
  recordValidationError,
} from "../src/testAssistant.js";

test("isTestMode only enables assistant for test=1", () => {
  assert.equal(isTestMode("?test=1"), true);
  assert.equal(isTestMode("?test=true"), false);
  assert.equal(isTestMode(""), false);
});

test("createTestAssistantState starts all checks as pending", () => {
  const state = createTestAssistantState();

  assert.equal(state.enabled, true);
  assert.equal(state.events.length, 0);
  assert.equal(state.checks.every((check) => check.status === "pending"), true);
});

test("recordConversionSuccess marks the matching route as passed and logs results", () => {
  const state = createTestAssistantState();

  recordConversionSuccess(state, "svg-to-image", [{ fileName: "icon.png", blob: { size: 2048 } }], 120);

  assert.equal(state.checks.find((check) => check.id === "svg-to-image").status, "pass");
  assert.match(state.events[0].message, /SVG 转图片/);
  assert.match(state.events[0].message, /icon.png/);
});

test("recordConversionError marks the matching route as failed", () => {
  const state = createTestAssistantState();

  recordConversionError(state, "pdf-to-image", "PDF 无法读取。");

  assert.equal(state.checks.find((check) => check.id === "pdf-to-image").status, "fail");
  assert.match(state.events[0].message, /PDF 无法读取/);
});

test("recordValidationError marks invalid file check as failed", () => {
  const state = createTestAssistantState();

  recordValidationError(state, "note.txt 的格式不支持。");

  assert.equal(state.checks.find((check) => check.id === "invalid-file").status, "fail");
});

test("buildTestReport includes checks and event log", () => {
  const state = createTestAssistantState();
  recordConversionSuccess(state, "image-to-image", [{ fileName: "photo.jpg", blob: { size: 1024 } }], 80);

  const report = buildTestReport(state);

  assert.match(report, /格式转换工具箱测试报告/);
  assert.match(report, /图片互转: 通过/);
  assert.match(report, /photo.jpg/);
});
