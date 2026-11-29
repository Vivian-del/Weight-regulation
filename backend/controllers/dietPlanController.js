// 膳食计划控制器，实现膳食计划的增删改查功能
const { DietPlan } = require('../models');
const { Op } = require('sequelize');

// 创建膳食计划
const createDietPlan = async (req, res) => {
    try {
        const {
            plan_name,
            daily_calories,
            protein_grams,
            carb_grams,
            fat_grams,
            fiber_grams,
            meals_per_day,
            meal_schedule,
            recommended_foods,
            restricted_foods,
            water_target_ml,
            dietary_preferences,
            allergies,
            description
        } = req.body;

        // 计算营养比例
        const protein_ratio = daily_calories > 0 ? (protein_grams * 4 / daily_calories * 100) : 0;
        const carb_ratio = daily_calories > 0 ? (carb_grams * 4 / daily_calories * 100) : 0;
        const fat_ratio = daily_calories > 0 ? (fat_grams * 9 / daily_calories * 100) : 0;

        // 先将用户现有的所有活跃计划设置为非活跃状态
        await DietPlan.update(
            { is_active: false },
            { where: { user_id: req.user.id, is_active: true } }
        );

        // 创建膳食计划
        const dietPlan = await DietPlan.create({
            user_id: req.user.id,
            plan_name,
            daily_calories,
            protein_grams,
            carb_grams,
            fat_grams,
            fiber_grams,
            protein_ratio,
            carb_ratio,
            fat_ratio,
            meals_per_day,
            meal_schedule,
            recommended_foods,
            restricted_foods,
            water_target_ml,
            dietary_preferences,
            allergies,
            description,
            is_active: true,
            start_date: new Date().toISOString().split('T')[0]
        });

        res.status(201).json({
            success: true,
            message: '膳食计划创建成功',
            dietPlan
        });
    } catch (error) {
        console.error('Error creating diet plan:', error);
        res.status(500).json({
            success: false,
            message: '创建膳食计划失败',
            error: error.message
        });
    }
};

// 获取当前用户的膳食计划
const getDietPlans = async (req, res) => {
    try {
        const dietPlans = await DietPlan.findAll({
            where: {
                user_id: req.user.id
            },
            order: [['created_at', 'DESC']]
        });

        res.status(200).json({
            success: true,
            dietPlans
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取膳食计划失败',
            error: error.message
        });
    }
};

// 获取当前活跃的膳食计划
const getActiveDietPlan = async (req, res) => {
    try {
        const activePlan = await DietPlan.findOne({
            where: {
                user_id: req.user.id,
                is_active: true
            }
        });

        res.status(200).json({
            success: true,
            activePlan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取活跃膳食计划失败',
            error: error.message
        });
    }
};

// 删除膳食计划
const deleteDietPlan = async (req, res) => {
    try {
        const { id } = req.params;

        const dietPlan = await DietPlan.findOne({
            where: {
                id: id,
                user_id: req.user.id
            }
        });

        if (!dietPlan) {
            return res.status(404).json({
                success: false,
                message: '膳食计划不存在'
            });
        }

        await dietPlan.destroy();

        res.status(200).json({
            success: true,
            message: '膳食计划删除成功'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '删除膳食计划失败',
            error: error.message
        });
    }
};

module.exports = {
    createDietPlan,
    getDietPlans,
    getActiveDietPlan,
    deleteDietPlan
};