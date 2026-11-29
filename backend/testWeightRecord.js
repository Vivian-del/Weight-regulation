// 测试体重记录添加功能脚本
const axios = require('axios');

async function testAddWeightRecord() {
    try {
        const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInVzZXJuYW1lIjoidGVzdHVzZXIiLCJlbWFpbCI6InRlc3RAdGVzdC5jb20iLCJpYXQiOjE3MjMxMDY0NTUsImV4cCI6MTcyMzEwNzM1NX0.f4d4e029635d4820951136c7b22e738c3020d59d';
        const weight = 65;
        const notes = '测试记录 ' + new Date().toLocaleTimeString();
        
        console.log(`正在添加体重记录: ${weight}kg, 备注: ${notes}`);
        
        const response = await axios.post('http://localhost:3002/api/weight', 
            { weight, notes },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        
        console.log('添加成功:', response.data);
        return true;
    } catch (error) {
        console.error('添加失败:', error.response ? error.response.data : error.message);
        return false;
    }
}

// 连续添加两条记录测试
async function testMultipleRecords() {
    console.log('=== 测试连续添加两条体重记录 ===');
    
    const result1 = await testAddWeightRecord();
    
    // 等待1秒后添加第二条
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const result2 = await testAddWeightRecord();
    
    console.log('=== 测试结果 ===');
    console.log(`第一条记录添加: ${result1 ? '成功' : '失败'}`);
    console.log(`第二条记录添加: ${result2 ? '成功' : '失败'}`);
    
    if (result1 && result2) {
        console.log('🎉 测试通过！用户现在可以在同一天多次记录体重了！');
    } else {
        console.log('❌ 测试失败！');
    }
}

testMultipleRecords();