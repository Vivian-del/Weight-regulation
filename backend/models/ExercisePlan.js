// 运动计划表模型 - 对应"制定运动计划"
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const ExercisePlan = sequelize.define('ExercisePlan', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '计划ID'
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '用户ID',
        references: {
            model: User,
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    plan_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: '计划名称'
    },
    goal_type: {
        type: DataTypes.ENUM('weight_loss', 'muscle_gain', 'endurance', 'flexibility', 'general_health'),
        allowNull: false,
        comment: '运动目标'
    },
    target_calories: {
        type: DataTypes.INTEGER,
        comment: '目标消耗卡路里'
    },
    weekly_frequency: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 3,
        comment: '每周运动次数'
    },
    session_duration: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 30,
        comment: '每次时长(分钟)'
    },
    exercise_types: {
        type: DataTypes.JSON,
        allowNull: false,
        comment: '运动类型数组'
    },
    intensity_level: {
        type: DataTypes.ENUM('light', 'moderate', 'vigorous'),
        defaultValue: 'moderate',
        comment: '强度级别'
    },
    preferred_days: {
        type: DataTypes.JSON,
        comment: '偏好运动日'
    },
    preferred_time: {
        type: DataTypes.ENUM('morning', 'afternoon', 'evening', 'anytime'),
        defaultValue: 'anytime',
        comment: '偏好时间'
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: '开始日期'
    },
    end_date: {
        type: DataTypes.DATEONLY,
        comment: '结束日期'
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: '是否激活'
    },
    progress_status: {
        type: DataTypes.ENUM('not_started', 'in_progress', 'completed', 'paused'),
        defaultValue: 'not_started',
        comment: '进度状态'
    },
    completion_percentage: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '完成百分比'
    },
    description: {
        type: DataTypes.TEXT,
        comment: '计划描述'
    },
    notes: {
        type: DataTypes.TEXT,
        comment: '备注'
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        comment: '创建时间'
    },
    updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        onUpdate: DataTypes.NOW,
        comment: '更新时间'
    }
}, {
    tableName: 'exercise_plans',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_user_active',
            fields: ['user_id', 'is_active']
        },
        {
            name: 'idx_start_date',
            fields: ['start_date']
        }
    ]
});

// 定义关联关系
ExercisePlan.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

User.hasMany(ExercisePlan, {
    foreignKey: 'user_id',
    as: 'exercise_plans'
});

module.exports = ExercisePlan;