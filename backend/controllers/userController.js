// 用户控制器，实现用户资料相关的功能。
const { User, sequelize } = require('../models');
const { Op } = require('sequelize');

// 获取用户个人资料
const getProfile = async (req, res) => {
    try {
        // 返回当前用户的信息
        res.status(200).json({
            success: true,
            message: '获取个人资料成功',
            user: req.user.toJSON()
        });
    } catch (error) {
        console.error('获取个人资料失败:', error);
        res.status(500).json({
            success: false,
            message: '获取个人资料失败',
            error: error.message
        });
    }
};

// 更新用户个人资料
const updateProfile = async (req, res) => {
    try {
        const updates = req.body;
        // 确保只更新允许的字段
        const allowedFields = [
            'fullName', 'nickname', 'gender', 'age', 'height', 'phone',
            'bio', 'current_weight', 'target_weight', 'avatar_url'
        ];

        // 过滤掉不允许的字段
        const filteredUpdates = {};
        for (const key in updates) {
            if (allowedFields.includes(key) && updates[key] !== undefined) {
                filteredUpdates[key] = updates[key];
            }
        }

        // 执行更新
        const updatedUser = await req.user.update(filteredUpdates);

        // 返回更新后的用户信息
        res.status(200).json({
            success: true,
            message: '更新个人资料成功',
            user: updatedUser.toJSON()
        });
    } catch (error) {
        console.error('更新个人资料失败:', error);
        res.status(500).json({
            success: false,
            message: '更新个人资料失败',
            error: error.message
        });
    }
};

// 修改密码
const changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        // 验证旧密码
        if (!(await req.user.validatePassword(oldPassword))) {
            return res.status(400).json({
                success: false,
                message: '原密码错误'
            });
        }

        // 验证新密码
        if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: '新密码必须至少6个字符'
            });
        }

        // 加密新密码
        const bcrypt = require('bcrypt');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // 更新密码哈希
        await sequelize.query(
            'UPDATE users SET password_hash = :passwordHash WHERE id = :userId',
            {
                replacements: { passwordHash: hashedPassword, userId: req.user.id },
                type: sequelize.QueryTypes.UPDATE
            }
        );

        res.status(200).json({
            success: true,
            message: '密码修改成功'
        });
    } catch (error) {
        console.error('修改密码失败:', error);
        res.status(500).json({
            success: false,
            message: '修改密码失败',
            error: error.message
        });
    }
};

// 删除用户并重置自增序列，确保ID连续性
const deleteUser = async (req, res) => {
    try {
        const { userId } = req.params;

        // 验证用户是否存在
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: '用户不存在'
            });
        }

        // 删除用户
        await user.destroy();
        console.log(`用户 ${userId} 已删除`);

        // 重置自增序列，确保新用户ID连续
        await resetAutoIncrementSequence();

        res.status(200).json({
            success: true,
            message: '用户删除成功，自增序列已重置'
        });
    } catch (error) {
        console.error('删除用户失败:', error);
        res.status(500).json({
            success: false,
            message: '删除用户失败',
            error: error.message
        });
    }
};

// 重置用户表自增序列为当前最大ID+1
const resetAutoIncrementSequence = async () => {
    try {
        // 获取当前最大ID
        const result = await sequelize.query(
            'SELECT MAX(id) as max_id FROM users',
            { type: sequelize.QueryTypes.SELECT }
        );

        const maxId = result[0].max_id || 0;
        const nextId = maxId + 1;

        // 设置自增序列值
        await sequelize.query(
            `ALTER TABLE users AUTO_INCREMENT = ${nextId}`
        );

        console.log(`自增序列已重置为: ${nextId}`);
        return nextId;
    } catch (error) {
        console.error('重置自增序列失败:', error);
        throw error;
    }
}

module.exports = {
    getProfile,
    updateProfile,
    changePassword,
    deleteUser,
    resetAutoIncrementSequence
};