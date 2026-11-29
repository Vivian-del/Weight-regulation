# 基于 AI 的健康体重管理系统 (AI Weight Regulation)

一个基于全栈开发与 AI 技术结合的个人健康管理平台。旨在通过 AI 分析用户身体数据，提供个性化的减脂/增重方案、热量计算、运动打卡及专业视频指导。

## 🛠 技术栈 (Tech Stack)

*   **前端**：原生 HTML5, CSS3, JavaScript (响应式设计)
*   **后端**：Node.js, Express.js
*   **数据库**：MySQL (Sequelize ORM)
*   **AI 引擎**：Coze AI 接口集成
*   **部署**：阿里云 ECS, Linux, Docker/Pm2

## ✨ 核心功能 (Features)

1.  **智能身体分析**：输入个人信息，集成 AI 分析身体情况并生成个性化体重管理方案。
2.  **饮食热量识别**：支持拍照识别或手动输入食物，自动计算热量。
3.  **跑步运动打卡**：支持手动输入跑量时长，或关联运动手环同步数据；自动生成运动报告（卡路里消耗、配速分析），并累计打卡天数。
4.  **AI 在线交流**：搭建线上交流平台（讨论群），支持 AI 智能问答。
5.  **视频指导与计划**：内置专业老师录制的运动视频；展示当日/本周运动任务，未完成项标红高亮提醒。
6.  **预约咨询**：支持线上预约专业心理咨询。

## 📂 目录结构 (Directory Structure)

```text
Weight-regulation/
├── frontend/               # 前端文件夹
│   ├── css/                # 样式文件
│   ├── js/                 # JavaScript 脚本
│   └── pages/              # 各功能页面 (如 index.html)
├── backend/                # 后端文件夹
│   ├── api/                # API 接口
│   ├── config/             # 配置文件
│   ├── controllers/        # 控制器 (业务逻辑)
│   ├── models/             # 数据模型
│   ├── utils/              # 工具函数
│   └── frontend-server.js  # 前端静态文件服务器
├── database/               # 数据库相关
│   └── schema.sql          # 数据库结构
├── update_password.js      # 密码更新脚本
└── readme.md               # 项目说明文档
