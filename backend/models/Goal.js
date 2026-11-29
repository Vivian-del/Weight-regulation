// 目标数据模型，定义目标表的结构和与用户的关联关系。
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const Goal = sequelize.define('Goal', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '目标ID'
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
    target_weight: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        comment: '目标体重（kg）',
        validate: {
            min: 1,
            max: 500
        }
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: '开始日期',
        validate: {
            notEmpty: true
        }
    },
    target_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        comment: '目标日期'
    },
    is_completed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: '是否完成'
    }
}, {
    tableName: 'goals',
    timestamps: true,
    underscored: true,
    indexes: [
        {
            name: 'idx_goals_user_id',
            fields: ['user_id']
        }
    ]
});

// 定义关联关系
Goal.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

User.hasMany(Goal, {
    foreignKey: 'user_id',
    as: 'goals'
});

module.exports = Goal;