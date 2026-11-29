// 模型索引文件，方便导出所有模型。
const User = require('./User');
const WeightRecord = require('./WeightRecord');
const Goal = require('./Goal');
const ExercisePlan = require('./ExercisePlan');
const ExerciseRecord = require('./ExerciseRecord');
const DietPlan = require('./DietPlan');
const FoodRecord = require('./FoodRecord');
const Expert = require('./Expert');
const ExpertConsultation = require('./ExpertConsultation');
const CommunityCategory = require('./CommunityCategory');
const CommunityPost = require('./CommunityPost');
const CommunityComment = require('./CommunityComment');
const CommunityMember = require('./CommunityMember');

// 导出所有模型
module.exports = {
    User,
    WeightRecord,
    Goal,
    ExercisePlan,
    ExerciseRecord,
    DietPlan,
    FoodRecord,
    Expert,
    ExpertConsultation,
    CommunityCategory,
    CommunityPost,
    CommunityComment,
    CommunityMember
};