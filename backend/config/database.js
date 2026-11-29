// 数据库连接配置 - 真实MySQL数据库连接
require('dotenv').config();
const { Sequelize } = require('sequelize');

// 从环境变量获取数据库配置
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || 'password';
const DB_NAME = process.env.DB_NAME || 'weight_regulation';
const DB_PORT = process.env.DB_PORT || 3306;

// 创建真实的Sequelize实例连接到MySQL数据库
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: '127.0.0.1',
    port: DB_PORT,
    dialect: 'mysql',
    dialectOptions: {
        connectTimeout: 10000,
    },
    logging: false, // 关闭SQL查询日志输出
    define: {
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
        timestamps: true,
        underscored: true
    }
});

// 测试数据库连接
const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('数据库连接成功！');
    } catch (error) {
        console.error('数据库连接失败:', error);
        // 不退出进程，允许服务继续运行
    }
};

// 同步数据库模型
const syncModels = async () => {
    try {
        // 使用{ force: false }确保不会删除现有表
        await sequelize.sync({ force: false });
        console.log('数据库模型同步完成！');
    } catch (error) {
        console.error('数据库模型同步失败:', error);
        // 不退出进程，允许服务继续运行
    }
};

module.exports = {
    sequelize,
    Sequelize,
    testConnection,
    syncModels
};