创建的模型文件：

1. 运动管理模块 ：
   
   - ExercisePlan.js - 运动计划表，支持自定义计划名称、目标类型、运动类型等
   - ExerciseRecord.js - 运动记录表，记录用户每次运动的详细数据
2. 营养饮食模块 ：
   
   - DietPlan.js - 营养饮食计划表，包含每日卡路里目标、营养比例等
   - FoodRecord.js - 食物记录表，记录用户每日饮食摄入情况
3. 专家咨询模块 ：
   
   - Expert.js - 专家信息表，包含专家资质、专长、可预约时间等
   - ExpertConsultation.js - 专家咨询表，记录用户与专家的咨询预约和内容
4. 社区讨论模块 ：
   
   - CommunityCategory.js - 社区分类表，用于组织不同主题的讨论板块
   - CommunityPost.js - 社区帖子表，记录用户发布的讨论内容
   - CommunityComment.js - 社区评论表，支持多级评论和回复
   - CommunityMember.js - 社区成员表，管理用户在各讨论板块的角色和贡献
更新的文件：

- models/index.js - 统一导出所有新创建的模型，便于系统使用