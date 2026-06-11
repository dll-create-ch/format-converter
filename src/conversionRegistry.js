export const ROUTES = [
  {
    id: "image-to-image",
    label: "图片互转",
    description: "PNG、JPG、WebP 之间互相转换。",
    inputKinds: ["image/png", "image/jpeg", "image/webp"],
    outputFormats: ["png", "jpg", "webp"],
    mode: "local",
    acceptsMultiple: true,
    maxFileSizeMb: 50,
  },
  {
    id: "svg-to-image",
    label: "SVG 转图片",
    description: "把 SVG 渲染为 PNG、JPG 或 WebP。",
    inputKinds: ["image/svg+xml"],
    outputFormats: ["png", "jpg", "webp"],
    mode: "local",
    acceptsMultiple: true,
    maxFileSizeMb: 50,
  },
  {
    id: "images-to-pdf",
    label: "图片合成 PDF",
    description: "把多张 PNG、JPG 或 WebP 图片合成一个 PDF。",
    inputKinds: ["image/png", "image/jpeg", "image/webp"],
    outputFormats: ["pdf"],
    mode: "local",
    acceptsMultiple: true,
    maxFileSizeMb: 50,
  },
  {
    id: "pdf-to-image",
    label: "PDF 转图片",
    description: "把 PDF 页面导出为 PNG 或 JPG 图片。",
    inputKinds: ["application/pdf"],
    outputFormats: ["png", "jpg"],
    mode: "local",
    acceptsMultiple: false,
    maxFileSizeMb: 25,
  },
  {
    id: "jpg-to-svg",
    label: "JPG/PNG 转 SVG",
    description: "真实矢量化需要高级服务，后期接入服务器后支持。",
    inputKinds: ["image/png", "image/jpeg"],
    outputFormats: ["svg"],
    mode: "future-cloud",
    acceptsMultiple: true,
    maxFileSizeMb: 50,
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
