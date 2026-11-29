// 社区帖子表模型 - 对应"加入讨论社群"
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const CommunityCategory = require('./CommunityCategory');

const CommunityPost = sequelize.define('CommunityPost', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        comment: '帖子ID'
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '用户ID'
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: '分类ID'
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        comment: '帖子标题'
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: '帖子内容'
    },
    post_type: {
        type: DataTypes.ENUM('discussion', 'question', 'experience', 'achievement', 'recipe', 'support'),
        allowNull: false,
        defaultValue: 'discussion',
        comment: '帖子类型'
    },
    tags: {
        type: DataTypes.JSON,
        comment: '标签数组'
    },
    image_urls: {
        type: DataTypes.JSON,
        comment: '图片URL数组'
    },
    video_url: {
        type: DataTypes.STRING(500),
        comment: '视频URL'
    },
    view_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '浏览数'
    },
    like_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '点赞数'
    },
    comment_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '评论数'
    },
    share_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: '分享数'
    },
    is_pinned: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否置顶'
    },
    is_featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否推荐'
    },
    is_closed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: '是否关闭'
    },
    visibility: {
        type: DataTypes.ENUM('public', 'members', 'private'),
        defaultValue: 'public',
        comment: '可见性'
    },
    last_replied_at: {
        type: DataTypes.DATE,
        comment: '最后回复时间'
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
    tableName: 'community_posts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false,
    indexes: [
        {
            name: 'idx_category_date',
            fields: ['category_id', { attribute: 'created_at', order: 'DESC' }]
        },
        {
            name: 'idx_user_posts',
            fields: ['user_id', { attribute: 'created_at', order: 'DESC' }]
        },
        {
            name: 'idx_is_featured',
            fields: ['is_featured']
        }
    ]
});

// 关联关系
CommunityPost.belongsTo(User, {
    foreignKey: 'user_id',
    targetKey: 'id',
    as: 'User'
});

CommunityPost.belongsTo(CommunityCategory, {
    foreignKey: 'category_id',
    targetKey: 'id',
    as: 'Category'
});

User.hasMany(CommunityPost, {
    foreignKey: 'user_id',
    as: 'Posts'
});

CommunityCategory.hasMany(CommunityPost, {
    foreignKey: 'category_id',
    as: 'Posts'
});

module.exports = CommunityPost;