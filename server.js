const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 设置要代理的目标服务器地址（请替换为目标地址）
const TARGET_URL = 'https://ahonline.drnh.gov.tw/index.php?act=Archive';

// 托管静态前端网页
app.use(express.static(path.join(__dirname, 'public')));

// 配置反向代理路由
app.use(
  '/proxy',
  createProxyMiddleware({
    target: TARGET_URL,
    changeOrigin: true,
    secure: false, // 如果目标站点使用了自签名证书，设为 false
    pathRewrite: {
      '^/proxy': '', // 移除请求路径中的 /proxy 前缀
    },
    onProxyRes: function (proxyRes, req, res) {
      // 移除可能阻止 iframe 嵌入的安全响应头 (X-Frame-Options & CSP)
      delete proxyRes.headers['x-frame-options'];
      delete proxyRes.headers['content-security-policy'];
    },
    onProxyReq: function (proxyReq, req, res) {
      // 模拟标准请求头
      proxyReq.setHeader('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    }
  })
);

app.listen(PORT, () => {
  console.log(`代理服务器已启动: http://localhost:${PORT}`);
});
