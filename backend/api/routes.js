// API路由定义，创建API路由文件，定义所有的API端点，并将它们与相应的控制器方法连接起来。
const express = require('express');
const router = express.Router();

// 导入控制器
const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const weightRecordController = require('../controllers/weightRecordController');
const goalController = require('../controllers/goalController');
const exercisePlanController = require('../controllers/exercisePlanController');
const dietPlanController = require('../controllers/dietPlanController');
const aiAnalysisController = require('../controllers/aiAnalysisController');
const checkinController = require('../controllers/checkinController');

// 导入中间件
const auth = require('../middleware/auth');

// 创建模拟数据中间件
const mockDataMiddleware = (req, res, next) => {
    if (req.useMockData) {
        // 为不同的路由提供模拟响应
        const path = req.path;
        const method = req.method;

        // 模拟登录响应
        if (path === '/auth/login' && method === 'POST') {
            return res.status(200).json({
                token: 'mock_token_' + Date.now(),
                user: {
                    id: 1,
                    username: req.body.username || 'testuser',
                    email: 'test@example.com',
                    created_at: new Date().toISOString()
                }
            });
        }

        // 模拟获取当前用户
        if (path === '/auth/me' && method === 'GET') {
            return res.status(200).json({
                id: 1,
                username: 'testuser',
                email: 'test@example.com',
                created_at: new Date().toISOString()
            });
        }

        // 模拟体重记录
        if (path === '/weight' && method === 'GET') {
            const mockRecords = [];
            const today = new Date();
            for (let i = 7; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(date.getDate() - i);
                mockRecords.push({
                    id: i + 1,
                    user_id: 1,
                    weight: 70.0 - (i * 0.2),
                    recorded_at: date.toISOString(),
                    note: i === 0 ? '今天的体重' : '',
                    created_at: date.toISOString()
                });
            }
            return res.status(200).json(mockRecords);
        }

        // 模拟添加体重记录
        if (path === '/weight' && method === 'POST') {
            return res.status(201).json({
                id: Date.now(),
                user_id: 1,
                weight: req.body.weight || 70.0,
                recorded_at: req.body.recordedAt || new Date().toISOString(),
                note: req.body.note || '',
                created_at: new Date().toISOString()
            });
        }

        // 模拟获取活跃目标
        if (path === '/goal/active' && method === 'GET') {
            return res.status(200).json({
                id: 1,
                user_id: 1,
                target_weight: 65.0,
                start_date: new Date().toISOString().split('T')[0],
                target_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                is_completed: false
            });
        }

        // 模拟设置目标
        if (path === '/goal' && method === 'POST') {
            return res.status(201).json({
                id: Date.now(),
                user_id: 1,
                target_weight: req.body.target_weight || 65.0,
                start_date: req.body.start_date || new Date().toISOString().split('T')[0],
                target_date: req.body.target_date || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                is_completed: false
            });
        }

        // 模拟其他成功响应
        if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
            return res.status(200).json({ message: '操作成功（模拟数据）' });
        }

        // 默认响应
        return res.status(200).json({ message: '数据库不可用，返回模拟数据' });
    }
    next();
};

// 不再使用模拟数据中间件，直接使用真实控制器

// 身份验证相关路由
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', auth, authController.getCurrentUser);

// 用户相关路由
router.get('/user/profile', auth, userController.getProfile);
router.put('/user/profile', auth, userController.updateProfile);
router.put('/user/password', auth, userController.changePassword);

// 删除用户路由 - 谨慎使用此功能
router.delete('/user/:userId', auth, userController.deleteUser);

// 体重记录相关路由
router.post('/weight', auth, weightRecordController.addWeightRecord);
router.get('/weight', auth, weightRecordController.getWeightRecords);
router.get('/weight/latest', auth, weightRecordController.getLatestWeightRecord);
router.delete('/weight/:id', auth, weightRecordController.deleteWeightRecord);

// 目标相关路由
router.post('/goal', auth, goalController.setGoal);
router.get('/goal', auth, goalController.getGoals);
router.get('/goal/active', auth, goalController.getActiveGoal);
router.put('/goal/:id', auth, goalController.updateGoalStatus);

// 运动计划相关路由
router.post('/exercise-plan', auth, exercisePlanController.createExercisePlan);
router.get('/exercise-plan', auth, exercisePlanController.getExercisePlans);
router.get('/exercise-plan/active', auth, exercisePlanController.getActiveExercisePlan);
router.delete('/exercise-plan/:id', auth, exercisePlanController.deleteExercisePlan);

// 膳食计划相关路由
router.post('/diet-plan', auth, dietPlanController.createDietPlan);
router.get('/diet-plan', auth, dietPlanController.getDietPlans);
router.get('/diet-plan/active', auth, dietPlanController.getActiveDietPlan);
router.delete('/diet-plan/:id', auth, dietPlanController.deleteDietPlan);

// AI分析相关路由
router.post('/ai/analyze', auth, aiAnalysisController.analyze);
router.post('/ai/chat', auth, aiAnalysisController.chat);
router.get('/ai/history', auth, aiAnalysisController.getHistory);

// 打卡相关路由
router.post('/checkin', auth, checkinController.createCheckinRecord);
router.get('/checkin', auth, checkinController.getCheckinRecords);
router.get('/checkin/stats', auth, checkinController.getCheckinStats);
router.get('/checkin/today', auth, checkinController.checkTodayCheckin);
router.delete('/checkin/:id', auth, checkinController.deleteCheckinRecord);

// 健康检查端点
router.get('/health', (req, res) => {
    const usingMockData = req.useMockData || false;
    res.status(200).json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        usingMockData: usingMockData,
        message: usingMockData ? '数据库不可用，使用模拟数据' : '数据库连接正常'
    });
});

module.exports = router;