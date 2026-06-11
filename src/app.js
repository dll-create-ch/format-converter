import { DEFAULT_ROUTE_ID, ROUTES, getRouteById } from "./conversionRegistry.js";
import { convertFiles } from "./conversionService.js";
import {
  detectMime,
  formatBytes,
  makeDownloadUrl,
  revokeDownloadUrls,
  validateFileForRoute,
} from "./fileUtils.js";

const routeSelect = document.querySelector("#conversionRoute");
const routeDescription = document.querySelector("#routeDescription");
const fileInput = document.querySelector("#fileInput");
const dropZone = document.querySelector("#dropZone");
const fileList = document.querySelector("#fileList");
const settingsPanel = document.querySelector("#settingsPanel");
const convertButton = document.querySelector("#convertButton");
const statusMessage = document.querySelector("#statusMessage");
const resultsList = document.querySelector("#resultsList");

const state = {
  routeId: DEFAULT_ROUTE_ID,
  files: [],
  results: [],
  outputFormat: "png",
  quality: 0.92,
};

function init() {
  renderRoutes();
  bindEvents();
  render();
}

function renderRoutes() {
  routeSelect.innerHTML = ROUTES.map((route) => `<option value="${route.id}">${route.label}</option>`).join("");
  routeSelect.value = state.routeId;
}

function bindEvents() {
  routeSelect.addEventListener("change", () => {
    state.routeId = routeSelect.value;
    state.files = [];
    clearResults();
    const route = getRouteById(state.routeId);
    state.outputFormat = route.outputFormats[0];
    fileInput.value = "";
    statusMessage.classList.remove("is-error");
    render();
  });

  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fileInput.click();
    }
  });
  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("is-dragging");
  });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("is-dragging"));
  dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragging");
    addFiles(Array.from(event.dataTransfer.files));
  });
  fileInput.addEventListener("change", () => addFiles(Array.from(fileInput.files)));
  convertButton.addEventListener("click", convertCurrentFiles);
}

function addFiles(files) {
  const route = getRouteById(state.routeId);
  const validFiles = [];
  const errors = [];

  for (const file of files) {
    const error = validateFileForRoute(file, route);
    if (error) errors.push(error);
    else validFiles.push(file);
  }

  state.files = route.acceptsMultiple ? validFiles : validFiles.slice(0, 1);
  clearResults();
  statusMessage.classList.toggle("is-error", errors.length > 0);
  statusMessage.textContent = errors.length > 0 ? errors.join(" ") : "文件已添加。";
  render();
}

function removeFile(index) {
  state.files.splice(index, 1);
  clearResults();
  render();
}

async function convertCurrentFiles() {
  const route = getRouteById(state.routeId);
  statusMessage.classList.remove("is-error");
  statusMessage.textContent = "正在转换...";
  convertButton.disabled = true;
  clearResults();

  try {
    const converted = await convertFiles(route, state.files, {
      outputFormat: state.outputFormat,
      quality: state.quality,
    });
    state.results = converted.map((item) => ({
      ...item,
      url: makeDownloadUrl(item.blob),
    }));
    statusMessage.textContent = `转换完成，共 ${state.results.length} 个结果。`;
  } catch (error) {
    statusMessage.classList.add("is-error");
    statusMessage.textContent = error.message;
  } finally {
    render();
  }
}

function clearResults() {
  revokeDownloadUrls(state.results);
  state.results = [];
}

function render() {
  const route = getRouteById(state.routeId);
  routeDescription.textContent = route.description;
  renderSettings(route);
  renderFileList(route);
  renderResults();
  convertButton.disabled = state.files.length === 0 || route.mode !== "local";
  if (route.mode !== "local") {
    statusMessage.textContent = "这个转换需要后期服务器功能，第一版暂不启用。";
  } else if (state.files.length === 0 && !statusMessage.classList.contains("is-error")) {
    statusMessage.textContent = "请选择或拖拽文件。";
  }
}

function renderSettings(route) {
  const formatOptions = route.outputFormats
    .map((format) => `<option value="${format}">${format.toUpperCase()}</option>`)
    .join("");
  const qualityField =
    route.outputFormats.includes("jpg") || route.outputFormats.includes("webp")
      ? `<label for="quality">图片质量</label>
         <input id="quality" type="number" min="0.1" max="1" step="0.01" value="${state.quality}" />`
      : "";

  settingsPanel.innerHTML = `
    <label for="outputFormat">输出格式</label>
    <select id="outputFormat">${formatOptions}</select>
    ${qualityField}
  `;

  const outputFormat = settingsPanel.querySelector("#outputFormat");
  outputFormat.value = state.outputFormat;
  outputFormat.addEventListener("change", () => {
    state.outputFormat = outputFormat.value;
  });

  const qualityInput = settingsPanel.querySelector("#quality");
  if (qualityInput) {
    qualityInput.addEventListener("input", () => {
      state.quality = Number(qualityInput.value);
    });
  }
}

function renderFileList(route) {
  fileInput.accept = route.inputKinds.join(",");
  fileInput.multiple = route.acceptsMultiple;

  if (state.files.length === 0) {
    fileList.innerHTML = `<li class="empty-state">还没有添加文件。</li>`;
    return;
  }

  fileList.innerHTML = state.files
    .map(
      (file, index) => `
        <li class="file-item">
          <div class="file-meta">
            <div class="file-name">${file.name}</div>
            <div class="file-detail">${detectMime(file)} · ${formatBytes(file.size)}</div>
          </div>
          <button class="remove-button" type="button" data-index="${index}">移除</button>
        </li>
      `,
    )
    .join("");
  fileList.querySelectorAll(".remove-button").forEach((button) => {
    button.addEventListener("click", () => removeFile(Number(button.dataset.index)));
  });
}

function renderResults() {
  if (state.results.length === 0) {
    resultsList.innerHTML = `<p class="empty-state">转换完成后会出现在这里。</p>`;
    return;
  }

  resultsList.innerHTML = state.results
    .map(
      (result) => `
        <div class="result-item">
          <span class="file-name">${result.fileName}</span>
          <a class="download-link" href="${result.url}" download="${result.fileName}">下载</a>
        </div>
      `,
    )
    .join("");
}

init();
