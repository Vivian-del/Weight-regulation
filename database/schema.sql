-- ============================================
-- 健康体重管理平台 - 完整数据库结构
-- 版本: 1.0
-- 创建日期: 2024年
-- ============================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS weight_regulation CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE weight_regulation;

-- ============================================
-- 核心表：用户信息表
-- ============================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT '邮箱',
    password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希',
    phone VARCHAR(20) COMMENT '手机号',

-- 健康基本信息
height DECIMAL(5, 2) COMMENT '身高(cm)',
gender ENUM('male', 'female', 'other') COMMENT '性别',
birth_date DATE COMMENT '出生日期',
activity_level ENUM(
    'sedentary',
    'light',
    'moderate',
    'active',
    'very_active'
) COMMENT '活动水平',

-- 体重目标
current_weight DECIMAL(5, 2) COMMENT '当前体重(kg)',
target_weight DECIMAL(5, 2) COMMENT '目标体重(kg)',
goal_type ENUM(
    'lose_weight',
    'gain_weight',
    'maintain',
    'muscle_gain'
) COMMENT '目标类型',
weekly_goal DECIMAL(4, 2) COMMENT '每周目标(kg)',
deadline DATE COMMENT '目标截止日期',

-- 系统字段
avatar_url VARCHAR(500) COMMENT '头像URL',
theme_preference ENUM('light', 'dark', 'auto') DEFAULT 'auto' COMMENT '主题偏好',
notification_enabled BOOLEAN DEFAULT true COMMENT '通知开关',
is_active BOOLEAN DEFAULT true COMMENT '账号状态',
last_login_at TIMESTAMP NULL DEFAULT NULL COMMENT '最后登录时间',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 索引
INDEX idx_email (email),
    INDEX idx_username (username),
    INDEX idx_status (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表';

-- ============================================
-- 表1：体重记录表 (对应"体重记录历史")
-- ============================================
CREATE TABLE weight_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',
    weight DECIMAL(5,2) NOT NULL COMMENT '体重(kg)',
    record_date DATE NOT NULL COMMENT '记录日期',
    record_time TIME COMMENT '记录时间',
    body_fat_percentage DECIMAL(4,2) COMMENT '体脂率(%)',
    muscle_mass DECIMAL(5,2) COMMENT '肌肉量(kg)',
    bmi DECIMAL(4,2) COMMENT '身体质量指数',
    notes TEXT COMMENT '备注',
    mood ENUM('excellent', 'good', 'normal', 'bad', 'terrible') COMMENT '记录时心情',
    photo_url VARCHAR(500) COMMENT '记录照片',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_date (user_id, record_date DESC),
    INDEX idx_date (record_date),
    UNIQUE KEY uk_user_record_date (user_id, record_date) COMMENT '同一用户同一天只能记录一次'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='体重记录表';

-- ============================================
-- 表2：运动计划表 (对应"制定运动计划")
-- ============================================
CREATE TABLE exercise_plans (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',
    plan_name VARCHAR(100) NOT NULL COMMENT '计划名称',

-- 目标设置
goal_type ENUM(
    'weight_loss',
    'muscle_gain',
    'endurance',
    'flexibility',
    'general_health'
) NOT NULL COMMENT '运动目标',
target_calories INT COMMENT '目标消耗卡路里',

-- 计划详情
weekly_frequency INT NOT NULL DEFAULT 3 COMMENT '每周运动次数',
session_duration INT NOT NULL DEFAULT 30 COMMENT '每次时长(分钟)',
exercise_types JSON NOT NULL COMMENT '运动类型数组',
intensity_level ENUM(
    'light',
    'moderate',
    'vigorous'
) DEFAULT 'moderate' COMMENT '强度级别',

-- 计划安排
preferred_days JSON COMMENT '偏好运动日',
preferred_time ENUM(
    'morning',
    'afternoon',
    'evening',
    'anytime'
) DEFAULT 'anytime' COMMENT '偏好时间',
start_date DATE NOT NULL COMMENT '开始日期',
end_date DATE COMMENT '结束日期',

-- 状态
is_active BOOLEAN DEFAULT true COMMENT '是否激活',
progress_status ENUM(
    'not_started',
    'in_progress',
    'completed',
    'paused'
) DEFAULT 'not_started' COMMENT '进度状态',
completion_percentage INT DEFAULT 0 COMMENT '完成百分比',

-- 描述
description TEXT COMMENT '计划描述', notes TEXT COMMENT '备注',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_active (user_id, is_active),
    INDEX idx_start_date (start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='运动计划表';

-- ============================================
-- 表3：运动记录表
-- ============================================
CREATE TABLE exercise_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',
    plan_id INT COMMENT '所属计划ID',
    exercise_date DATE NOT NULL COMMENT '运动日期',
    exercise_type VARCHAR(50) NOT NULL COMMENT '运动类型',

-- 运动详情
duration_minutes INT NOT NULL COMMENT '持续时间(分钟)',
calories_burned INT COMMENT '消耗卡路里',
distance_km DECIMAL(6, 2) COMMENT '距离(公里)',
avg_heart_rate INT COMMENT '平均心率',
max_heart_rate INT COMMENT '最大心率',

-- 感受
perceived_exertion ENUM(
    'very_light',
    'light',
    'moderate',
    'hard',
    'very_hard',
    'maximum'
) COMMENT '自觉费力程度',
mood_before ENUM(
    'excellent',
    'good',
    'normal',
    'bad',
    'terrible'
) COMMENT '运动前心情',
mood_after ENUM(
    'excellent',
    'good',
    'normal',
    'bad',
    'terrible'
) COMMENT '运动后心情',

-- 详细记录
notes TEXT COMMENT '备注',
equipment_used JSON COMMENT '使用器械',
location VARCHAR(200) COMMENT '运动地点',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES exercise_plans(id) ON DELETE SET NULL,
    INDEX idx_user_date (user_id, exercise_date DESC),
    INDEX idx_plan_date (plan_id, exercise_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='运动记录表';

-- ============================================
-- 表4：营养饮食计划表 (对应"营养饮食建议")
-- ============================================
CREATE TABLE diet_plans (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',
    plan_name VARCHAR(100) NOT NULL COMMENT '计划名称',

-- 营养目标
daily_calories INT NOT NULL COMMENT '每日卡路里',
protein_grams INT COMMENT '蛋白质(克)',
carb_grams INT COMMENT '碳水化合物(克)',
fat_grams INT COMMENT '脂肪(克)',
fiber_grams INT COMMENT '膳食纤维(克)',

-- 比例分配
protein_ratio DECIMAL(4, 2) COMMENT '蛋白质比例(%)',
carb_ratio DECIMAL(4, 2) COMMENT '碳水比例(%)',
fat_ratio DECIMAL(4, 2) COMMENT '脂肪比例(%)',

-- 餐食安排
meals_per_day INT DEFAULT 3 COMMENT '每日餐数',
meal_schedule JSON COMMENT '用餐时间安排',
recommended_foods JSON COMMENT '推荐食物',
restricted_foods JSON COMMENT '限制食物',

-- 饮水
water_target_ml INT DEFAULT 2000 COMMENT '每日饮水目标(ml)',

-- 计划周期
start_date DATE NOT NULL COMMENT '开始日期',
end_date DATE COMMENT '结束日期',
is_active BOOLEAN DEFAULT true COMMENT '是否激活',

-- 详细信息
dietary_preferences JSON COMMENT '饮食偏好',
allergies JSON COMMENT '过敏食物',
description TEXT COMMENT '计划描述',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_active (user_id, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='营养饮食计划表';

-- ============================================
-- 表5：食物记录表
-- ============================================
CREATE TABLE food_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',
    diet_plan_id INT COMMENT '饮食计划ID',
    record_date DATE NOT NULL COMMENT '记录日期',
    meal_type ENUM('breakfast', 'lunch', 'dinner', 'snack', 'other') NOT NULL COMMENT '餐次类型',
    meal_time TIME COMMENT '用餐时间',

-- 食物信息
food_name VARCHAR(200) NOT NULL COMMENT '食物名称',
quantity DECIMAL(6, 2) NOT NULL COMMENT '数量',
unit VARCHAR(20) NOT NULL COMMENT '单位',

-- 营养成分
calories INT NOT NULL COMMENT '卡路里',
protein DECIMAL(6, 2) COMMENT '蛋白质(g)',
carbs DECIMAL(6, 2) COMMENT '碳水化合物(g)',
fat DECIMAL(6, 2) COMMENT '脂肪(g)',
fiber DECIMAL(6, 2) COMMENT '膳食纤维(g)',

-- 额外信息
photo_url VARCHAR(500) COMMENT '食物照片',
notes TEXT COMMENT '备注',
location VARCHAR(200) COMMENT '用餐地点',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (diet_plan_id) REFERENCES diet_plans(id) ON DELETE SET NULL,
    INDEX idx_user_date (user_id, record_date DESC),
    INDEX idx_meal_date (record_date, meal_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='食物记录表';

-- ============================================
-- 表6：专家信息表 (对应"咨询健康专家")
-- ============================================
CREATE TABLE experts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    expert_code VARCHAR(20) NOT NULL UNIQUE COMMENT '专家编号',
    name VARCHAR(100) NOT NULL COMMENT '姓名',
    title VARCHAR(100) NOT NULL COMMENT '职称/头衔',
    expert_type ENUM('nutritionist', 'trainer', 'doctor', 'psychologist') NOT NULL COMMENT '专家类型',

-- 专业背景
education_background TEXT NOT NULL COMMENT '教育背景',
specialization TEXT NOT NULL COMMENT '专长领域',
years_experience INT NOT NULL COMMENT '从业年限',
certifications JSON COMMENT '资格证书',

-- 服务信息
consultation_methods JSON NOT NULL COMMENT '咨询方式',
available_times JSON COMMENT '可预约时间',
consultation_fee DECIMAL(8, 2) COMMENT '咨询费用',
rating DECIMAL(3, 2) DEFAULT 0.00 COMMENT '评分',
review_count INT DEFAULT 0 COMMENT '评价数量',

-- 联系信息
avatar_url VARCHAR(500) COMMENT '头像URL',
introduction_video_url VARCHAR(500) COMMENT '介绍视频URL',
description TEXT COMMENT '详细描述',
contact_info JSON COMMENT '联系信息',

-- 状态
is_available BOOLEAN DEFAULT true COMMENT '是否可咨询',
is_featured BOOLEAN DEFAULT false COMMENT '是否推荐',
max_clients INT DEFAULT 50 COMMENT '最大客户数',
current_clients INT DEFAULT 0 COMMENT '当前客户数',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 索引
INDEX idx_type_status (expert_type, is_available),
    INDEX idx_rating (rating DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='专家信息表';

-- ============================================
-- 表7：专家咨询表
-- ============================================
CREATE TABLE expert_consultations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',
    expert_id INT NOT NULL COMMENT '专家ID',
    consultation_code VARCHAR(50) NOT NULL UNIQUE COMMENT '咨询编号',

-- 咨询信息
consultation_type ENUM(
    'online_chat',
    'text',
    'phone',
    'video_call'
) NOT NULL COMMENT '咨询方式',
scheduled_time DATETIME NOT NULL COMMENT '预约时间',
actual_start_time DATETIME COMMENT '实际开始时间',
actual_end_time DATETIME COMMENT '实际结束时间',
duration_minutes INT COMMENT '实际时长(分钟)',

-- 咨询内容
topic VARCHAR(200) NOT NULL COMMENT '咨询主题',
health_concerns TEXT COMMENT '健康问题',
goals TEXT COMMENT '咨询目标',
expert_advice TEXT COMMENT '专家建议',
action_plan TEXT COMMENT '行动计划',
notes TEXT COMMENT '备注',

-- 状态
status ENUM(
    'pending',
    'confirmed',
    'in_progress',
    'completed',
    'cancelled',
    'no_show'
) DEFAULT 'pending' COMMENT '咨询状态',
payment_status ENUM(
    'pending',
    'paid',
    'refunded',
    'cancelled'
) DEFAULT 'pending' COMMENT '支付状态',

-- 评价
user_rating INT CHECK (
    user_rating >= 1
    AND user_rating <= 5
) COMMENT '用户评分',
user_review TEXT COMMENT '用户评价',
expert_feedback TEXT COMMENT '专家反馈',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (expert_id) REFERENCES experts(id) ON DELETE CASCADE,
    INDEX idx_user_consultations (user_id, scheduled_time DESC),
    INDEX idx_expert_schedule (expert_id, scheduled_time),
    INDEX idx_status (status),
    INDEX idx_consultation_code (consultation_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='专家咨询表';

-- ============================================
-- 表8：社区分类表 (对应"讨论社群")
-- ============================================
CREATE TABLE community_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_code VARCHAR(50) NOT NULL UNIQUE COMMENT '分类代码',
    name VARCHAR(100) NOT NULL COMMENT '分类名称',
    description TEXT COMMENT '分类描述',
    icon_url VARCHAR(500) COMMENT '图标URL',
    color_code VARCHAR(20) COMMENT '颜色代码',

-- 统计信息
post_count INT DEFAULT 0 COMMENT '帖子数量',
member_count INT DEFAULT 0 COMMENT '成员数量',
last_activity_at TIMESTAMP NULL DEFAULT NULL COMMENT '最后活动时间',

-- 设置
is_featured BOOLEAN DEFAULT false COMMENT '是否推荐',
is_public BOOLEAN DEFAULT true COMMENT '是否公开',
join_method ENUM('open', 'approval', 'invite') DEFAULT 'open' COMMENT '加入方式',
rules TEXT COMMENT '社群规则',

-- 系统字段
display_order INT DEFAULT 0 COMMENT '显示顺序',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 索引
INDEX idx_display_order (display_order),
    INDEX idx_is_featured (is_featured)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区分类表';

-- ============================================
-- 表9：社区帖子表
-- ============================================
CREATE TABLE community_posts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',
    category_id INT NOT NULL COMMENT '分类ID',

-- 帖子内容
title VARCHAR(200) NOT NULL COMMENT '标题',
content TEXT NOT NULL COMMENT '内容',
post_type ENUM(
    'discussion',
    'question',
    'experience',
    'achievement',
    'recipe',
    'support'
) DEFAULT 'discussion' COMMENT '帖子类型',

-- 标签
tags JSON COMMENT '标签数组',

-- 媒体
image_urls JSON COMMENT '图片URL数组',
video_url VARCHAR(500) COMMENT '视频URL',

-- 统计
view_count INT DEFAULT 0 COMMENT '浏览数',
like_count INT DEFAULT 0 COMMENT '点赞数',
comment_count INT DEFAULT 0 COMMENT '评论数',
share_count INT DEFAULT 0 COMMENT '分享数',

-- 状态
is_pinned BOOLEAN DEFAULT false COMMENT '是否置顶',
is_featured BOOLEAN DEFAULT false COMMENT '是否推荐',
is_closed BOOLEAN DEFAULT false COMMENT '是否关闭',
visibility ENUM(
    'public',
    'members',
    'private'
) DEFAULT 'public' COMMENT '可见性',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
last_replied_at TIMESTAMP NULL DEFAULT NULL COMMENT '最后回复时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES community_categories(id) ON DELETE CASCADE,
    INDEX idx_category_date (category_id, created_at DESC),
    INDEX idx_user_posts (user_id, created_at DESC),
    INDEX idx_is_featured (is_featured),
    FULLTEXT INDEX idx_search (title, content)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区帖子表';

-- ============================================
-- 表10：社区评论表
-- ============================================
CREATE TABLE community_comments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    post_id INT NOT NULL COMMENT '帖子ID',
    user_id INT NOT NULL COMMENT '用户ID',
    parent_id INT DEFAULT NULL COMMENT '父评论ID',

-- 评论内容
content TEXT NOT NULL COMMENT '评论内容',
image_url VARCHAR(500) COMMENT '图片URL',

-- 状态
is_edited BOOLEAN DEFAULT false COMMENT '是否编辑过',
is_hidden BOOLEAN DEFAULT false COMMENT '是否隐藏',

-- 统计
like_count INT DEFAULT 0 COMMENT '点赞数',
reply_count INT DEFAULT 0 COMMENT '回复数',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES community_comments(id) ON DELETE CASCADE,
    INDEX idx_post_comments (post_id, created_at),
    INDEX idx_user_comments (user_id, created_at DESC),
    INDEX idx_parent_comments (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区评论表';

-- ============================================
-- 表11：社区成员表
-- ============================================
CREATE TABLE community_members (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',
    category_id INT NOT NULL COMMENT '社群ID',

-- 成员信息
member_role ENUM(
    'owner',
    'admin',
    'moderator',
    'member'
) DEFAULT 'member' COMMENT '成员角色',
join_date DATE NOT NULL COMMENT '加入日期',
join_reason TEXT COMMENT '加入原因',

-- 活动统计
post_count INT DEFAULT 0 COMMENT '发帖数',
comment_count INT DEFAULT 0 COMMENT '评论数',
last_active_at TIMESTAMP NULL DEFAULT NULL COMMENT '最后活动时间',

-- 状态
is_muted BOOLEAN DEFAULT false COMMENT '是否禁言',
is_banned BOOLEAN DEFAULT false COMMENT '是否封禁',
notifications_enabled BOOLEAN DEFAULT true COMMENT '通知开关',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES community_categories(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_category (user_id, category_id),
    INDEX idx_category_members (category_id, member_role),
    INDEX idx_user_communities (user_id, join_date DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区成员表';

-- ============================================
-- 表12：用户设置表 (对应"个人设置")
-- ============================================
CREATE TABLE user_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE COMMENT '用户ID',

-- 显示设置
theme ENUM('light', 'dark', 'auto') DEFAULT 'auto' COMMENT '主题',
language VARCHAR(10) DEFAULT 'zh-CN' COMMENT '语言',
measurement_system ENUM('metric', 'imperial') DEFAULT 'metric' COMMENT '计量系统',
date_format VARCHAR(20) DEFAULT 'YYYY-MM-DD' COMMENT '日期格式',
time_format ENUM('12h', '24h') DEFAULT '24h' COMMENT '时间格式',

-- 通知设置
email_notifications JSON COMMENT '邮件通知设置',
push_notifications JSON COMMENT '推送通知设置',
notification_frequency ENUM(
    'immediate',
    'daily',
    'weekly',
    'none'
) DEFAULT 'immediate' COMMENT '通知频率',

-- 隐私设置
profile_visibility ENUM(
    'public',
    'friends',
    'private'
) DEFAULT 'public' COMMENT '资料可见性',
activity_visibility ENUM(
    'public',
    'friends',
    'private'
) DEFAULT 'public' COMMENT '活动可见性',
weight_history_visibility ENUM(
    'public',
    'friends',
    'private'
) DEFAULT 'private' COMMENT '体重历史可见性',

-- 健康设置
reminder_settings JSON COMMENT '提醒设置',
weekly_report_enabled BOOLEAN DEFAULT true COMMENT '周报开关',
goal_reminders_enabled BOOLEAN DEFAULT true COMMENT '目标提醒开关',

-- 数据设置
data_sharing_enabled BOOLEAN DEFAULT false COMMENT '数据分享开关',
data_retention_period INT DEFAULT 365 COMMENT '数据保留期限(天)',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户设置表';

-- ============================================
-- 表13：快速操作记录表 (对应"快速操作")
-- ============================================
CREATE TABLE quick_actions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',

-- 操作信息
action_type ENUM(
    'create_exercise_plan',
    'view_diet_advice',
    'view_weight_history',
    'consult_expert',
    'join_community',
    'update_settings'
) NOT NULL COMMENT '操作类型',
action_name VARCHAR(100) NOT NULL COMMENT '操作名称',
icon_name VARCHAR(50) COMMENT '图标名称',
destination_url VARCHAR(500) COMMENT '目标URL',

-- 状态
is_enabled BOOLEAN DEFAULT true COMMENT '是否启用',
is_pinned BOOLEAN DEFAULT false COMMENT '是否固定',

-- 统计
click_count INT DEFAULT 0 COMMENT '点击次数',
last_clicked_at TIMESTAMP NULL DEFAULT NULL COMMENT '最后点击时间',

-- 排序
display_order INT DEFAULT 0 COMMENT '显示顺序',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_actions (user_id, is_enabled, display_order),
    UNIQUE KEY uk_user_action (user_id, action_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='快速操作表';

-- ============================================
-- 表14：用户目标表
-- ============================================
CREATE TABLE user_goals (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',

-- 目标信息
goal_type ENUM(
    'weight',
    'exercise',
    'diet',
    'measurement',
    'habit'
) NOT NULL COMMENT '目标类型',
goal_name VARCHAR(200) NOT NULL COMMENT '目标名称',
target_value DECIMAL(10, 2) NOT NULL COMMENT '目标值',
current_value DECIMAL(10, 2) DEFAULT 0 COMMENT '当前值',
unit VARCHAR(20) NOT NULL COMMENT '单位',

-- 时间
start_date DATE NOT NULL COMMENT '开始日期',
end_date DATE COMMENT '结束日期',

-- 进度
progress_percentage DECIMAL(5, 2) DEFAULT 0 COMMENT '进度百分比',
status ENUM(
    'active',
    'completed',
    'failed',
    'paused'
) DEFAULT 'active' COMMENT '状态',

-- 详细信息
description TEXT COMMENT '目标描述',
motivation TEXT COMMENT '动力来源',
milestones JSON COMMENT '里程碑',

-- 提醒
reminder_enabled BOOLEAN DEFAULT false COMMENT '提醒开关',
reminder_frequency ENUM('daily', 'weekly', 'monthly') COMMENT '提醒频率',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_goals (user_id, status, end_date),
    INDEX idx_goal_type (goal_type, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户目标表';

-- ============================================
-- 表15：通知表
-- ============================================
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL COMMENT '用户ID',

-- 通知内容
notification_type ENUM(
    'weight_reminder',
    'exercise_reminder',
    'goal_progress',
    'goal_achieved',
    'community_interaction',
    'expert_consultation',
    'system_announcement'
) NOT NULL COMMENT '通知类型',
title VARCHAR(200) NOT NULL COMMENT '通知标题',
message TEXT NOT NULL COMMENT '通知内容',
action_url VARCHAR(500) COMMENT '操作URL',
icon VARCHAR(50) COMMENT '图标',

-- 状态
is_read BOOLEAN DEFAULT false COMMENT '是否已读',
is_important BOOLEAN DEFAULT false COMMENT '是否重要',

-- 系统字段
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
read_at TIMESTAMP NULL DEFAULT NULL COMMENT '阅读时间',

-- 外键和索引
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_notifications (user_id, is_read, created_at DESC),
    INDEX idx_unread_count (user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知表';

-- ============================================
-- 视图1：用户体重统计视图
-- ============================================
CREATE OR REPLACE VIEW user_weight_stats AS
SELECT wr.user_id, u.username, u.current_weight, u.target_weight,

-- 统计信息
COUNT(*) as total_records,
MAX(wr.record_date) as last_record_date,
MIN(wr.record_date) as first_record_date,

-- 体重分析
AVG(wr.weight) as avg_weight,
MIN(wr.weight) as min_weight,
MAX(wr.weight) as max_weight,
MAX(wr.weight) - MIN(wr.weight) as total_change,

-- 最新记录
(
    SELECT weight
    FROM weight_records
    WHERE
        user_id = wr.user_id
    ORDER BY record_date DESC
    LIMIT 1
) as latest_weight,
(
    SELECT record_date
    FROM weight_records
    WHERE
        user_id = wr.user_id
    ORDER BY record_date DESC
    LIMIT 1
) as latest_record_date,

-- 趋势分析
(
    SELECT weight
    FROM weight_records
    WHERE
        user_id = wr.user_id
    ORDER BY record_date DESC
    LIMIT 1, 1
) as previous_weight,
CASE
    WHEN COUNT(*) >= 2 THEN (
        (
            SELECT weight
            FROM weight_records
            WHERE
                user_id = wr.user_id
            ORDER BY record_date DESC
            LIMIT 1
        ) - (
            SELECT weight
            FROM weight_records
            WHERE
                user_id = wr.user_id
            ORDER BY record_date DESC
            LIMIT 1, 1
        )
    )
    ELSE 0
END as recent_change
FROM weight_records wr
    JOIN users u ON wr.user_id = u.id
GROUP BY
    wr.user_id,
    u.username,
    u.current_weight,
    u.target_weight;

-- ============================================
-- 视图2：用户活跃度视图
-- ============================================
CREATE OR REPLACE VIEW user_activity_summary AS
SELECT u.id as user_id, u.username,

-- 体重记录统计
(
    SELECT COUNT(*)
    FROM weight_records wr
    WHERE
        wr.user_id = u.id
) as weight_record_count,

-- 运动统计
(
    SELECT COUNT(*)
    FROM exercise_records er
    WHERE
        er.user_id = u.id
) as exercise_record_count,
(
    SELECT COUNT(*)
    FROM exercise_plans ep
    WHERE
        ep.user_id = u.id
        AND ep.is_active = true
) as active_exercise_plans,

-- 饮食统计
(
    SELECT COUNT(*)
    FROM food_records fr
    WHERE
        fr.user_id = u.id
) as food_record_count,
(
    SELECT COUNT(*)
    FROM diet_plans dp
    WHERE
        dp.user_id = u.id
        AND dp.is_active = true
) as active_diet_plans,

-- 社区统计
(
    SELECT COUNT(*)
    FROM community_posts cp
    WHERE
        cp.user_id = u.id
) as community_post_count,
(
    SELECT COUNT(*)
    FROM community_comments cc
    WHERE
        cc.user_id = u.id
) as community_comment_count,
(
    SELECT COUNT(*)
    FROM community_members cm
    WHERE
        cm.user_id = u.id
) as community_membership_count,

-- 咨询统计
(
    SELECT COUNT(*)
    FROM expert_consultations ec
    WHERE
        ec.user_id = u.id
        AND ec.status = 'completed'
) as completed_consultations,

-- 最后活动时间
GREATEST(
    u.last_login_at,
    (
        SELECT MAX(created_at)
        FROM weight_records
        WHERE
            user_id = u.id
    ),
    (
        SELECT MAX(created_at)
        FROM exercise_records
        WHERE
            user_id = u.id
    ),
    (
        SELECT MAX(created_at)
        FROM community_posts
        WHERE
            user_id = u.id
    )
) as last_activity_at
FROM users u;

-- ============================================
-- 插入预设的快速操作
-- ============================================
INSERT INTO
    quick_actions (
        user_id,
        action_type,
        action_name,
        icon_name,
        destination_url,
        is_enabled,
        is_pinned,
        display_order
    )
VALUES (
        0,
        'create_exercise_plan',
        '制定运动计划',
        'exercise',
        '/exercise/plan',
        true,
        false,
        1
    ),
    (
        0,
        'view_diet_advice',
        '营养饮食建议',
        'nutrition',
        '/diet/advice',
        true,
        true,
        2
    ),
    (
        0,
        'view_weight_history',
        '体重记录历史',
        'history',
        '/weight/history',
        true,
        false,
        3
    ),
    (
        0,
        'consult_expert',
        '咨询健康专家',
        'expert',
        '/experts/consult',
        true,
        false,
        4
    ),
    (
        0,
        'join_community',
        '加入讨论社群',
        'community',
        '/community/join',
        true,
        true,
        5
    ),
    (
        0,
        'update_settings',
        '个人设置',
        'settings',
        '/settings',
        true,
        false,
        6
    );

-- ============================================
-- 插入预设的社区分类
-- ============================================
INSERT INTO
    community_categories (
        category_code,
        name,
        description,
        icon_url,
        color_code,
        is_featured,
        join_method,
        rules
    )
VALUES (
        'weight_loss_experience',
        '减重经验分享',
        '分享您的减重历程、成功经验和遇到的挑战，帮助他人少走弯路。',
        '/icons/experience.svg',
        '#4CAF50',
        true,
        'open',
        '1. 尊重他人\n2. 禁止广告\n3. 分享真实经历'
    ),
    (
        'healthy_recipes',
        '健康食谱交流',
        '分享低卡美味的健康食谱，讨论营养搭配，让健康饮食变得简单有趣。',
        '/icons/recipe.svg',
        '#FF9800',
        true,
        'open',
        '1. 注明食材和做法\n2. 提供营养成分\n3. 原创或注明出处'
    ),
    (
        'fitness_discussion',
        '运动健身讨论',
        '交流各种运动方式、健身计划，找到最适合您的运动方案。',
        '/icons/fitness.svg',
        '#2196F3',
        true,
        'open',
        '1. 科学讨论\n2. 安全第一\n3. 互相鼓励'
    ),
    (
        'mental_support',
        '心理支持小组',
        '在减重路上互相鼓励，分享心理调适经验，保持积极心态。',
        '/icons/support.svg',
        '#9C27B0',
        true,
        'open',
        '1. 尊重隐私\n2. 积极鼓励\n3. 专业建议'
    );

-- ============================================
-- 插入预设的专家数据
-- ============================================

INSERT INTO
    experts (
        expert_code,
        name,
        title,
        expert_type,
        education_background,
        specialization,
        years_experience,
        certifications,
        consultation_methods,
        available_times,
        consultation_fee,
        rating,
        review_count,
        description,
        contact_info,
        is_available,
        is_featured
    )
VALUES (
        'EXP-NUT-001',
        '李医生',
        '营养学专家',
        'nutritionist',
        '北京大学医学部营养学博士，15年临床经验',
        '体重管理、健康饮食规划、营养均衡',
        15,
        '["注册营养师", "临床营养学博士"]',
        '["online_chat", "text", "phone", "video_call"]',
        '{"weekdays": ["09:00-12:00", "14:00-18:00"], "weekends": ["10:00-16:00"]}',
        299.00,
        4.8,
        128,
        '专注于临床营养学，擅长为不同人群制定个性化的饮食方案，特别是在体重管理和代谢性疾病营养干预方面有丰富经验。',
        '{"email": "li.doctor@example.com", "phone": "13800138000"}',
        true,
        true
    ),
    (
        'EXP-FIT-001',
        '王教练',
        '健身教练',
        'trainer',
        '国家一级健身教练，美国体适能协会认证教练，运动科学硕士',
        '减脂训练、力量训练、健身计划制定、运动咨询',
        10,
        '["国家一级健身教练", "美国体适能协会认证教练"]',
        '["online_chat", "text", "phone", "video_call"]',
        '{"weekdays": ["08:00-12:00", "14:00-18:00"], "weekends": ["09:00-17:00"]}',
        249.00,
        4.7,
        85,
        '专业的健身教练，以其专业知识和个性化服务而闻名。擅长为客户制定定制的健身计划，帮助他们实现健康和运动目标。',
        '{"email": "wang.coach@example.com", "phone": "13900139000"}',
        true,
        true
    );

-- ============================================
-- 视图1：用户体重统计视图
-- ============================================
CREATE OR REPLACE VIEW user_weight_stats AS
SELECT
    wr.user_id,
    u.username,
    u.current_weight,
    u.target_weight,
    COUNT(*) as total_records,
    MAX(wr.record_date) as last_record_date,
    MIN(wr.record_date) as first_record_date,
    AVG(wr.weight) as avg_weight,
    MIN(wr.weight) as min_weight,
    MAX(wr.weight) as max_weight,
    MAX(wr.weight) - MIN(wr.weight) as total_change,
    (
        SELECT weight
        FROM weight_records
        WHERE
            user_id = wr.user_id
        ORDER BY record_date DESC
        LIMIT 1
    ) as latest_weight,
    (
        SELECT record_date
        FROM weight_records
        WHERE
            user_id = wr.user_id
        ORDER BY record_date DESC
        LIMIT 1
    ) as latest_record_date,
    (
        SELECT weight
        FROM weight_records
        WHERE
            user_id = wr.user_id
        ORDER BY record_date DESC
        LIMIT 1, 1
    ) as previous_weight,
    CASE
        WHEN COUNT(*) >= 2 THEN (
            (
                SELECT weight
                FROM weight_records
                WHERE
                    user_id = wr.user_id
                ORDER BY record_date DESC
                LIMIT 1
            ) - (
                SELECT weight
                FROM weight_records
                WHERE
                    user_id = wr.user_id
                ORDER BY record_date DESC
                LIMIT 1, 1
            )
        )
        ELSE 0
    END as recent_change
FROM weight_records wr
    JOIN users u ON wr.user_id = u.id
GROUP BY
    wr.user_id,
    u.username,
    u.current_weight,
    u.target_weight;

-- ============================================
-- 视图2：用户活跃度视图
-- ============================================
CREATE OR REPLACE VIEW user_activity_summary AS
SELECT
    u.id as user_id,
    u.username,
    (
        SELECT COUNT(*)
        FROM weight_records wr
        WHERE
            wr.user_id = u.id
    ) as weight_record_count,
    (
        SELECT COUNT(*)
        FROM exercise_records er
        WHERE
            er.user_id = u.id
    ) as exercise_record_count,
    (
        SELECT COUNT(*)
        FROM exercise_plans ep
        WHERE
            ep.user_id = u.id
            AND ep.is_active = true
    ) as active_exercise_plans,
    (
        SELECT COUNT(*)
        FROM food_records fr
        WHERE
            fr.user_id = u.id
    ) as food_record_count,
    (
        SELECT COUNT(*)
        FROM diet_plans dp
        WHERE
            dp.user_id = u.id
            AND dp.is_active = true
    ) as active_diet_plans,
    (
        SELECT COUNT(*)
        FROM community_posts cp
        WHERE
            cp.user_id = u.id
    ) as community_post_count,
    (
        SELECT COUNT(*)
        FROM community_comments cc
        WHERE
            cc.user_id = u.id
    ) as community_comment_count,
    (
        SELECT COUNT(*)
        FROM community_members cm
        WHERE
            cm.user_id = u.id
    ) as community_membership_count,
    (
        SELECT COUNT(*)
        FROM expert_consultations ec
        WHERE
            ec.user_id = u.id
            AND ec.status = 'completed'
    ) as completed_consultations,
    GREATEST(
        u.last_login_at,
        (
            SELECT MAX(created_at)
            FROM weight_records
            WHERE
                user_id = u.id
        ),
        (
            SELECT MAX(created_at)
            FROM exercise_records
            WHERE
                user_id = u.id
        ),
        (
            SELECT MAX(created_at)
            FROM community_posts
            WHERE
                user_id = u.id
        )
    ) as last_activity_at
FROM users u;

-- ============================================
-- 插入预设的快速操作
-- ============================================
-- 注意：这里user_id=0可能需要先创建一个默认用户
-- 可以先执行下面这行创建一个默认管理员用户
INSERT INTO
    users (
        id,
        username,
        email,
        password_hash
    )
VALUES (
        0,
        'system_default',
        'system@example.com',
        'system_default_password'
    )
ON DUPLICATE KEY UPDATE
    id = id;

INSERT INTO
    quick_actions (
        user_id,
        action_type,
        action_name,
        icon_name,
        destination_url,
        is_enabled,
        is_pinned,
        display_order
    )
VALUES (
        0,
        'create_exercise_plan',
        '制定运动计划',
        'exercise',
        '/exercise/plan',
        true,
        false,
        1
    ),
    (
        0,
        'view_diet_advice',
        '营养饮食建议',
        'nutrition',
        '/diet/advice',
        true,
        true,
        2
    ),
    (
        0,
        'view_weight_history',
        '体重记录历史',
        'history',
        '/weight/history',
        true,
        false,
        3
    ),
    (
        0,
        'consult_expert',
        '咨询健康专家',
        'expert',
        '/experts/consult',
        true,
        false,
        4
    ),
    (
        0,
        'join_community',
        '加入讨论社群',
        'community',
        '/community/join',
        true,
        true,
        5
    ),
    (
        0,
        'update_settings',
        '个人设置',
        'settings',
        '/settings',
        true,
        false,
        6
    )
ON DUPLICATE KEY UPDATE
    action_name = VALUES(action_name),
    display_order = VALUES(display_order);

-- ============================================
-- 插入预设的社区分类
-- ============================================
INSERT INTO
    community_categories (
        category_code,
        name,
        description,
        icon_url,
        color_code,
        is_featured,
        join_method,
        rules
    )
VALUES (
        'weight_loss_experience',
        '减重经验分享',
        '分享您的减重历程、成功经验和遇到的挑战，帮助他人少走弯路。',
        '/icons/experience.svg',
        '#4CAF50',
        true,
        'open',
        '1. 尊重他人\n2. 禁止广告\n3. 分享真实经历'
    ),
    (
        'healthy_recipes',
        '健康食谱交流',
        '分享低卡美味的健康食谱，讨论营养搭配，让健康饮食变得简单有趣。',
        '/icons/recipe.svg',
        '#FF9800',
        true,
        'open',
        '1. 注明食材和做法\n2. 提供营养成分\n3. 原创或注明出处'
    ),
    (
        'fitness_discussion',
        '运动健身讨论',
        '交流各种运动方式、健身计划，找到最适合您的运动方案。',
        '/icons/fitness.svg',
        '#2196F3',
        true,
        'open',
        '1. 科学讨论\n2. 安全第一\n3. 互相鼓励'
    ),
    (
        'mental_support',
        '心理支持小组',
        '在减重路上互相鼓励，分享心理调适经验，保持积极心态。',
        '/icons/support.svg',
        '#9C27B0',
        true,
        'open',
        '1. 尊重隐私\n2. 积极鼓励\n3. 专业建议'
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    description = VALUES(description);

-- ============================================
-- 插入预设的专家数据
-- ============================================
INSERT INTO
    experts (
        expert_code,
        name,
        title,
        expert_type,
        education_background,
        specialization,
        years_experience,
        certifications,
        consultation_methods,
        available_times,
        consultation_fee,
        rating,
        review_count,
        description,
        contact_info,
        is_available,
        is_featured
    )
VALUES (
        'EXP-NUT-001',
        '李医生',
        '营养学专家',
        'nutritionist',
        '北京大学医学部营养学博士，15年临床经验',
        '体重管理、健康饮食规划、营养均衡',
        15,
        '["注册营养师", "临床营养学博士"]',
        '["online_chat", "text", "phone", "video_call"]',
        '{"weekdays": ["09:00-12:00", "14:00-18:00"], "weekends": ["10:00-16:00"]}',
        299.00,
        4.8,
        128,
        '专注于临床营养学，擅长为不同人群制定个性化的饮食方案，特别是在体重管理和代谢性疾病营养干预方面有丰富经验。',
        '{"email": "li.doctor@example.com", "phone": "13800138000"}',
        true,
        true
    ),
    (
        'EXP-FIT-001',
        '王教练',
        '健身教练',
        'trainer',
        '国家一级健身教练，美国体适能协会认证教练，运动科学硕士',
        '减脂训练、力量训练、健身计划制定、运动咨询',
        10,
        '["国家一级健身教练", "美国体适能协会认证教练"]',
        '["online_chat", "text", "phone", "video_call"]',
        '{"weekdays": ["08:00-12:00", "14:00-18:00"], "weekends": ["09:00-17:00"]}',
        249.00,
        4.7,
        85,
        '专业的健身教练，以其专业知识和个性化服务而闻名。擅长为客户制定定制的健身计划，帮助他们实现健康和运动目标。',
        '{"email": "wang.coach@example.com", "phone": "13900139000"}',
        true,
        true
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    title = VALUES(title);