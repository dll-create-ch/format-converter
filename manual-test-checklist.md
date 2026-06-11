# Manual Test Checklist

## Browser

- Open `http://localhost:5173`.
- Confirm the first screen shows the converter, not a marketing page.
- Confirm the header says files are processed locally and not uploaded.
- Open `http://localhost:5173/?test=1`.
- Confirm the test assistant sidebar appears.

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
- Confirm the test assistant marks the future cloud notice check as passed.

## Test Report

- Complete at least one successful conversion.
- Click 复制报告 in the test assistant sidebar.
- Paste the report into a text field and confirm it includes the checklist and conversion log.

## Responsive Layout

- Test desktop width around 1366 px.
- Test mobile width around 390 px.
- Confirm controls do not overlap or clip.
