// 社区成员表模型 - 对应"加入讨论社群"
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const CommunityCategory = require('./CommunityCategory');

const CommunityMember = sequelize.define('CommunityMember', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '成员ID'
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '用户ID'
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '社群ID'
    },
    member_role: {
        type: DataTypes.ENUM('owner', 'admin', 'moderator', 'member'),
        allowNull: false,
        defaultValue: 'member',
        comment: '成员角色'
    },
    join_date: {
        type: DataTypes.DATE,
        allowNull: false,
        comment: '加入日期'
    },
    join_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: '加入原因'
    },
    post_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '发帖数'
    },
    comment_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '评论数'
    },
    last_active_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: '最后活动时间'
    },
    is_muted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否禁言'
    },
    is_banned: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否封禁'
    },
    notifications_enabled: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: '通知开关'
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
    tableName: 'community_members',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_category_members',
            fields: ['category_id', 'member_role']
        },
        {
            name: 'idx_user_communities',
            fields: ['user_id', { attribute: 'join_date', order: 'DESC' }]
        }
    ]
});

// 关联关系
CommunityMember.belongsTo(User, {
    foreignKey: 'user_id',
    targetKey: 'id',
    as: 'User'
});

CommunityMember.belongsTo(CommunityCategory, {
    foreignKey: 'category_id',
    targetKey: 'id',
    as: 'Category'
});

User.hasMany(CommunityMember, {
    foreignKey: 'user_id',
    as: 'Memberships'
});

CommunityCategory.hasMany(CommunityMember, {
    foreignKey: 'category_id',
    as: 'Members'
});

module.exports = CommunityMember;