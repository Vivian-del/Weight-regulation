// 数据库初始化工具
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// 确保从正确的位置加载.env文件
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// 读取数据库配置
const config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'weight_regulation'
};

// 读取schema.sql文件
const getSchema = () => {
  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  return fs.readFileSync(schemaPath, 'utf8');
};

// 初始化数据库
const initDatabase = async () => {
  let connection;
  
  try {
    // 先连接到MySQL服务器（不指定数据库）
    connection = await mysql.createConnection({
      host: config.host,
      user: config.user,
      password: config.password
    });
    
    // 创建数据库（如果不存在）
    console.log(`创建数据库 ${config.database}（如果不存在）...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${config.database}`);
    await connection.query(`USE ${config.database}`);
    
    // 读取并执行schema.sql
    const schema = getSchema();
    console.log('执行数据库schema...');
    
    // 将SQL语句按分号分割并执行
    const statements = schema.split(';');
    for (const statement of statements) {
      const trimmed = statement.trim();
      if (trimmed) {
        await connection.query(trimmed);
      }
    }
    
    console.log('数据库初始化成功！');
    return true;
  } catch (error) {
    console.error('数据库初始化失败:', error);
    return false;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// 导出函数
module.exports = {
  initDatabase
};

// 如果直接运行此脚本
if (require.main === module) {
  initDatabase();
}