// 体重记录数据模型，定义体重记录表的结构和与用户的关联关系。
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const WeightRecord = sequelize.define('WeightRecord', {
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
    weight: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        comment: '体重（kg）',
        validate: {
            min: 1,
            max: 500
        }
    },
    record_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: '记录日期',
        validate: {
            notEmpty: true
        }
    },
    record_time: {
        type: DataTypes.TIME,
        allowNull: true,
        comment: '记录时间'
    },
    body_fat_percentage: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: true,
        comment: '体脂率(%)'
    },
    muscle_mass: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: '肌肉量(kg)'
    },
    bmi: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: true,
        comment: '身体质量指数'
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: '备注'
    },
    mood: {
        type: DataTypes.ENUM('excellent', 'good', 'normal', 'bad', 'terrible'),
        allowNull: true,
        comment: '记录时心情'
    },
    photo_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
        comment: '记录照片'
    }
}, {
    tableName: 'weight_records',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            name: 'idx_weight_records_user_id',
            fields: ['user_id']
        },
        {
            name: 'idx_weight_records_record_date',
            fields: ['record_date']
        }
    ],
    // 禁用同一用户同一天只能记录一次的唯一键约束
    uniqueKeys: {
        composite: {
            fields: ['user_id', 'record_date'],
            unique: false
        }
    }
});

// 定义关联关系
WeightRecord.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

User.hasMany(WeightRecord, {
    foreignKey: 'user_id',
    as: 'weight_records'
});

module.exports = WeightRecord;