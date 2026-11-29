const { Op } = require('sequelize');
const { ExerciseRecord } = require('../models');

class CheckinController {
    // 获取用户的打卡记录
    async getCheckinRecords(req, res) {
        try {
            const userId = req.user.id;
            const { year, month } = req.query;

            let whereClause = { user_id: userId };

            // 如果指定了年月，则筛选该月的记录
            if (year && month) {
                // 使用字符串格式的日期范围来查询
                const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
                // 计算当月的最后一天
                const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
                const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;
                whereClause.exercise_date = {
                    [Op.between]: [startDate, endDate]
                };
            }

            const records = await ExerciseRecord.findAll({
                where: whereClause,
                order: [['exercise_date', 'DESC']]
            });

            res.json({
                success: true,
                records: records.map(record => ({
                    id: record.id,
                    date: record.exercise_date,
                    exerciseType: record.exercise_type,
                    duration: record.duration_minutes,
                    calories: record.calories_burned,
                    notes: record.notes,
                    mood: record.mood_after,
                    createdAt: record.created_at
                }))
            });
        } catch (error) {
            console.error('获取打卡记录失败:', error);
            res.status(500).json({
                success: false,
                message: '获取打卡记录失败'
            });
        }
    }

    // 创建打卡记录
    async createCheckinRecord(req, res) {
        try {
            const userId = req.user.id;
            const { exerciseType, duration, calories, notes } = req.body;

            // 检查今天是否已经打卡
            const today = new Date().toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).replace(/\//g, '-');
            const existingRecord = await ExerciseRecord.findOne({
                where: {
                    user_id: userId,
                    exercise_date: today
                }
            });

            if (existingRecord) {
                return res.status(400).json({
                    success: false,
                    message: '今天已经打卡过了'
                });
            }

            // 创建新的打卡记录
            const newRecord = await ExerciseRecord.create({
                user_id: userId,
                exercise_date: today,
                exercise_type: exerciseType,
                duration_minutes: duration,
                calories_burned: calories || null,
                notes: notes || '',
                mood_after: 'good',
                perceived_exertion: 'moderate'
            });

            res.status(201).json({
                success: true,
                message: '打卡成功',
                record: {
                    id: newRecord.id,
                    date: newRecord.exercise_date,
                    exerciseType: newRecord.exercise_type,
                    duration: newRecord.duration_minutes,
                    calories: newRecord.calories_burned,
                    notes: newRecord.notes
                }
            });
        } catch (error) {
            console.error('打卡失败:', error);
            res.status(500).json({
                success: false,
                message: '打卡失败'
            });
        }
    }

    // 获取打卡统计信息
    async getCheckinStats(req, res) {
        try {
            const userId = req.user.id;

            // 获取所有打卡记录
            const allRecords = await ExerciseRecord.findAll({
                where: { user_id: userId },
                order: [['exercise_date', 'ASC']]
            });

            // 计算总打卡次数
            const totalCheckins = allRecords.length;

            // 计算本月打卡次数
            const now = new Date();
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();
            const monthStart = new Date(currentYear, currentMonth, 1);
            const monthEnd = new Date(currentYear, currentMonth + 1, 0);

            const monthRecords = await ExerciseRecord.findAll({
                where: {
                    user_id: userId,
                    exercise_date: {
                        [Op.between]: [monthStart, monthEnd]
                    }
                }
            });
            const monthCheckins = monthRecords.length;

            // 计算连续打卡天数
            let consecutiveDays = 0;
            let currentDate = new Date();
            currentDate.setHours(0, 0, 0, 0);

            // 检查今天是否打卡
            const todayStr = currentDate.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).replace(/\//g, '-');
            const todayRecord = allRecords.find(r => r.exercise_date === todayStr);

            if (!todayRecord) {
                // 如果今天没打卡，从昨天开始计算
                currentDate.setDate(currentDate.getDate() - 1);
            }

            // 向前查找连续打卡
            while (true) {
                const dateStr = currentDate.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                }).replace(/\//g, '-');
                const record = allRecords.find(r => r.exercise_date === dateStr);

                if (record) {
                    consecutiveDays++;
                    currentDate.setDate(currentDate.getDate() - 1);
                } else {
                    break;
                }
            }

            // 计算总运动时长（分钟）
            const totalDuration = allRecords.reduce((sum, record) => sum + (record.duration_minutes || 0), 0);

            res.json({
                success: true,
                stats: {
                    totalCheckins,
                    monthCheckins,
                    consecutiveDays,
                    totalDuration
                }
            });
        } catch (error) {
            console.error('获取打卡统计失败:', error);
            res.status(500).json({
                success: false,
                message: '获取打卡统计失败'
            });
        }
    }

    // 检查今天是否已打卡
    async checkTodayCheckin(req, res) {
        try {
            const userId = req.user.id;
            const today = new Date().toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).replace(/\//g, '-');

            const record = await ExerciseRecord.findOne({
                where: {
                    user_id: userId,
                    exercise_date: today
                }
            });

            res.json({
                success: true,
                hasCheckedIn: !!record,
                record: record ? {
                    id: record.id,
                    exerciseType: record.exercise_type,
                    duration: record.duration_minutes,
                    calories: record.calories_burned,
                    notes: record.notes
                } : null
            });
        } catch (error) {
            console.error('检查今日打卡失败:', error);
            res.status(500).json({
                success: false,
                message: '检查今日打卡失败'
            });
        }
    }

    // 删除打卡记录
    async deleteCheckinRecord(req, res) {
        try {
            const userId = req.user.id;
            const recordId = req.params.id;

            const record = await ExerciseRecord.findOne({
                where: { id: recordId, user_id: userId }
            });

            if (!record) {
                return res.status(404).json({
                    success: false,
                    message: '打卡记录不存在'
                });
            }

            await record.destroy();

            res.json({
                success: true,
                message: '删除成功'
            });
        } catch (error) {
            console.error('删除打卡记录失败:', error);
            res.status(500).json({
                success: false,
                message: '删除打卡记录失败'
            });
        }
    }
}

module.exports = new CheckinController();
