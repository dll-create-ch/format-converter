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

## 自动测试

```bash
npm.cmd test
```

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
