// 专家咨询表模型 - 对应"咨询健康专家"
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const Expert = require('./Expert');

const ExpertConsultation = sequelize.define('ExpertConsultation', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '咨询ID'
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '用户ID'
    },
    expert_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '专家ID'
    },
    consultation_code: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true,
        comment: '咨询单号'
    },
    consultation_type: {
        type: DataTypes.ENUM('online', 'offline', 'phone', 'video'),
        allowNull: false,
        comment: '咨询类型'
    },
    consultation_subject: {
        type: DataTypes.STRING(255),
        allowNull: false,
        comment: '咨询主题'
    },
    consultation_status: {
        type: DataTypes.ENUM('pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rescheduled'),
        allowNull: false,
        defaultValue: 'pending',
        comment: '咨询状态'
    },
    appointment_time: {
        type: DataTypes.DATE,
        allowNull: false,
        comment: '预约时间'
    },
    actual_start_time: {
        type: DataTypes.DATE,
        comment: '实际开始时间'
    },
    actual_end_time: {
        type: DataTypes.DATE,
        comment: '实际结束时间'
    },
    user_question: {
        type: DataTypes.TEXT,
        comment: '用户问题描述'
    },
    health_data_attachment: {
        type: DataTypes.JSON,
        comment: '健康数据附件'
    },
    consultation_content: {
        type: DataTypes.TEXT,
        comment: '咨询内容记录'
    },
    expert_advice: {
        type: DataTypes.TEXT,
        comment: '专家建议'
    },
    follow_up_plan: {
        type: DataTypes.JSON,
        comment: '后续跟进计划'
    },
    consultation_fee: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: false,
        comment: '咨询费用'
    },
    payment_status: {
        type: DataTypes.ENUM('unpaid', 'paid', 'refunded', 'partial_refunded'),
        allowNull: false,
        defaultValue: 'unpaid',
        comment: '支付状态'
    },
    payment_method: {
        type: DataTypes.ENUM('wechat', 'alipay', 'bank_transfer', 'credit_card'),
        comment: '支付方式'
    },
    transaction_id: {
        type: DataTypes.STRING(100),
        comment: '交易流水号'
    },
    user_rating: {
        type: DataTypes.INTEGER,
        validate: {
            min: 1,
            max: 5
        },
        comment: '用户评分'
    },
    user_review: {
        type: DataTypes.TEXT,
        comment: '用户评价'
    },
    expert_rating: {
        type: DataTypes.INTEGER,
        validate: {
            min: 1,
            max: 5
        },
        comment: '专家评分'
    },
    expert_review: {
        type: DataTypes.TEXT,
        comment: '专家评价'
    },
    cancellation_reason: {
        type: DataTypes.TEXT,
        comment: '取消原因'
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
    tableName: 'expert_consultations',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_user_expert',
            fields: ['user_id', 'expert_id']
        },
        {
            name: 'idx_status',
            fields: ['consultation_status']
        },
        {
            name: 'idx_appointment_time',
            fields: ['appointment_time']
        }
    ]
});

// 关联关系
ExpertConsultation.belongsTo(User, {
    foreignKey: 'user_id',
    targetKey: 'id',
    as: 'User'
});

ExpertConsultation.belongsTo(Expert, {
    foreignKey: 'expert_id',
    targetKey: 'id',
    as: 'Expert'
});

User.hasMany(ExpertConsultation, {
    foreignKey: 'user_id',
    as: 'Consultations'
});

Expert.hasMany(ExpertConsultation, {
    foreignKey: 'expert_id',
    as: 'Consultations'
});

module.exports = ExpertConsultation;