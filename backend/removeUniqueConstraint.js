// 删除体重记录表中的唯一键约束脚本
const { sequelize } = require('./config/database');

async function removeUniqueConstraint() {
    try {
        console.log('正在连接数据库...');
        await sequelize.authenticate();

        console.log('正在删除唯一键约束...');
        // 直接执行SQL删除唯一键约束
        await sequelize.query('ALTER TABLE weight_records DROP INDEX uk_user_record_date;');

        console.log('唯一键约束删除成功！');

        // 检查是否还有其他唯一键约束
        const result = await sequelize.query('SHOW INDEXES FROM weight_records WHERE Key_name NOT LIKE "PRIMARY";');
        console.log('当前索引:', result[0].map(index => index.Key_name));

        process.exit(0);
    } catch (error) {
        console.error('删除唯一键约束失败:', error.message);
        // 如果约束不存在，也视为成功
        if (error.parent && error.parent.errno === 1091) {
            console.log('唯一键约束不存在，可能已经被删除');
            process.exit(0);
        }
        process.exit(1);
    }
}

removeUniqueConstraint();