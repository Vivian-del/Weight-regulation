// JWT身份验证中间件，用于保护需要登录才能访问的API接口。
require('dotenv').config();
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// 验证JWT令牌
const auth = async (req, res, next) => {
    try {
        // 从请求头获取令牌
        const authHeader = req.header('Authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: '未提供有效的身份验证令牌'
            });
        }

        // 提取令牌
        const token = authHeader.replace('Bearer ', '');

        // 验证令牌
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 查找用户
        const user = await User.findByPk(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: '用户不存在'
            });
        }

        // 将用户信息添加到请求对象中
        req.user = user;
        req.token = token;

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: '无效的令牌'
            });
        } else if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: '令牌已过期'
            });
        }

        res.status(500).json({
            success: false,
            message: '身份验证失败',
            error: error.message
        });
    }
};

module.exports = auth;