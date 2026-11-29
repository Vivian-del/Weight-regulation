// 食物记录表模型
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const DietPlan = require('./DietPlan');

const FoodRecord = sequelize.define('FoodRecord', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '记录ID'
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
    diet_plan_id: {
        type: DataTypes.INTEGER,
        comment: '饮食计划ID',
        references: {
            model: DietPlan,
            key: 'id'
        },
        onDelete: 'SET NULL'
    },
    record_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: '记录日期'
    },
    meal_type: {
        type: DataTypes.ENUM('breakfast', 'lunch', 'dinner', 'snack', 'other'),
        allowNull: false,
        comment: '餐次类型'
    },
    meal_time: {
        type: DataTypes.TIME,
        comment: '用餐时间'
    },
    food_name: {
        type: DataTypes.STRING(200),
        allowNull: false,
        comment: '食物名称'
    },
    quantity: {
        type: DataTypes.DECIMAL(6, 2),
        allowNull: false,
        comment: '数量'
    },
    unit: {
        type: DataTypes.STRING(20),
        allowNull: false,
        comment: '单位'
    },
    calories: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '卡路里'
    },
    protein: {
        type: DataTypes.DECIMAL(6, 2),
        comment: '蛋白质(g)'
    },
    carbs: {
        type: DataTypes.DECIMAL(6, 2),
        comment: '碳水化合物(g)'
    },
    fat: {
        type: DataTypes.DECIMAL(6, 2),
        comment: '脂肪(g)'
    },
    fiber: {
        type: DataTypes.DECIMAL(6, 2),
        comment: '膳食纤维(g)'
    },
    photo_url: {
        type: DataTypes.STRING(500),
        comment: '食物照片'
    },
    notes: {
        type: DataTypes.TEXT,
        comment: '备注'
    },
    location: {
        type: DataTypes.STRING(200),
        comment: '用餐地点'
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
    tableName: 'food_records',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_user_date',
            fields: ['user_id', { attribute: 'record_date', order: 'DESC' }]
        },
        {
            name: 'idx_meal_date',
            fields: ['record_date', 'meal_type']
        }
    ]
});

// 定义关联关系
FoodRecord.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

FoodRecord.belongsTo(DietPlan, {
    foreignKey: 'diet_plan_id',
    as: 'diet_plan'
});

User.hasMany(FoodRecord, {
    foreignKey: 'user_id',
    as: 'food_records'
});

DietPlan.hasMany(FoodRecord, {
    foreignKey: 'diet_plan_id',
    as: 'food_records'
});

module.exports = FoodRecord;