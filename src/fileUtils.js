export function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  const rounded = value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1);
  return `${rounded.replace(/\.0$/, "")} ${units[index]}`;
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
