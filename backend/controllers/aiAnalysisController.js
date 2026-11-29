// AI分析控制器
const { sequelize, Sequelize } = require('../config/database');
const User = require('../models/User');
const WeightRecord = require('../models/WeightRecord');
const Goal = require('../models/Goal');
const axios = require('axios');

// Coze API配置
const COZE_API_CONFIG = {
    apiUrl: 'https://api.coze.cn/v3/chat',
    botId: '你的BOT-ID', // 替换为你的Coze Bot ID
    userId: '你的USER-ID', // 替换为你的Coze User ID
    accessToken: 'Bearer pat_你的访问令牌' // 替换为你的Coze访问令牌
};

// 模拟AI分析函数
function analyzeBodyCondition(weightRecords, userData) {
    // 计算BMI
    const height = userData.height || 170; // 默认身高170cm
    const latestWeight = weightRecords[0]?.weight || 70;
    const bmi = (latestWeight / (height / 100) ** 2).toFixed(2);

    // 分析体重趋势
    let trend = '稳定';
    if (weightRecords.length >= 2) {
        const firstWeight = weightRecords[weightRecords.length - 1].weight;
        const lastWeight = weightRecords[0].weight;
        const change = lastWeight - firstWeight;

        if (change < -1) {
            trend = '明显下降';
        } else if (change < 0) {
            trend = '缓慢下降';
        } else if (change > 1) {
            trend = '明显上升';
        } else if (change > 0) {
            trend = '缓慢上升';
        }
    }

    // 评估身体状况
    let condition = '正常';
    let conditionDesc = '';

    if (bmi < 18.5) {
        condition = '偏瘦';
        conditionDesc = '您的体重低于正常范围，可能需要适当增加营养摄入。';
    } else if (bmi < 24) {
        condition = '正常';
        conditionDesc = '您的体重在正常范围内，继续保持健康的生活方式。';
    } else if (bmi < 28) {
        condition = '超重';
        conditionDesc = '您的体重略高于正常范围，建议适当控制饮食并增加运动量。';
    } else {
        condition = '肥胖';
        conditionDesc = '您的体重明显高于正常范围，建议制定合理的减重计划并严格执行。';
    }

    return {
        bmi,
        bmiCategory: condition,
        trend,
        conditionDesc,
        height,
        weight: latestWeight
    };
}

// 生成个性化体重管理方案
function generatePersonalizedPlan(analysis, userData) {
    const { bmi, bmiCategory, trend } = analysis;
    const goal = userData.goal_type || 'maintain';

    // 基础建议
    let dietSuggestions = [];
    let exerciseSuggestions = [];
    let lifestyleSuggestions = [];

    // 根据身体状况生成建议
    if (bmiCategory === '偏瘦') {
        dietSuggestions = [
            '增加蛋白质摄入，如瘦肉、鱼类、蛋类、豆类',
            '适量增加健康脂肪，如坚果、橄榄油、牛油果',
            '每天摄入足够的碳水化合物，如全谷物、薯类',
            '少量多餐，每天4-6餐',
            '睡前适当加餐，如牛奶、酸奶'
        ];

        exerciseSuggestions = [
            '以力量训练为主，每周3-4次',
            '适当进行有氧运动，如快走、游泳',
            '逐渐增加训练强度和重量',
            '保证充足的休息和恢复时间'
        ];

        lifestyleSuggestions = [
            '保证充足的睡眠时间，每天7-8小时',
            '减少压力，保持心情愉快',
            '定期测量体重，每周1-2次',
            '避免过度劳累和熬夜'
        ];
    } else if (bmiCategory === '正常') {
        dietSuggestions = [
            '保持均衡饮食，摄入各类营养素',
            '控制总热量摄入，维持能量平衡',
            '多吃蔬菜水果，每天5-7份',
            '适量摄入蛋白质，选择优质蛋白',
            '控制精制糖和加工食品的摄入'
        ];

        exerciseSuggestions = [
            '每周进行150分钟中等强度有氧运动',
            '每周2-3次力量训练',
            '保持日常活动量，减少久坐时间',
            '尝试不同类型的运动，保持兴趣'
        ];

        lifestyleSuggestions = [
            '保持规律的作息时间',
            '每天喝足够的水，约2000ml',
            '定期体检，监测健康指标',
            '培养健康的兴趣爱好'
        ];
    } else if (bmiCategory === '超重') {
        dietSuggestions = [
            '控制总热量摄入，每天减少300-500大卡',
            '增加蔬菜水果摄入，每天5-7份',
            '选择低脂肪、高蛋白的食物',
            '控制碳水化合物摄入，选择复杂碳水',
            '避免油炸食品和高糖饮料'
        ];

        exerciseSuggestions = [
            '每周进行150-300分钟中等强度有氧运动',
            '每周2-3次力量训练',
            '增加日常活动量，如步行、爬楼梯',
            '逐渐增加运动强度和时间'
        ];

        lifestyleSuggestions = [
            '保持规律的作息时间',
            '减少久坐时间，每小时站立活动5分钟',
            '保持充足的睡眠时间',
            '学会压力管理，避免情绪化进食'
        ];
    } else { // 肥胖
        dietSuggestions = [
            '严格控制总热量摄入，每天减少500-800大卡',
            '以蔬菜水果为主，占餐盘的一半',
            '选择低脂肪、高蛋白的食物',
            '限制碳水化合物摄入，尤其是精制碳水',
            '避免油炸食品、高糖饮料和零食',
            '细嚼慢咽，每顿饭至少20分钟'
        ];

        exerciseSuggestions = [
            '每周进行300分钟以上中等强度有氧运动',
            '每周3-4次力量训练',
            '每天保持至少6000步的活动量',
            '逐渐增加运动强度，避免过度疲劳',
            '选择适合自己的运动方式，保持坚持'
        ];

        lifestyleSuggestions = [
            '制定详细的减重计划，设定合理目标',
            '每天记录饮食和运动情况',
            '寻找减重伙伴，互相监督鼓励',
            '保持充足的睡眠时间',
            '定期测量体重和体脂率',
            '寻求专业医生或营养师的指导'
        ];
    }

    // 生成每周目标
    let weeklyGoal = 0;
    if (goal === 'lose_weight') {
        weeklyGoal = -0.5; // 每周减重0.5kg
    } else if (goal === 'gain_weight') {
        weeklyGoal = 0.25; // 每周增重0.25kg
    }

    return {
        dietSuggestions,
        exerciseSuggestions,
        lifestyleSuggestions,
        weeklyGoal,
        targetBMI: bmiCategory === '正常' ? bmi : (bmiCategory === '偏瘦' ? 19 : 22),
        estimatedTime: bmiCategory === '正常' ? '保持' : (bmiCategory === '偏瘦' || bmiCategory === '超重' ? '2-3个月' : '3-6个月')
    };
}

// 处理AI聊天请求
function handleAIChat(message, userData, weightRecords) {
    const lowerMessage = message.toLowerCase();

    // 分析用户意图
    if (lowerMessage.includes('分析') || lowerMessage.includes('身体状况') || lowerMessage.includes('bmi')) {
        // 调用现有的分析函数
        const analysis = analyzeBodyCondition(weightRecords, userData);
        const plan = generatePersonalizedPlan(analysis, userData);

        return `根据你的数据，我的分析结果如下：\n\n身体状况分析：\n- BMI指数: ${analysis.bmi} (${analysis.bmiCategory})\n- 身高: ${analysis.height} cm\n- 当前体重: ${analysis.weight} kg\n- 体重趋势: ${analysis.trend}\n- 分析结论: ${analysis.conditionDesc}\n\n个性化建议：\n- 每周目标: ${plan.weeklyGoal > 0 ? '+' : ''}${plan.weeklyGoal} kg\n- 目标BMI: ${plan.targetBMI}\n- 预计达成时间: ${plan.estimatedTime}\n\n详细建议请参考饮食、运动和生活方式方面的具体指导。`;
    } else if (lowerMessage.includes('饮食') || lowerMessage.includes('吃')) {
        // 提供饮食建议
        const analysis = analyzeBodyCondition(weightRecords, userData);
        const plan = generatePersonalizedPlan(analysis, userData);

        let response = '饮食建议：\n';
        plan.dietSuggestions.forEach((suggestion, index) => {
            response += `${index + 1}. ${suggestion}\n`;
        });
        return response;
    } else if (lowerMessage.includes('运动') || lowerMessage.includes('锻炼') || lowerMessage.includes('健身')) {
        // 提供运动建议
        const analysis = analyzeBodyCondition(weightRecords, userData);
        const plan = generatePersonalizedPlan(analysis, userData);

        let response = '运动建议：\n';
        plan.exerciseSuggestions.forEach((suggestion, index) => {
            response += `${index + 1}. ${suggestion}\n`;
        });
        return response;
    } else if (lowerMessage.includes('生活方式') || lowerMessage.includes('作息') || lowerMessage.includes('睡眠')) {
        // 提供生活方式建议
        const analysis = analyzeBodyCondition(weightRecords, userData);
        const plan = generatePersonalizedPlan(analysis, userData);

        let response = '生活方式建议：\n';
        plan.lifestyleSuggestions.forEach((suggestion, index) => {
            response += `${index + 1}. ${suggestion}\n`;
        });
        return response;
    } else if (lowerMessage.includes('目标') || lowerMessage.includes('计划') || lowerMessage.includes('减肥') || lowerMessage.includes('增重')) {
        return '设定合理的体重目标非常重要。建议：\n1. 每周减重0.5-1kg是健康且可持续的\n2. 每周增重0.25-0.5kg是合理的\n3. 根据你的身体状况和生活习惯制定个性化计划\n4. 结合饮食控制和适量运动\n5. 定期监测进度并调整计划';
    } else if (lowerMessage.includes('你好') || lowerMessage.includes('嗨') || lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        return '你好！我是你的AI健康助手，可以帮你分析身体状况、提供健康建议。请问有什么可以帮助你的？';
    } else if (lowerMessage.includes('谢谢') || lowerMessage.includes('感谢')) {
        return '不客气！如果你还有其他问题，随时告诉我。';
    } else if (lowerMessage.includes('再见') || lowerMessage.includes('拜拜')) {
        return '再见！祝你健康每一天！';
    } else {
        return '感谢你的提问！我是你的AI健康助手，可以帮你：\n1. 分析身体状况和BMI指数\n2. 提供个性化的饮食建议\n3. 制定适合你的运动计划\n4. 给出生活方式改进建议\n5. 帮助你设定合理的体重目标\n\n请问有什么具体可以帮助你的？';
    }
}

// AI分析控制器
const aiAnalysisController = {
    // 分析身体情况并生成个性化方案
    analyze: async (req, res) => {
        try {
            const userId = req.user.id;

            // 获取用户数据
            const user = await User.findByPk(userId);
            if (!user) {
                return res.status(404).json({ message: '用户不存在' });
            }

            // 获取体重记录
            const weightRecords = await WeightRecord.findAll({
                where: { user_id: userId },
                order: [['record_date', 'DESC']],
                limit: 30 // 获取最近30条记录
            });

            // 转换为前端需要的格式
            const formattedRecords = weightRecords.map(record => ({
                id: record.id,
                weight: record.weight,
                record_date: record.record_date,
                record_time: record.record_time,
                body_fat_percentage: record.body_fat_percentage,
                muscle_mass: record.muscle_mass,
                bmi: record.bmi,
                notes: record.notes
            }));

            // 分析身体情况
            const analysis = analyzeBodyCondition(formattedRecords, user.toJSON());

            // 生成个性化方案
            const plan = generatePersonalizedPlan(analysis, user.toJSON());

            // 返回结果
            res.status(200).json({
                success: true,
                analysis,
                plan
            });
        } catch (error) {
            console.error('AI分析失败:', error);
            res.status(500).json({ message: '分析失败，请稍后重试' });
        }
    },

    // AI聊天功能
    chat: async (req, res) => {
        try {
            const userId = req.user.id;
            const { message, context } = req.body;

            if (!message) {
                return res.status(400).json({ message: '请输入消息内容' });
            }

            // 获取用户数据
            const user = await User.findByPk(userId);
            if (!user) {
                return res.status(404).json({ message: '用户不存在' });
            }

            // 获取体重记录
            const weightRecords = await WeightRecord.findAll({
                where: { user_id: userId },
                order: [['record_date', 'DESC']],
                limit: 30 // 获取最近30条记录
            });

            // 转换为需要的格式
            const formattedRecords = weightRecords.map(record => ({
                id: record.id,
                weight: record.weight,
                record_date: record.record_date,
                record_time: record.record_time
            }));

            // 准备用户数据上下文
            const userContext = {
                name: user.username,
                height: user.height || 170,
                weight: formattedRecords[0]?.weight || 70,
                gender: user.gender,
                age: user.age,
                latestWeight: formattedRecords[0]?.weight || 70,
                weightTrend: formattedRecords.length >= 2 ?
                    (formattedRecords[0].weight - formattedRecords[formattedRecords.length - 1].weight > 0 ? '上升' : '下降') : '稳定'
            };

            // 构建Coze API请求数据
            const cozeRequestData = {
                bot_id: COZE_API_CONFIG.botId,
                user_id: COZE_API_CONFIG.userId,
                stream: false,
                auto_save_history: true,
                additional_messages: [
                    {
                        role: "system",
                        content: `你是一个专业的健康体重管理助手。用户信息：${JSON.stringify(userContext)}`
                    },
                    {
                        role: "user",
                        content: message
                    }
                ]
            };

            // 调用Coze API
            try {
                const cozeResponse = await axios.post(COZE_API_CONFIG.apiUrl, cozeRequestData, {
                    headers: {
                        'Authorization': COZE_API_CONFIG.accessToken,
                        'Content-Type': 'application/json'
                    }
                });

                // 处理Coze API响应
                if (cozeResponse.data && cozeResponse.data.data) {
                    const conversationId = cozeResponse.data.data.conversation_id;
                    const chatId = cozeResponse.data.data.id;

                    // 轮询获取最终结果
                    let finalResponse = null;
                    let attempts = 0;
                    const maxAttempts = 10;

                    while (attempts < maxAttempts) {
                        attempts++;
                        await new Promise(resolve => setTimeout(resolve, 1000)); // 等待1秒

                        const retrieveResponse = await axios.get(
                            `${COZE_API_CONFIG.apiUrl}/retrieve?conversation_id=${conversationId}&chat_id=${chatId}`,
                            {
                                headers: {
                                    'Authorization': COZE_API_CONFIG.accessToken
                                }
                            }
                        );

                        if (retrieveResponse.data.data.status === 'completed') {
                            // 获取消息列表
                            const messageResponse = await axios.get(
                                `${COZE_API_CONFIG.apiUrl}/message/list?chat_id=${chatId}&conversation_id=${conversationId}`,
                                {
                                    headers: {
                                        'Authorization': COZE_API_CONFIG.accessToken
                                    }
                                }
                            );

                            if (messageResponse.data.data && messageResponse.data.data.length > 1) {
                                finalResponse = messageResponse.data.data[1].content;
                                break;
                            }
                        }
                    }

                    if (finalResponse) {
                        // 返回结果
                        res.status(200).json({
                            success: true,
                            response: finalResponse
                        });
                    } else {
                        throw new Error('未能获取Coze API响应');
                    }
                } else {
                    throw new Error('Coze API响应格式错误');
                }
            } catch (cozeError) {
                console.error('Coze API调用失败:', cozeError);
                // 调用失败时使用默认响应
                const defaultResponse = handleAIChat(message, user.toJSON(), formattedRecords);
                res.status(200).json({
                    success: true,
                    response: defaultResponse
                });
            }
        } catch (error) {
            console.error('AI聊天失败:', error);
            res.status(500).json({ message: '聊天失败，请稍后重试' });
        }
    },

    // 获取分析历史
    getHistory: async (req, res) => {
        try {
            // 这里可以实现分析历史的存储和获取
            // 暂时返回模拟数据
            res.status(200).json({
                success: true,
                history: []
            });
        } catch (error) {
            console.error('获取分析历史失败:', error);
            res.status(500).json({ message: '获取历史失败，请稍后重试' });
        }
    }
};

module.exports = aiAnalysisController;