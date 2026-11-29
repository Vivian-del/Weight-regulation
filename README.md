Weight regulation/
├── frontend/              # 前端文件夹
│   ├── css/               # 样式文件        
│   ├── js/                # JavaScript文件
│   ├── pages/             # 各功能页面
│   └── index.html         # 网站首页
├── backend/               # 后端文件夹
│   ├── api/               # API接口
│   ├── config/            # 配置文件
│   ├── controllers/       # 控制器
│   ├── models/            # 数据模型
│   ├── utils/             # 工具函数
│   ├── update_password.js           # 密码更新脚本
│   ├── update_password_sequelize.js  # 使用Sequelize的密码更新脚本
│   └── frontend-server.js           # 前端静态文件服务器
├── database/              # 数据库相关
│   ├── schema.sql                 # 数据库结构
│   └── update_testuser_password.sql  # 测试用户密码更新SQL脚本
└── readme.md              # 项目说明文档


需要实现的功能：
1.输入个人信息，可以ai分析出身体情况，并个性化制定体重管理方案
2.能通过拍照或者输入什么食物算出热量
3.搭建线上交流平台（讨论群）
4.能预约心理咨询
5.可打卡跑步
   运动页（打卡+指导）
   • 跑步打卡：
   ◦ 支持手动输入跑步时长、距离，或关联运动手环自动同步数据
   ◦ 打卡后生成运动报告（卡路里消耗、配速分析），累计打卡天数统计
   • 运动视频库：
   ◦ 展示专业老师录制的视频
   • 运动计划：显示当日/本周运动任务，未完成项标红提醒
6.配备专业老师录制的运动视频