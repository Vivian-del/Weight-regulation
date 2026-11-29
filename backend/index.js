// 极简版后端服务器
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');

// JWT密钥配置
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'; // 使用环境变量中的密钥

// 创建Express应用
const app = express();

// 导入数据库配置和模型
const { sequelize, Sequelize, testConnection, syncModels } = require('./config/database');
const User = require('./models/User');

// 导入API路由
const apiRoutes = require('./api/routes');

// 配置CORS - 允许所有跨域请求
const corsOptions = {
  origin: '*', // 允许所有来源
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true, // 允许携带凭证
  optionsSuccessStatus: 204
};

// 应用CORS中间件
app.use(cors(corsOptions));

// 显式处理OPTIONS请求
app.options('*', cors(corsOptions));

// 解析请求体
app.use(express.json());

// 简单的健康检查端点
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: '服务器运行中',
    timestamp: new Date().toISOString()
  });
});

// 挂载API路由
app.use('/api', apiRoutes);

// 提供前端静态文件服务
app.use(express.static(path.join(__dirname, '../frontend')));

// 处理单页应用的路由问题
app.get('*', (req, res) => {
  const requestedPath = req.path;
  // 如果请求的是API或已知的静态文件，则不处理
  if (requestedPath.startsWith('/api')) {
    // API路径应该由前面的apiRoutes处理，如果到达这里说明路径不存在
    res.status(404).json({
      success: false,
      message: 'API路径不存在'
    });
  } else if (requestedPath.includes('.html') || requestedPath.includes('.css') || requestedPath.includes('.js') || requestedPath.includes('.png') || requestedPath.includes('.jpg') || requestedPath.includes('.jpeg') || requestedPath.includes('.gif')) {
    // 静态文件应该由前面的express.static处理
    res.sendStatus(404);
  } else {
    // 否则返回index.html
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
  }
});

// 登录路由已移至 apiRoutes 中，通过 authController.login 处理

// 注册路由已移至 apiRoutes 中，通过 authController.register 处理

// 启动服务器
async function startServer() {
  try {
    // 测试数据库连接
    await testConnection();
    // 同步数据库模型
    await syncModels();

    // 创建测试用户（如果不存在）
    try {
      const testUsername = 'testuser';
      const existingUser = await User.findOne({ where: { username: testUsername } });

      if (!existingUser) {
        console.log('创建测试用户...');
        const testPassword = 'password123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(testPassword, salt);

        await User.create({
          username: testUsername,
          email: 'test@example.com',
          password_hash: hashedPassword
        });

        console.log('测试用户创建成功！');
        console.log('用户名:', testUsername);
        console.log('密码:', testPassword);
      } else {
        console.log('测试用户已存在');
      }
    } catch (error) {
      console.error('创建测试用户失败:', error.message);
    }

    const PORT = 3002;
    const HOST = '0.0.0.0';
    app.listen(PORT, HOST, () => {
      console.log(`服务器正在运行，端口: ${PORT}`);
      console.log(`API基础URL: http://localhost:${PORT}/api`);
      console.log(`服务器监听地址: ${HOST}:${PORT}`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
  }
}

// 启动服务器
startServer();