# Format Converter Toolbox Design

## Goal

Build a low-cost web format conversion toolbox. The first version runs conversions locally in the user's browser so files are not uploaded to a server. The architecture should still leave room for a later backend service when traffic grows or advanced conversions require server-side processing.

## Product Scope

The first version supports common visual format conversions:

- PNG, JPG, and WebP image conversion.
- SVG to PNG, JPG, or WebP.
- Multiple images to one PDF.
- PDF pages to PNG or JPG images.

The first version does not promise conversions that are unreliable or expensive in a browser:

- JPG or PNG to true editable SVG vector graphics.
- PDF to SVG with full layout fidelity.
- Word, Excel, PPT, or other office documents to PDF.
- Very large batch conversions that exceed browser memory.

Unsupported conversions should be shown as future/server-side features instead of failing silently.

## User Experience

The app opens directly as a usable conversion tool, not a marketing landing page. The first screen contains:

- A compact header with the product name and a privacy note: files are processed locally and not uploaded.
- A conversion type selector for common tasks.
- A drag-and-drop upload area with file picker fallback.
- A file list with validation status, file size, and removable items.
- Output settings such as target format, image quality, PDF page scale, and page range where relevant.
- A convert button with progress and clear error messages.
- A results area for downloading generated files.

The interface should make unsupported paths clear. For example, selecting JPG to SVG should explain that true vectorization needs a later advanced engine instead of pretending to convert.

## Account Strategy

Version 1 does not require login. Anonymous users can use all local conversions.

The interface may reserve space for account features, but login should not block the core conversion flow. Later account features may include:

- Conversion history for cloud tasks.
- Larger server-side conversions.
- Batch queues.
- Member quotas or paid plans.
- API keys for business users.

When cloud conversion is added later, the app must distinguish between local conversion and uploaded cloud conversion. Any task that uploads a file should show a clear consent notice.

## Architecture

Use a frontend-first structure with a stable conversion interface:

- `ConversionRegistry`: lists supported input formats, output formats, labels, limits, and whether a route is local or future cloud.
- `LocalConverter`: performs browser-only conversions through Canvas, SVG rendering, PDF generation, and PDF rendering libraries.
- `CloudConverter`: a disabled placeholder interface for future backend conversion requests.
- `ConversionService`: picks the available converter based on the selected route and app configuration.
- UI components: conversion picker, drop zone, file queue, settings panel, progress area, result downloads, and unsupported feature notice.

The UI should call the conversion service through a small stable API so that future backend support can be added without redesigning the app.

## Local Conversion Details

Image conversions use browser APIs:

- Decode images with `Image`, `createImageBitmap`, or equivalent browser APIs.
- Render to `canvas`.
- Export with `canvas.toBlob()` for PNG, JPG, or WebP.

SVG conversion:

- Validate that the SVG is parseable.
- Render it into an image or canvas.
- Export through canvas to the selected raster format.

Images to PDF:

- Use a client-side PDF library.
- Fit each image onto a PDF page.
- Allow simple page size defaults such as A4 or original image ratio.

PDF to images:

- Use a browser PDF rendering library.
- Render selected pages to canvas.
- Export each page as PNG or JPG.

## Error Handling

The app should handle common problems with readable messages:

- Unsupported input format.
- Unsupported output route.
- Corrupt or unreadable file.
- File too large for local browser conversion.
- Browser does not support the requested output format.
- PDF is encrypted or cannot be rendered locally.

Errors should be shown per file when possible so one bad file does not block all valid files.

## Privacy And Cost

The first version has no server-side file processing. This keeps hosting costs near zero and improves user trust.

Recommended deployment options:

- Cloudflare Pages.
- GitHub Pages.
- Netlify static hosting.

Future server costs should only be introduced for features that cannot work reliably in the browser, such as office document conversion, advanced PDF processing, OCR, large batch jobs, and paid cloud queues.

## Testing And Verification

The first implementation should include focused tests or manual verification for:

- PNG to JPG/WebP conversion.
- JPG to PNG/WebP conversion.
- SVG to PNG conversion.
- Multiple images to PDF.
- PDF to image export using a simple sample PDF.
- Invalid file type handling.
- Unsupported conversion route display.
- Mobile and desktop layout checks.

## Open Decisions

- Final product name.
- Whether the first implementation should be plain HTML/CSS/JS or a Vite app.
- Whether ZIP downloads are included in version 1 or added later.
- Exact maximum file size for local conversion warnings.
