// 营养饮食计划表模型 - 对应"营养饮食建议"
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const DietPlan = sequelize.define('DietPlan', {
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
    daily_calories: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '每日卡路里'
    },
    protein_grams: {
        type: DataTypes.INTEGER,
        comment: '蛋白质(克)'
    },
    carb_grams: {
        type: DataTypes.INTEGER,
        comment: '碳水化合物(克)'
    },
    fat_grams: {
        type: DataTypes.INTEGER,
        comment: '脂肪(克)'
    },
    fiber_grams: {
        type: DataTypes.INTEGER,
        comment: '膳食纤维(克)'
    },
    protein_ratio: {
        type: DataTypes.DECIMAL(4, 2),
        comment: '蛋白质比例(%)'
    },
    carb_ratio: {
        type: DataTypes.DECIMAL(4, 2),
        comment: '碳水比例(%)'
    },
    fat_ratio: {
        type: DataTypes.DECIMAL(4, 2),
        comment: '脂肪比例(%)'
    },
    meals_per_day: {
        type: DataTypes.INTEGER,
        defaultValue: 3,
        comment: '每日餐数'
    },
    meal_schedule: {
        type: DataTypes.JSON,
        comment: '用餐时间安排'
    },
    recommended_foods: {
        type: DataTypes.JSON,
        comment: '推荐食物'
    },
    restricted_foods: {
        type: DataTypes.JSON,
        comment: '限制食物'
    },
    water_target_ml: {
        type: DataTypes.INTEGER,
        defaultValue: 2000,
        comment: '每日饮水目标(ml)'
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
    dietary_preferences: {
        type: DataTypes.JSON,
        comment: '饮食偏好'
    },
    allergies: {
        type: DataTypes.JSON,
        comment: '过敏食物'
    },
    description: {
        type: DataTypes.TEXT,
        comment: '计划描述'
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
    tableName: 'diet_plans',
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
DietPlan.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

User.hasMany(DietPlan, {
    foreignKey: 'user_id',
    as: 'diet_plans'
});

module.exports = DietPlan;