// 运动计划控制器，实现运动计划的增删改查功能
const { ExercisePlan } = require('../models');
const { Op } = require('sequelize');

// 创建运动计划
const createExercisePlan = async (req, res) => {
    try {
        console.log('Received create exercise plan request:', req.body);
        const {
            planName,
            goalType,
            workoutFrequency,
            preferredWorkout,
            workoutDuration,
            experienceLevel,
            healthNotes,
            plan
        } = req.body;

        // 将前端目标类型转换为数据库枚举值
        const goalTypeMap = {
            'weightLoss': 'weight_loss',
            'muscleGain': 'muscle_gain',
            'endurance': 'endurance',
            'flexibility': 'flexibility',
            'generalHealth': 'general_health'
        };

        console.log('Converting goalType:', goalType, 'to:', goalTypeMap[goalType]);
        console.log('User ID:', req.user.id);

        // 将前端经验级别转换为数据库强度级别
        const intensityMap = {
            'beginner': 'light',
            'intermediate': 'moderate',
            'advanced': 'vigorous'
        };

        console.log('Converting experienceLevel:', experienceLevel, 'to:', intensityMap[experienceLevel]);
        console.log('Plan days:', JSON.stringify(plan.days));

        // 先将用户现有的所有活跃计划设置为非活跃状态
        const [updatedRows] = await ExercisePlan.update(
            { is_active: false },
            { where: { user_id: req.user.id, is_active: true } }
        );
        console.log('Updated', updatedRows, 'existing plans to inactive');

        // 创建运动计划
        const exercisePlan = await ExercisePlan.create({
            user_id: req.user.id,
            plan_name: planName,
            goal_type: goalTypeMap[goalType] || 'general_health',
            weekly_frequency: parseInt(workoutFrequency),
            session_duration: parseInt(workoutDuration),
            exercise_types: plan.days || [],
            intensity_level: intensityMap[experienceLevel] || 'moderate',
            notes: healthNotes,
            is_active: true,
            start_date: new Date().toISOString().split('T')[0] // 添加必填的开始日期，格式化为DATEONLY
        });

        console.log('Exercise plan created successfully:', JSON.stringify(exercisePlan));

        res.status(201).json({
            success: true,
            message: '运动计划创建成功',
            exercisePlan
        });
    } catch (error) {
        console.error('Error creating exercise plan:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: '创建运动计划失败',
            error: error.message
        });
    }
};

// 获取当前用户的运动计划
const getExercisePlans = async (req, res) => {
    try {
        const exercisePlans = await ExercisePlan.findAll({
            where: {
                user_id: req.user.id
            },
            order: [['created_at', 'DESC']]
        });

        res.status(200).json({
            success: true,
            exercisePlans
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取运动计划失败',
            error: error.message
        });
    }
};

// 获取当前活跃的运动计划
const getActiveExercisePlan = async (req, res) => {
    try {
        const activePlan = await ExercisePlan.findOne({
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
            message: '获取活跃运动计划失败',
            error: error.message
        });
    }
};

// 删除运动计划
const deleteExercisePlan = async (req, res) => {
    try {
        const { id } = req.params;

        const exercisePlan = await ExercisePlan.findOne({
            where: {
                id: id,
                user_id: req.user.id
            }
        });

        if (!exercisePlan) {
            return res.status(404).json({
                success: false,
                message: '运动计划不存在'
            });
        }

        await exercisePlan.destroy();

        res.status(200).json({
            success: true,
            message: '运动计划删除成功'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '删除运动计划失败',
            error: error.message
        });
    }
};

module.exports = {
    createExercisePlan,
    getExercisePlans,
    getActiveExercisePlan,
    deleteExercisePlan
};