// 社区分类表模型 - 对应"加入讨论社群"
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CommunityCategory = sequelize.define('CommunityCategory', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '分类ID'
    },
    category_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        comment: '分类代码'
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: '分类名称'
    },
    description: {
        type: DataTypes.TEXT,
        comment: '分类描述'
    },
    icon_url: {
        type: DataTypes.STRING(500),
        comment: '图标URL'
    },
    color_code: {
        type: DataTypes.STRING(20),
        comment: '颜色代码'
    },
    post_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '帖子数量'
    },
    member_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '成员数量'
    },
    last_activity_at: {
        type: DataTypes.DATE,
        comment: '最后活动时间'
    },
    is_featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否推荐'
    },
    is_public: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: '是否公开'
    },
    join_method: {
        type: DataTypes.ENUM('open', 'approval', 'invite'),
        defaultValue: 'open',
        comment: '加入方式'
    },
    rules: {
        type: DataTypes.TEXT,
        comment: '社群规则'
    },
    display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '显示顺序'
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
    tableName: 'community_categories',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_display_order',
            fields: ['display_order']
        },
        {
            name: 'idx_is_featured',
            fields: ['is_featured']
        }
    ]
});

module.exports = CommunityCategory;