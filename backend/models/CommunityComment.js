// 社区评论表模型 - 对应"加入讨论社群"
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const CommunityPost = require('./CommunityPost');

const CommunityComment = sequelize.define('CommunityComment', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '评论ID'
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '用户ID'
    },
    post_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '帖子ID'
    },
    parent_id: {
        type: DataTypes.INTEGER,
        defaultValue: null,
        comment: '父评论ID'
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: '评论内容'
    },
    image_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
        comment: '图片URL'
    },
    is_edited: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否编辑过'
    },
    is_hidden: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否隐藏'
    },
    like_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '点赞数'
    },
    reply_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '回复数'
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
    tableName: 'community_comments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_post_comments',
            fields: ['post_id', 'created_at']
        },
        {
            name: 'idx_user_comments',
            fields: ['user_id', { attribute: 'created_at', order: 'DESC' }]
        },
        {
            name: 'idx_parent_comments',
            fields: ['parent_id']
        }
    ]
});

// 关联关系
CommunityComment.belongsTo(User, {
    foreignKey: 'user_id',
    targetKey: 'id',
    as: 'User'
});

CommunityComment.belongsTo(CommunityPost, {
    foreignKey: 'post_id',
    targetKey: 'id',
    as: 'Post'
});

// 自关联 - 回复评论
CommunityComment.belongsTo(CommunityComment, {
    foreignKey: 'parent_id',
    targetKey: 'id',
    as: 'ParentComment'
});

CommunityComment.hasMany(CommunityComment, {
    foreignKey: 'parent_id',
    as: 'Replies'
});

User.hasMany(CommunityComment, {
    foreignKey: 'user_id',
    as: 'Comments'
});

CommunityPost.hasMany(CommunityComment, {
    foreignKey: 'post_id',
    as: 'Comments'
});

module.exports = CommunityComment;