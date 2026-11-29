// 简化版前端静态文件服务器
const express = require('express');
const path = require('path');
const app = express();
const port = 8080;

// 直接提供静态文件
app.use(express.static(path.join(__dirname, '../frontend')));

// 启动服务器
app.listen(port, () => {
  console.log(`前端服务器运行在 http://localhost:${port}`);
  console.log(`登录页面: http://localhost:${port}/pages/login.html`);
});