/**
 * 多端同步功能测试脚本 (兼容版本)
 */

const http = require('http');

const API_HOST = '115.159.87.38';
const API_PORT = 3000;
const API_PATH = '/api';

// 工具函数：HTTP请求
function request(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsed });
        } catch {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// 工具函数：生成唯一ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 工具函数：延迟
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 测试日志
function log(message, type = 'info') {
  const prefix = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
  const time = new Date().toLocaleTimeString();
  console.log(`[${time}] ${prefix} ${message}`);
}

// 获取当前数据
async function getData(endpoint) {
  try {
    const result = await request('GET', `${API_PATH}/${endpoint}`);
    return result.data || [];
  } catch (error) {
    return [];
  }
}

// 添加任务
async function addTask(clientName) {
  const task = {
    id: generateId(),
    title: `测试任务-${clientName}-${Date.now()}`,
    description: `这是${clientName}添加的测试任务`,
    priority: 'high',
    category: 'work',
    dueDate: new Date().toISOString().split('T')[0],
    reminderTime: '',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  try {
    const result = await request('POST', `${API_PATH}/tasks`, task);
    if (result.status === 200) {
      log(`${clientName}: 添加任务成功`, 'success');
      return task.id;
    }
  } catch (error) {
    log(`${clientName}: 添加任务失败`, 'error');
  }
  return null;
}

// 更新任务状态
async function toggleTask(taskId) {
  try {
    const tasks = await getData('tasks');
    const task = tasks.find(t => t.id === taskId);
    if (!task) return false;

    const updatedTask = { ...task, completed: !task.completed };
    const result = await request('PUT', `${API_PATH}/tasks/${taskId}`, updatedTask);
    if (result.status === 200) {
      log(`客户端3: 切换任务完成状态成功`, 'success');
      return true;
    }
  } catch (error) {
    log(`客户端3: 更新任务失败`, 'error');
  }
  return false;
}

// 删除测试数据
async function cleanup() {
  const tasks = await getData('tasks');
  for (const task of tasks) {
    if (task.title && task.title.includes('测试任务')) {
      await request('DELETE', `${API_PATH}/tasks/${task.id}`);
    }
  }
  log('测试数据已清理', 'success');
}

// 主测试流程
async function runTests() {
  console.log('\n═══════════════════════════════════════════════');
  console.log('       多端同步功能测试开始');
  console.log('═══════════════════════════════════════════════\n');

  // 测试连接
  log('测试API连通性...');
  let connected = false;
  try {
    const result = await request('GET', `${API_PATH}/tasks`);
    connected = result.status === 200;
    if (connected) {
      log('API连接正常', 'success');
    }
  } catch (error) {
    log(`API连接失败: ${error.message}`, 'error');
  }

  if (!connected) {
    console.log('\n⚠️  无法连接到远程API服务器，尝试本地测试...\n');
    return;
  }

  // 获取初始状态
  const initialTasks = await getData('tasks');
  log(`初始任务数量: ${initialTasks.length}`);

  // 测试1: 多客户端添加任务
  console.log('\n--- 测试1: 多客户端并发添加任务 ---');
  const [id1, id2] = await Promise.all([
    addTask('客户端A'),
    addTask('客户端B')
  ]);

  await delay(1000);

  // 验证同步
  const tasksAfterAdd = await getData('tasks');
  log(`添加后任务数量: ${tasksAfterAdd.length}`);
  
  const sync1 = tasksAfterAdd.length >= initialTasks.length + 2;
  log(sync1 ? '多客户端添加同步: 通过' : '多客户端添加同步: 失败', sync1 ? 'success' : 'error');

  // 测试2: 更新同步
  console.log('\n--- 测试2: 任务状态更新同步 ---');
  if (id1) {
    await toggleTask(id1);
  }
  await delay(500);
  
  const tasksAfterUpdate = await getData('tasks');
  const updatedTask = tasksAfterUpdate.find(t => t.id === id1);
  const sync2 = updatedTask && updatedTask.completed === true;
  log(sync2 ? '状态更新同步: 通过' : '状态更新同步: 失败', sync2 ? 'success' : 'error');

  // 显示当前所有任务
  console.log('\n--- 当前云端任务列表 ---');
  const allTasks = await getData('tasks');
  if (allTasks.length === 0) {
    console.log('  (无任务)');
  } else {
    allTasks.forEach((task, i) => {
      const status = task.completed ? '✓' : '○';
      console.log(`  ${i + 1}. [${status}] ${task.title}`);
    });
  }

  // 清理
  console.log('\n--- 清理测试数据 ---');
  await cleanup();

  // 总结
  console.log('\n═══════════════════════════════════════════════');
  console.log('              测试结果汇总');
  console.log('═══════════════════════════════════════════════');
  console.log(`API连通性:       ${connected ? '✅ 通过' : '❌ 失败'}`);
  console.log(`多客户端添加:     ${sync1 ? '✅ 通过' : '❌ 失败'}`);
  console.log(`状态更新同步:     ${sync2 ? '✅ 通过' : '❌ 失败'}`);
  console.log('═══════════════════════════════════════════════\n');
}

runTests().catch(err => {
  log(`测试错误: ${err.message}`, 'error');
});
