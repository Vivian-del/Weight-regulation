// 运动记录表模型
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const ExercisePlan = require('./ExercisePlan');

const ExerciseRecord = sequelize.define('ExerciseRecord', {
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
    plan_id: {
        type: DataTypes.INTEGER,
        comment: '所属计划ID',
        references: {
            model: ExercisePlan,
            key: 'id'
        },
        onDelete: 'SET NULL'
    },
    exercise_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: '运动日期'
    },
    exercise_type: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: '运动类型'
    },
    duration_minutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '持续时间(分钟)'
    },
    calories_burned: {
        type: DataTypes.INTEGER,
        comment: '消耗卡路里'
    },
    distance_km: {
        type: DataTypes.DECIMAL(6, 2),
        comment: '距离(公里)'
    },
    avg_heart_rate: {
        type: DataTypes.INTEGER,
        comment: '平均心率'
    },
    max_heart_rate: {
        type: DataTypes.INTEGER,
        comment: '最大心率'
    },
    perceived_exertion: {
        type: DataTypes.ENUM('very_light', 'light', 'moderate', 'hard', 'very_hard', 'maximum'),
        comment: '自觉费力程度'
    },
    mood_before: {
        type: DataTypes.ENUM('excellent', 'good', 'normal', 'bad', 'terrible'),
        comment: '运动前心情'
    },
    mood_after: {
        type: DataTypes.ENUM('excellent', 'good', 'normal', 'bad', 'terrible'),
        comment: '运动后心情'
    },
    notes: {
        type: DataTypes.TEXT,
        comment: '备注'
    },
    equipment_used: {
        type: DataTypes.JSON,
        comment: '使用器械'
    },
    location: {
        type: DataTypes.STRING(200),
        comment: '运动地点'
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
    tableName: 'exercise_records',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_user_date',
            fields: ['user_id', { attribute: 'exercise_date', order: 'DESC' }]
        },
        {
            name: 'idx_plan_date',
            fields: ['plan_id', 'exercise_date']
        },
        {
            name: 'idx_date',
            fields: ['exercise_date']
        }
    ]
});

// 定义关联关系
ExerciseRecord.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

ExerciseRecord.belongsTo(ExercisePlan, {
    foreignKey: 'plan_id',
    as: 'exercise_plan'
});

User.hasMany(ExerciseRecord, {
    foreignKey: 'user_id',
    as: 'exercise_records'
});

ExercisePlan.hasMany(ExerciseRecord, {
    foreignKey: 'plan_id',
    as: 'exercise_records'
});

module.exports = ExerciseRecord;