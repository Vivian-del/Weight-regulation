// 用户模型 - 数据库存储版本
const { sequelize, Sequelize } = require('../config/database');

// 定义用户模型
const User = sequelize.define('User', {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '用户ID'
    },
    username: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
        comment: '用户名'
    },
    email: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
        comment: '邮箱',
        validate: {
            isEmail: true
        }
    },
    password_hash: {
        type: Sequelize.STRING(255),
        allowNull: false,
        comment: '密码哈希'
    },
    phone: {
        type: Sequelize.STRING(20),
        comment: '手机号'
    },
    // 健康基本信息
    height: {
        type: Sequelize.DECIMAL(5, 2),
        comment: '身高(cm)'
    },
    gender: {
        type: Sequelize.ENUM('male', 'female', 'other'),
        comment: '性别'
    },
    birth_date: {
        type: Sequelize.DATE,
        comment: '出生日期'
    },
    activity_level: {
        type: Sequelize.ENUM('sedentary', 'light', 'moderate', 'active', 'very_active'),
        comment: '活动水平'
    },
    // 体重目标
    current_weight: {
        type: Sequelize.DECIMAL(5, 2),
        comment: '当前体重(kg)'
    },
    target_weight: {
        type: Sequelize.DECIMAL(5, 2),
        comment: '目标体重(kg)'
    },
    goal_type: {
        type: Sequelize.ENUM('lose_weight', 'gain_weight', 'maintain', 'muscle_gain'),
        comment: '目标类型'
    },
    weekly_goal: {
        type: Sequelize.DECIMAL(4, 2),
        comment: '每周目标(kg)'
    },
    deadline: {
        type: Sequelize.DATE,
        comment: '目标截止日期'
    },
    // 系统字段
    avatar_url: {
        type: Sequelize.STRING(500),
        comment: '头像URL'
    },
    theme_preference: {
        type: Sequelize.ENUM('light', 'dark', 'auto'),
        defaultValue: 'auto',
        comment: '主题偏好'
    },
    notification_enabled: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        comment: '通知开关'
    },
    is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        comment: '账号状态'
    },
    last_login_at: {
        type: Sequelize.DATE,
        comment: '最后登录时间'
    },
    created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
        comment: '创建时间'
    },
    updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
        onUpdate: Sequelize.NOW,
        comment: '更新时间'
    }
}, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
        // 暂时禁用beforeSave钩子，避免干扰控制器中的密码加密
        // 密码加密现在在authController.js中直接处理
    }
});

// 实例方法：验证密码 - 使用bcrypt比较
User.prototype.validatePassword = async function (password) {
    console.log('===== 密码验证开始 =====');
    console.log('用户ID:', this.id);
    console.log('密码参数类型:', typeof password);
    console.log('密码参数长度:', password ? password.length : 0);

    // 添加参数检查，确保password不为空
    if (!password || typeof password !== 'string') {
        console.error('密码参数无效:', { password, type: typeof password });
        return false;
    }

    try {
        // 直接从数据库中查询用户的密码哈希
        const [results] = await sequelize.query(
            'SELECT password_hash FROM users WHERE id = :id',
            {
                replacements: { id: this.id },
                type: sequelize.QueryTypes.SELECT
            }
        );

        console.log('数据库查询结果:', results ? '找到密码记录' : '未找到密码记录');

        if (results && results.password_hash) {
            console.log('存储密码哈希长度:', results.password_hash.length);
            console.log('存储密码哈希开头:', results.password_hash.substring(0, 10), '...');
            console.log('密码哈希类型:', typeof results.password_hash);

            // 确保密码哈希是字符串类型
            const storedPasswordHash = String(results.password_hash);

            // 动态导入bcrypt以避免循环依赖
            const bcrypt = require('bcrypt');

            // 使用bcrypt比较密码
            const isMatch = await bcrypt.compare(password, storedPasswordHash);
            console.log('密码验证结果:', isMatch);

            return isMatch;
        }
        console.error('未找到存储的密码');
        return false;
    } catch (error) {
        console.error('密码验证错误:', error.message);
        console.error('错误堆栈:', error.stack);
        return false;
    } finally {
        console.log('===== 密码验证结束 =====');
    }
};

// 实例方法：获取用户信息（不包含密码哈希）
User.prototype.toJSON = function () {
    const values = Object.assign({}, this.get());
    delete values.password_hash;
    return values;
};

module.exports = User;