// 目标控制器，实现目标的增删改查功能。
const { Goal } = require('../models');
const { Op } = require('sequelize');

// 设置目标
const setGoal = async (req, res) => {
    try {
        const { target_weight, start_date, target_date } = req.body;

        // 检查是否有未完成的目标
        const activeGoal = await Goal.findOne({
            where: {
                user_id: req.user.id,
                is_completed: false
            }
        });

        if (activeGoal) {
            return res.status(400).json({
                success: false,
                message: '您已有一个未完成的目标，请先完成或取消当前目标'
            });
        }

        // 创建新目标
        const goal = await Goal.create({
            user_id: req.user.id,
            target_weight,
            start_date,
            target_date
        });

        res.status(201).json({
            success: true,
            message: '目标设置成功',
            goal
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '设置目标失败',
            error: error.message
        });
    }
};

// 获取用户的所有目标
const getGoals = async (req, res) => {
    try {
        const goals = await Goal.findAll({
            where: { user_id: req.user.id },
            order: [['created_at', 'DESC']]
        });

        res.status(200).json({
            success: true,
            goals
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取目标失败',
            error: error.message
        });
    }
};

// 获取当前活跃目标
const getActiveGoal = async (req, res) => {
    try {
        const goal = await Goal.findOne({
            where: {
                user_id: req.user.id,
                is_completed: false
            },
            order: [['created_at', 'DESC']]
        });

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: '暂无活跃目标'
            });
        }

        res.status(200).json({
            success: true,
            goal
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取目标失败',
            error: error.message
        });
    }
};

// 更新目标状态（完成或取消）
const updateGoalStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { is_completed } = req.body;

        // 查找目标
        const goal = await Goal.findOne({
            where: { id, user_id: req.user.id }
        });

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: '目标不存在'
            });
        }

        // 更新目标状态
        await goal.update({ is_completed });

        res.status(200).json({
            success: true,
            message: is_completed ? '目标已完成' : '目标已取消',
            goal
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '更新目标失败',
            error: error.message
        });
    }
};

module.exports = {
    setGoal,
    getGoals,
    getActiveGoal,
    updateGoalStatus
};