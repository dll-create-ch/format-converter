const STATUS_LABELS = {
  pending: "未测试",
  pass: "通过",
  fail: "失败",
};

export const TEST_CHECKS = [
  { id: "image-to-image", label: "图片互转" },
  { id: "svg-to-image", label: "SVG 转图片" },
  { id: "images-to-pdf", label: "图片合成 PDF" },
  { id: "pdf-to-image", label: "PDF 转图片" },
  { id: "invalid-file", label: "非法文件提示" },
  { id: "future-cloud", label: "未来云端功能提示" },
];

export function isTestMode(search) {
  return new URLSearchParams(search).get("test") === "1";
}

export function createTestAssistantState() {
  return {
    enabled: true,
    checks: TEST_CHECKS.map((check) => ({ ...check, status: "pending" })),
    events: [],
  };
}

export function recordConversionSuccess(state, routeId, results, durationMs) {
  updateCheck(state, routeId, "pass");
  addEvent(
    state,
    "pass",
    `${getCheckLabel(routeId)} 转换成功，用时 ${durationMs} ms，结果：${formatResults(results)}`,
  );
}

export function recordConversionError(state, routeId, message) {
  updateCheck(state, routeId, "fail");
  addEvent(state, "fail", `${getCheckLabel(routeId)} 转换失败：${message}`);
}

export function recordValidationError(state, message) {
  updateCheck(state, "invalid-file", "fail");
  addEvent(state, "fail", `文件校验提示：${message}`);
}

export function recordFutureCloudNotice(state) {
  updateCheck(state, "future-cloud", "pass");
  addEvent(state, "pass", "未来云端功能已正确显示为暂不启用。");
}

export function buildTestReport(state) {
  const checks = state.checks.map((check) => `- ${check.label}: ${STATUS_LABELS[check.status]}`).join("\n");
  const events =
    state.events.length > 0
      ? state.events.map((event) => `- [${STATUS_LABELS[event.status]}] ${event.message}`).join("\n")
      : "- 暂无测试日志";

  return `# 格式转换工具箱测试报告

## 检查项

${checks}

## 转换日志

${events}`;
}

function updateCheck(state, checkId, status) {
  const check = state.checks.find((item) => item.id === checkId);
  if (check) check.status = status;
}

function addEvent(state, status, message) {
  state.events.unshift({
    status,
    message,
    time: new Date().toLocaleTimeString(),
  });
  state.events = state.events.slice(0, 20);
}

function getCheckLabel(checkId) {
  return TEST_CHECKS.find((check) => check.id === checkId)?.label ?? checkId;
}

function formatResults(results) {
  return results.map((result) => `${result.fileName} (${result.blob.size} B)`).join("，");
}
