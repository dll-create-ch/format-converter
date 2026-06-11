import { getMimeForOutput } from "./conversionRegistry.js";
import { getBaseName } from "./fileUtils.js";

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
  if (!window.jspdf?.jsPDF) {
    throw new Error("PDF 生成库尚未加载，请刷新页面后重试。");
  }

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
