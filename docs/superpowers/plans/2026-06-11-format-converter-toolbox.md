# Format Converter Toolbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a low-cost browser-only format conversion toolbox for PNG, JPG, WebP, SVG, and PDF routes, while reserving clean extension points for later account and backend conversion features.

**Architecture:** Use a static HTML/CSS/JavaScript app so it can be hosted cheaply on static hosting. Keep conversion route metadata in a registry, route execution through a conversion service, implement local converters now, and expose disabled cloud/account affordances for later stages without blocking anonymous local use.

**Tech Stack:** Plain HTML, CSS, and ES modules; browser Canvas APIs; `jsPDF` through CDN for image-to-PDF; `pdf.js` through CDN for PDF-to-image rendering; manual browser verification for conversion behavior.

---

## File Structure

- `index.html`: App shell, CDN library loading, and root UI containers.
- `styles.css`: Responsive layout, controls, drag/drop, file list, progress, and result styling.
- `src/app.js`: UI state, event wiring, file queue, settings handling, and rendering.
- `src/conversionRegistry.js`: Supported routes, future routes, MIME mappings, limits, and labels.
- `src/conversionService.js`: Stable conversion API that picks local routes now and returns cloud-disabled messages for future routes.
- `src/localConverters.js`: Browser-only conversion implementations for images, SVG, image-to-PDF, and PDF-to-image.
- `src/fileUtils.js`: File type detection, filenames, download helpers, byte formatting, and Blob helpers.
- `src/cloudConverter.js`: Disabled future backend adapter with a clear API shape.
- `README.md`: Project purpose, local usage, deployment options, privacy notes, and roadmap.
- `manual-test-checklist.md`: Concrete manual tests for supported and unsupported routes.

## Task 1: Static App Skeleton

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `src/app.js`
- Create: `README.md`

- [ ] **Step 1: Create the app shell**

Create `index.html` with this complete content:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>格式转换工具箱</title>
    <link rel="stylesheet" href="./styles.css" />
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js" defer></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.min.mjs" type="module"></script>
    <script type="module" src="./src/app.js"></script>
  </head>
  <body>
    <header class="app-header">
      <div>
        <p class="eyebrow">本地处理 · 不上传服务器</p>
        <h1>格式转换工具箱</h1>
        <p class="header-copy">在浏览器里转换 PNG、JPG、WebP、SVG 和 PDF。后期可接入账号和云端高级转换。</p>
      </div>
      <button class="ghost-button" type="button" disabled>登录功能规划中</button>
    </header>

    <main class="app-layout">
      <section class="tool-panel" aria-label="转换工具">
        <div class="field-group">
          <label for="conversionRoute">转换类型</label>
          <select id="conversionRoute"></select>
          <p id="routeDescription" class="hint"></p>
        </div>

        <div id="dropZone" class="drop-zone" tabindex="0" role="button" aria-label="选择或拖拽文件">
          <strong>拖拽文件到这里</strong>
          <span>或点击选择文件</span>
          <input id="fileInput" type="file" multiple hidden />
        </div>

        <div id="settingsPanel" class="settings-panel" aria-label="输出设置"></div>

        <button id="convertButton" class="primary-button" type="button" disabled>开始转换</button>
        <div id="statusMessage" class="status-message" role="status"></div>
      </section>

      <section class="queue-panel" aria-label="文件和结果">
        <div>
          <h2>待转换文件</h2>
          <ul id="fileList" class="file-list"></ul>
        </div>
        <div>
          <h2>转换结果</h2>
          <div id="resultsList" class="results-list"></div>
        </div>
      </section>
    </main>

    <section class="future-panel" aria-label="未来功能">
      <h2>后期服务器功能</h2>
      <p>当用户量增长后，可加入登录、会员额度、转换历史、大文件队列、Office 转 PDF、OCR 和高级 PDF 处理。</p>
    </section>
  </body>
</html>
```

- [ ] **Step 2: Create base styles**

Create `styles.css` with responsive, readable styling:

```css
:root {
  color-scheme: light;
  --bg: #f6f8fb;
  --surface: #ffffff;
  --text: #172033;
  --muted: #647084;
  --line: #d9e0ea;
  --primary: #2563eb;
  --primary-dark: #1d4ed8;
  --danger: #b42318;
  --success: #067647;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
}

.app-header,
.app-layout,
.future-panel {
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 32px 0 20px;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--primary);
  font-weight: 700;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin-bottom: 10px;
  font-size: 34px;
}

h2 {
  font-size: 18px;
}

.header-copy,
.hint,
.status-message,
.future-panel p {
  color: var(--muted);
}

.app-layout {
  display: grid;
  grid-template-columns: 390px 1fr;
  gap: 20px;
  align-items: start;
}

.tool-panel,
.queue-panel,
.future-panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
}

.tool-panel,
.queue-panel {
  padding: 20px;
}

.queue-panel {
  display: grid;
  gap: 22px;
}

.future-panel {
  margin-top: 20px;
  padding: 18px 20px;
}

.field-group,
.settings-panel {
  display: grid;
  gap: 8px;
  margin-bottom: 18px;
}

label {
  font-weight: 700;
}

select,
input[type="number"] {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 10px 12px;
  font: inherit;
  background: #fff;
}

.drop-zone {
  display: grid;
  place-items: center;
  gap: 8px;
  min-height: 170px;
  margin-bottom: 18px;
  border: 2px dashed #aab7c8;
  border-radius: 8px;
  background: #f9fbff;
  color: var(--muted);
  cursor: pointer;
  text-align: center;
}

.drop-zone.is-dragging {
  border-color: var(--primary);
  background: #eef4ff;
}

.primary-button,
.ghost-button,
.download-link,
.remove-button {
  border-radius: 8px;
  font: inherit;
}

.primary-button {
  width: 100%;
  border: 0;
  padding: 12px 16px;
  background: var(--primary);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.primary-button:disabled {
  cursor: not-allowed;
  background: #9aa8bd;
}

.ghost-button {
  border: 1px solid var(--line);
  padding: 10px 14px;
  background: #fff;
  color: var(--muted);
}

.file-list {
  display: grid;
  gap: 10px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.file-item,
.result-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 12px;
}

.file-meta {
  min-width: 0;
}

.file-name {
  overflow-wrap: anywhere;
  font-weight: 700;
}

.file-detail {
  margin-top: 4px;
  color: var(--muted);
  font-size: 13px;
}

.remove-button {
  border: 1px solid var(--line);
  background: #fff;
  color: var(--danger);
  cursor: pointer;
}

.results-list {
  display: grid;
  gap: 10px;
}

.download-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  background: #ecfdf3;
  color: var(--success);
  text-decoration: none;
  font-weight: 700;
}

.status-message {
  min-height: 22px;
  margin-top: 12px;
}

.status-message.is-error {
  color: var(--danger);
}

@media (max-width: 820px) {
  .app-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .app-layout {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 3: Add temporary boot script**

Create `src/app.js` with this initial content:

```js
const statusMessage = document.querySelector("#statusMessage");
statusMessage.textContent = "请选择转换类型并添加文件。";
```

- [ ] **Step 4: Create README**

Create `README.md`:

```markdown
# 格式转换工具箱

一个低成本的网页版格式转换工具。第一版在浏览器本地处理文件，不上传服务器。

## 第一版能力

- PNG / JPG / WebP 图片互转
- SVG 转 PNG / JPG / WebP
- 多张图片合成 PDF
- PDF 页面导出为 PNG / JPG

## 后期能力

- 登录账号
- 会员额度
- 云端大文件转换
- Office 转 PDF
- OCR 和高级 PDF 处理

## 本地运行

可以直接用静态服务器打开：

```bash
python -m http.server 5173
```

然后访问 `http://localhost:5173`。
```

- [ ] **Step 5: Verify skeleton**

Run:

```powershell
Get-ChildItem -Recurse
```

Expected: `index.html`, `styles.css`, `README.md`, and `src/app.js` exist.

- [ ] **Step 6: Commit**

```bash
git add index.html styles.css src/app.js README.md
git commit -m "feat: add static converter app shell"
```

## Task 2: Conversion Registry And File Utilities

**Files:**
- Create: `src/conversionRegistry.js`
- Create: `src/fileUtils.js`
- Modify: `src/app.js`

- [ ] **Step 1: Create conversion registry**

Create `src/conversionRegistry.js`:

```js
export const ROUTES = [
  {
    id: "image-to-image",
    label: "图片互转",
    description: "PNG、JPG、WebP 之间互相转换。",
    inputKinds: ["image/png", "image/jpeg", "image/webp"],
    outputFormats: ["png", "jpg", "webp"],
    mode: "local",
    acceptsMultiple: true,
  },
  {
    id: "svg-to-image",
    label: "SVG 转图片",
    description: "把 SVG 渲染为 PNG、JPG 或 WebP。",
    inputKinds: ["image/svg+xml"],
    outputFormats: ["png", "jpg", "webp"],
    mode: "local",
    acceptsMultiple: true,
  },
  {
    id: "images-to-pdf",
    label: "图片合成 PDF",
    description: "把多张 PNG、JPG 或 WebP 图片合成一个 PDF。",
    inputKinds: ["image/png", "image/jpeg", "image/webp"],
    outputFormats: ["pdf"],
    mode: "local",
    acceptsMultiple: true,
  },
  {
    id: "pdf-to-image",
    label: "PDF 转图片",
    description: "把 PDF 页面导出为 PNG 或 JPG 图片。",
    inputKinds: ["application/pdf"],
    outputFormats: ["png", "jpg"],
    mode: "local",
    acceptsMultiple: false,
  },
  {
    id: "jpg-to-svg",
    label: "JPG/PNG 转 SVG",
    description: "真实矢量化需要高级服务，后期接入服务器后支持。",
    inputKinds: ["image/png", "image/jpeg"],
    outputFormats: ["svg"],
    mode: "future-cloud",
    acceptsMultiple: true,
  },
];

export const DEFAULT_ROUTE_ID = "image-to-image";

export function getRouteById(routeId) {
  return ROUTES.find((route) => route.id === routeId) ?? ROUTES[0];
}

export function getMimeForOutput(format) {
  const mimeMap = {
    png: "image/png",
    jpg: "image/jpeg",
    webp: "image/webp",
    pdf: "application/pdf",
    svg: "image/svg+xml",
  };
  return mimeMap[format];
}
```

- [ ] **Step 2: Create file utilities**

Create `src/fileUtils.js`:

```js
export function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

export function getFileExtension(fileName) {
  return fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";
}

export function getBaseName(fileName) {
  return fileName.replace(/\.[^/.]+$/, "");
}

export function detectMime(file) {
  if (file.type) return file.type;
  const extension = getFileExtension(file.name);
  const mimeByExtension = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    svg: "image/svg+xml",
    pdf: "application/pdf",
  };
  return mimeByExtension[extension] ?? "application/octet-stream";
}

export function makeDownloadUrl(blob) {
  return URL.createObjectURL(blob);
}

export function revokeDownloadUrls(results) {
  for (const result of results) {
    if (result.url) URL.revokeObjectURL(result.url);
  }
}
```

- [ ] **Step 3: Wire registry into UI**

Replace `src/app.js` with:

```js
import { DEFAULT_ROUTE_ID, ROUTES, getRouteById } from "./conversionRegistry.js";
import { detectMime, formatBytes } from "./fileUtils.js";

const routeSelect = document.querySelector("#conversionRoute");
const routeDescription = document.querySelector("#routeDescription");
const fileInput = document.querySelector("#fileInput");
const dropZone = document.querySelector("#dropZone");
const fileList = document.querySelector("#fileList");
const settingsPanel = document.querySelector("#settingsPanel");
const convertButton = document.querySelector("#convertButton");
const statusMessage = document.querySelector("#statusMessage");

const state = {
  routeId: DEFAULT_ROUTE_ID,
  files: [],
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
    const route = getRouteById(state.routeId);
    state.outputFormat = route.outputFormats[0];
    fileInput.value = "";
    render();
  });

  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") fileInput.click();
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
}

function addFiles(files) {
  const route = getRouteById(state.routeId);
  const acceptedFiles = files.filter((file) => route.inputKinds.includes(detectMime(file)));
  state.files = route.acceptsMultiple ? acceptedFiles : acceptedFiles.slice(0, 1);
  statusMessage.textContent =
    acceptedFiles.length === files.length ? "文件已添加。" : "部分文件格式不支持，已自动忽略。";
  render();
}

function removeFile(index) {
  state.files.splice(index, 1);
  render();
}

function render() {
  const route = getRouteById(state.routeId);
  routeDescription.textContent = route.description;
  renderSettings(route);
  renderFileList(route);
  convertButton.disabled = state.files.length === 0 || route.mode !== "local";
  if (route.mode !== "local") {
    statusMessage.textContent = "这个转换需要后期服务器功能，第一版暂不启用。";
  } else if (state.files.length === 0) {
    statusMessage.textContent = "请选择或拖拽文件。";
  }
}

function renderSettings(route) {
  const formatOptions = route.outputFormats
    .map((format) => `<option value="${format}">${format.toUpperCase()}</option>`)
    .join("");
  settingsPanel.innerHTML = `
    <label for="outputFormat">输出格式</label>
    <select id="outputFormat">${formatOptions}</select>
    ${
      route.outputFormats.includes("jpg") || route.outputFormats.includes("webp")
        ? `<label for="quality">图片质量</label>
           <input id="quality" type="number" min="0.1" max="1" step="0.01" value="${state.quality}" />`
        : ""
    }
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
  fileInput.accept = route.inputKinds.join(",");
  fileInput.multiple = route.acceptsMultiple;
}

init();
```

- [ ] **Step 4: Verify route UI manually**

Run:

```powershell
python -m http.server 5173
```

Expected: the page loads at `http://localhost:5173`; changing conversion type updates the description and output format options.

- [ ] **Step 5: Commit**

```bash
git add src/conversionRegistry.js src/fileUtils.js src/app.js
git commit -m "feat: add conversion registry and file queue"
```

## Task 3: Local Conversion Service

**Files:**
- Create: `src/localConverters.js`
- Create: `src/cloudConverter.js`
- Create: `src/conversionService.js`
- Modify: `src/app.js`

- [ ] **Step 1: Create disabled cloud converter**

Create `src/cloudConverter.js`:

```js
export async function convertWithCloud() {
  throw new Error("这个转换需要后期服务器功能，当前版本不会上传文件。");
}
```

- [ ] **Step 2: Create local converter helpers**

Create `src/localConverters.js`:

```js
import { getBaseName, getFileExtension } from "./fileUtils.js";
import { getMimeForOutput } from "./conversionRegistry.js";

function loadImageFromUrl(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("图片无法读取。"));
    image.src = url;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("浏览器无法导出该格式。"));
      },
      mimeType,
      quality,
    );
  });
}

async function fileToCanvas(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImageFromUrl(url);
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function convertImageToImage(file, outputFormat, quality) {
  const canvas = await fileToCanvas(file);
  const mimeType = getMimeForOutput(outputFormat);
  const blob = await canvasToBlob(canvas, mimeType, quality);
  return {
    blob,
    fileName: `${getBaseName(file.name)}.${outputFormat}`,
  };
}

export async function convertSvgToImage(file, outputFormat, quality) {
  const svgText = await file.text();
  const parser = new DOMParser();
  const documentResult = parser.parseFromString(svgText, "image/svg+xml");
  if (documentResult.querySelector("parsererror")) {
    throw new Error("SVG 文件无法解析。");
  }
  const svgBlob = new Blob([svgText], { type: "image/svg+xml" });
  const svgFile = new File([svgBlob], file.name, { type: "image/svg+xml" });
  return convertImageToImage(svgFile, outputFormat, quality);
}

export async function convertImagesToPdf(files) {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  for (let index = 0; index < files.length; index += 1) {
    if (index > 0) pdf.addPage();
    const canvas = await fileToCanvas(files[index]);
    const imageData = canvas.toDataURL("image/jpeg", 0.92);
    const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
    const width = canvas.width * ratio;
    const height = canvas.height * ratio;
    const x = (pageWidth - width) / 2;
    const y = (pageHeight - height) / 2;
    pdf.addImage(imageData, "JPEG", x, y, width, height);
  }

  return {
    blob: pdf.output("blob"),
    fileName: "converted-images.pdf",
  };
}

export async function convertPdfToImages(file, outputFormat, quality) {
  const pdfjsLib = await import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.min.mjs");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs";
  const bytes = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
  const results = [];
  const mimeType = getMimeForOutput(outputFormat);

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const context = canvas.getContext("2d");
    await page.render({ canvasContext: context, viewport }).promise;
    const blob = await canvasToBlob(canvas, mimeType, quality);
    results.push({
      blob,
      fileName: `${getBaseName(file.name)}-page-${pageNumber}.${outputFormat}`,
    });
  }

  return results;
}

export async function convertLocally(route, files, settings) {
  if (route.id === "image-to-image") {
    return Promise.all(files.map((file) => convertImageToImage(file, settings.outputFormat, settings.quality)));
  }
  if (route.id === "svg-to-image") {
    return Promise.all(files.map((file) => convertSvgToImage(file, settings.outputFormat, settings.quality)));
  }
  if (route.id === "images-to-pdf") {
    return [await convertImagesToPdf(files)];
  }
  if (route.id === "pdf-to-image") {
    return convertPdfToImages(files[0], settings.outputFormat, settings.quality);
  }
  throw new Error(`不支持 ${route.label}。`);
}
```

- [ ] **Step 3: Create conversion service**

Create `src/conversionService.js`:

```js
import { convertWithCloud } from "./cloudConverter.js";
import { convertLocally } from "./localConverters.js";

export async function convertFiles(route, files, settings) {
  if (route.mode === "local") {
    return convertLocally(route, files, settings);
  }
  return convertWithCloud(route, files, settings);
}
```

- [ ] **Step 4: Wire conversion into app**

Modify `src/app.js` by importing conversion helpers:

```js
import { convertFiles } from "./conversionService.js";
import { makeDownloadUrl, revokeDownloadUrls } from "./fileUtils.js";
```

Add `results: []` to `state`.

Add this click handler inside `bindEvents()`:

```js
convertButton.addEventListener("click", convertCurrentFiles);
```

Add this function:

```js
async function convertCurrentFiles() {
  const route = getRouteById(state.routeId);
  statusMessage.classList.remove("is-error");
  statusMessage.textContent = "正在转换...";
  convertButton.disabled = true;
  revokeDownloadUrls(state.results);
  state.results = [];
  renderResults();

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
    renderResults();
    render();
  }
}

function renderResults() {
  const resultsList = document.querySelector("#resultsList");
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
```

- [ ] **Step 5: Verify one conversion manually**

Run:

```powershell
python -m http.server 5173
```

Expected: choosing a PNG or JPG file and converting it to another image format produces a downloadable result.

- [ ] **Step 6: Commit**

```bash
git add src/localConverters.js src/cloudConverter.js src/conversionService.js src/app.js
git commit -m "feat: add local conversion service"
```

## Task 4: Validation, Limits, And Better Feedback

**Files:**
- Modify: `src/conversionRegistry.js`
- Modify: `src/app.js`
- Modify: `src/fileUtils.js`

- [ ] **Step 1: Add local size limits**

Modify each local route in `src/conversionRegistry.js` to include:

```js
maxFileSizeMb: 50,
```

For `pdf-to-image`, use:

```js
maxFileSizeMb: 25,
```

- [ ] **Step 2: Add validation helper**

Add this to `src/fileUtils.js`:

```js
export function validateFileForRoute(file, route) {
  const mime = detectMime(file);
  const maxBytes = route.maxFileSizeMb * 1024 * 1024;
  if (!route.inputKinds.includes(mime)) {
    return `${file.name} 的格式不支持。`;
  }
  if (file.size > maxBytes) {
    return `${file.name} 超过 ${route.maxFileSizeMb} MB，本地转换可能失败。`;
  }
  return "";
}
```

- [ ] **Step 3: Use validation in file queue**

Modify `addFiles(files)` in `src/app.js` so it validates files:

```js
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
  statusMessage.classList.toggle("is-error", errors.length > 0);
  statusMessage.textContent = errors.length > 0 ? errors.join(" ") : "文件已添加。";
  render();
}
```

Also add `validateFileForRoute` to the `fileUtils.js` import.

- [ ] **Step 4: Verify invalid files**

Run:

```powershell
python -m http.server 5173
```

Expected: selecting a `.txt` file on an image route shows an error and does not add it to the queue.

- [ ] **Step 5: Commit**

```bash
git add src/conversionRegistry.js src/fileUtils.js src/app.js
git commit -m "feat: validate files before conversion"
```

## Task 5: Manual Test Checklist And Deployment Notes

**Files:**
- Create: `manual-test-checklist.md`
- Modify: `README.md`

- [ ] **Step 1: Create manual test checklist**

Create `manual-test-checklist.md`:

```markdown
# Manual Test Checklist

## Browser

- Open `http://localhost:5173`.
- Confirm the first screen shows the converter, not a marketing page.
- Confirm the header says files are processed locally and not uploaded.

## Image Conversion

- Select 图片互转.
- Upload a PNG.
- Convert to JPG.
- Download and open the JPG.
- Convert the same PNG to WebP.
- Download and open the WebP.

## SVG Conversion

- Select SVG 转图片.
- Upload a valid SVG.
- Convert to PNG.
- Download and open the PNG.

## Images To PDF

- Select 图片合成 PDF.
- Upload two image files.
- Convert to PDF.
- Download and open the PDF.
- Confirm each image appears on its own page.

## PDF To Image

- Select PDF 转图片.
- Upload a simple PDF.
- Convert to PNG.
- Download at least one page image.

## Unsupported Future Route

- Select JPG/PNG 转 SVG.
- Confirm the convert button is disabled.
- Confirm the message explains this needs future server support.

## Responsive Layout

- Test desktop width around 1366 px.
- Test mobile width around 390 px.
- Confirm controls do not overlap or clip.
```

- [ ] **Step 2: Expand README**

Append this to `README.md`:

```markdown
## 隐私说明

第一版转换在浏览器本地完成。文件不会上传到服务器。

当后期加入云端转换时，页面会明确区分本地转换和云端转换，并在上传文件前提示用户确认。

## 低成本部署

这是静态网站，可以部署到：

- Cloudflare Pages
- GitHub Pages
- Netlify

## 架构预留

代码中保留 `CloudConverter` 接口。当前版本默认禁用云端转换，后期可接入登录、会员额度、任务队列和服务器转换服务。
```

- [ ] **Step 3: Run final manual verification**

Run:

```powershell
python -m http.server 5173
```

Expected: each checklist item that has a matching sample file can be completed.

- [ ] **Step 4: Commit**

```bash
git add manual-test-checklist.md README.md
git commit -m "docs: add converter test and deployment notes"
```

## Task 6: Git Permission Recovery

**Files:**
- No source file changes required.

- [ ] **Step 1: Confirm whether the block is Codex sandboxing**

Run:

```powershell
git add docs/superpowers/specs/2026-06-11-format-converter-toolbox-design.md
```

Expected in the current restricted profile: this may fail with `Unable to create ... .git/index.lock: Permission denied`.

- [ ] **Step 2: If blocked, fix the Codex workspace permission**

In Codex Desktop, allow write access for repository Git metadata or run the workspace with full write permission for `C:\Users\DLL\Documents\开发网页`, including `.git`.

The important path is:

```text
C:\Users\DLL\Documents\开发网页\.git
```

- [ ] **Step 3: Retry staging after permission change**

Run:

```powershell
git add docs/superpowers/specs/2026-06-11-format-converter-toolbox-design.md docs/superpowers/plans/2026-06-11-format-converter-toolbox.md
git status --short
```

Expected: both documents are staged or visible as added files.

- [ ] **Step 4: Commit planning docs**

Run:

```bash
git commit -m "docs: add converter design and implementation plan"
```

Expected: the repository has its first commit or a new docs commit.
