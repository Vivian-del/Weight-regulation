// 体重记录控制器，实现体重记录的增删改查功能。
const { WeightRecord } = require('../models');
const { Op } = require('sequelize');

// 添加体重记录
const addWeightRecord = async (req, res) => {
    try {
        const { weight, record_date, record_time, notes, body_fat_percentage, muscle_mass, bmi, mood, photo_url } = req.body;

        // 如果前端没有提供日期或时间，则使用当前时间
        const now = new Date();
        const final_record_date = record_date || now.toISOString().split('T')[0]; // 格式化为YYYY-MM-DD
        const final_record_time = record_time || now.toTimeString().split(' ')[0]; // 格式化为HH:MM:SS

        // 创建体重记录
        const record = await WeightRecord.create({
            user_id: req.user.id,
            weight,
            record_date: final_record_date,
            record_time: final_record_time,
            body_fat_percentage,
            muscle_mass,
            bmi,
            notes,
            mood,
            photo_url
        });

        res.status(201).json({
            success: true,
            message: '体重记录添加成功',
            record
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '添加记录失败',
            error: error.message
        });
    }
};

// 获取用户的所有体重记录
const getWeightRecords = async (req, res) => {
    try {
        // 获取查询参数
        const { limit = 30, offset = 0, start_date, end_date } = req.query;

        // 构建查询条件
        const where = { user_id: req.user.id };

        if (start_date) {
            where.record_date = { ...where.record_date, [Op.gte]: start_date };
        }

        if (end_date) {
            where.record_date = { ...where.record_date, [Op.lte]: end_date };
        }

        // 查询体重记录
        const records = await WeightRecord.findAll({
            where,
            order: [['record_date', 'DESC'], ['record_time', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.status(200).json({
            success: true,
            records
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取记录失败',
            error: error.message
        });
    }
};

// 获取最新体重记录
const getLatestWeightRecord = async (req, res) => {
    try {
        const record = await WeightRecord.findOne({
            where: { user_id: req.user.id },
            order: [['record_date', 'DESC'], ['record_time', 'DESC']]
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: '暂无体重记录'
            });
        }

        res.status(200).json({
            success: true,
            record
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取记录失败',
            error: error.message
        });
    }
};

// 删除体重记录
const deleteWeightRecord = async (req, res) => {
    try {
        const { id } = req.params;

        // 查找记录
        const record = await WeightRecord.findOne({
            where: { id, user_id: req.user.id }
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: '记录不存在'
            });
        }

        // 删除记录
        await record.destroy();

        res.status(200).json({
            success: true,
            message: '记录删除成功'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '删除记录失败',
            error: error.message
        });
    }
};

module.exports = {
    addWeightRecord,
    getWeightRecords,
    getLatestWeightRecord,
    deleteWeightRecord
};