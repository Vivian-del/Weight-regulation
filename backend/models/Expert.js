// 专家信息表模型 - 对应"咨询健康专家"
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Expert = sequelize.define('Expert', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '专家ID'
    },
    expert_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
        comment: '专家编号'
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: '姓名'
    },
    title: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: '职称/头衔'
    },
    expert_type: {
        type: DataTypes.ENUM('nutritionist', 'trainer', 'doctor', 'psychologist'),
        allowNull: false,
        comment: '专家类型'
    },
    education_background: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: '教育背景'
    },
    specialization: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: '专长领域'
    },
    years_experience: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '从业年限'
    },
    certifications: {
        type: DataTypes.JSON,
        comment: '资格证书'
    },
    consultation_methods: {
        type: DataTypes.JSON,
        allowNull: false,
        comment: '咨询方式'
    },
    available_times: {
        type: DataTypes.JSON,
        comment: '可预约时间'
    },
    consultation_fee: {
        type: DataTypes.DECIMAL(8, 2),
        comment: '咨询费用'
    },
    rating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.00,
        comment: '评分'
    },
    review_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '评价数量'
    },
    avatar_url: {
        type: DataTypes.STRING(500),
        comment: '头像URL'
    },
    introduction_video_url: {
        type: DataTypes.STRING(500),
        comment: '介绍视频URL'
    },
    description: {
        type: DataTypes.TEXT,
        comment: '详细描述'
    },
    contact_info: {
        type: DataTypes.JSON,
        comment: '联系信息'
    },
    is_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: '是否可咨询'
    },
    is_featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否推荐'
    },
    max_clients: {
        type: DataTypes.INTEGER,
        defaultValue: 50,
        comment: '最大客户数'
    },
    current_clients: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '当前客户数'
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
    tableName: 'experts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_type_status',
            fields: ['expert_type', 'is_available']
        },
        {
            name: 'idx_rating',
            fields: [{ attribute: 'rating', order: 'DESC' }]
        }
    ]
});

module.exports = Expert;