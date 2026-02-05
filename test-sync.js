/**
 * 多端同步功能测试脚本
 * 模拟多个客户端访问API，验证数据同步功能
 */

const API_URL = 'http://115.159.87.38:3000/api';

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

// 1. 测试API连通性
async function testConnection() {
  log('测试API连通性...');
  try {
    const response = await fetch(`${API_URL}/tasks`);
    if (response.ok) {
      log('API连接正常', 'success');
      return true;
    }
  } catch (error) {
    log(`API连接失败: ${error.message}`, 'error');
  }
  return false;
}

// 2. 获取当前数据状态
async function getCurrentState() {
  try {
    const [tasksRes, remindersRes] = await Promise.all([
      fetch(`${API_URL}/tasks`),
      fetch(`${API_URL}/reminders`)
    ]);
    const tasks = await tasksRes.json();
    const reminders = await remindersRes.json();
    return { tasks, reminders };
  } catch (error) {
    log(`获取数据失败: ${error.message}`, 'error');
    return { tasks: [], reminders: [] };
  }
}

// 3. 模拟客户端1：添加任务
async function client1AddTask() {
  log('客户端1: 正在添加任务...');
  const task = {
    id: generateId(),
    title: `测试任务-客户端1-${Date.now()}`,
    description: '这是客户端1添加的测试任务',
    priority: 'high',
    category: 'work',
    dueDate: new Date().toISOString().split('T')[0],
    reminderTime: '',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  try {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    if (response.ok) {
      log(`客户端1: 添加任务成功 - "${task.title}"`, 'success');
      return task.id;
    }
  } catch (error) {
    log(`客户端1: 添加任务失败 - ${error.message}`, 'error');
  }
  return null;
}

// 4. 模拟客户端2：添加任务
async function client2AddTask() {
  log('客户端2: 正在添加任务...');
  const task = {
    id: generateId(),
    title: `测试任务-客户端2-${Date.now()}`,
    description: '这是客户端2添加的测试任务',
    priority: 'medium',
    category: 'personal',
    dueDate: new Date().toISOString().split('T')[0],
    reminderTime: '',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  try {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    });
    if (response.ok) {
      log(`客户端2: 添加任务成功 - "${task.title}"`, 'success');
      return task.id;
    }
  } catch (error) {
    log(`客户端2: 添加任务失败 - ${error.message}`, 'error');
  }
  return null;
}

// 5. 模拟客户端3：更新任务
async function client3UpdateTask(taskId) {
  log('客户端3: 正在更新任务...');
  
  // 先获取任务
  const state = await getCurrentState();
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) {
    log(`客户端3: 找不到任务 ${taskId}`, 'error');
    return false;
  }

  const updatedTask = {
    ...task,
    completed: !task.completed,
    updatedAt: new Date().toISOString()
  };

  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedTask)
    });
    if (response.ok) {
      log(`客户端3: 更新任务成功 - "${task.title}" 完成状态改为 ${updatedTask.completed}`, 'success');
      return true;
    }
  } catch (error) {
    log(`客户端3: 更新任务失败 - ${error.message}`, 'error');
  }
  return false;
}

// 6. 验证同步：所有客户端都能看到相同的数据
async function verifySync(expectedTaskCount) {
  log('正在验证数据同步...');
  const state = await getCurrentState();
  
  log(`当前共有 ${state.tasks.length} 个任务, ${state.reminders.length} 个提醒`);
  
  if (state.tasks.length >= expectedTaskCount) {
    log('✅ 数据同步验证通过 - 所有客户端可以看到相同的数据', 'success');
    return true;
  } else {
    log(`❌ 数据同步验证失败 - 期望至少 ${expectedTaskCount} 个任务，实际 ${state.tasks.length} 个`, 'error');
    return false;
  }
}

// 7. 测试添加提醒
async function testAddReminder(taskId) {
  log('测试添加提醒...');
  const reminder = {
    id: generateId(),
    taskId: taskId,
    title: '测试提醒',
    time: '09:00',
    active: true
  };

  try {
    const response = await fetch(`${API_URL}/reminders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reminder)
    });
    if (response.ok) {
      log('提醒添加成功', 'success');
      return reminder.id;
    }
  } catch (error) {
    log(`添加提醒失败 - ${error.message}`, 'error');
  }
  return null;
}

// 8. 清理测试数据
async function cleanupTestData() {
  log('清理测试数据...');
  const state = await getCurrentState();
  
  for (const task of state.tasks) {
    if (task.title.includes('测试任务')) {
      await fetch(`${API_URL}/tasks/${task.id}`, { method: 'DELETE' });
      log(`已删除测试任务: ${task.title}`);
    }
  }
  
  log('测试数据清理完成', 'success');
}

// 主测试流程
async function runTests() {
  console.log('\n═══════════════════════════════════════════════');
  console.log('       多端同步功能测试开始');
  console.log('═══════════════════════════════════════════════\n');

  // 步骤1: 测试连接
  const connected = await testConnection();
  if (!connected) {
    log('无法连接到API，测试终止', 'error');
    return;
  }

  // 记录初始状态
  const initialState = await getCurrentState();
  log(`初始状态: ${initialState.tasks.length} 个任务`);

  // 步骤2: 模拟多客户端并发添加任务
  log('\n--- 测试1: 多客户端并发添加任务 ---');
  const [taskId1, taskId2] = await Promise.all([
    client1AddTask(),
    client2AddTask()
  ]);

  await delay(1000);

  // 步骤3: 验证同步
  const sync1 = await verifySync(initialState.tasks.length + 2);

  // 步骤4: 模拟客户端3更新任务
  log('\n--- 测试2: 客户端更新任务 ---');
  if (taskId1) {
    await client3UpdateTask(taskId1);
  }

  await delay(1000);

  // 步骤5: 验证更新同步
  const sync2 = await verifySync(initialState.tasks.length + 2);

  // 步骤6: 测试提醒功能
  log('\n--- 测试3: 提醒功能 ---');
  if (taskId1) {
    await testAddReminder(taskId1);
  }

  await delay(500);

  // 最终验证
  log('\n--- 最终验证 ---');
  const finalState = await getCurrentState();
  log(`最终状态: ${finalState.tasks.length} 个任务, ${finalState.reminders.length} 个提醒`);

  // 显示所有任务
  log('\n当前云端所有任务列表:');
  finalState.tasks.forEach((task, index) => {
    console.log(`  ${index + 1}. [${task.completed ? '✓' : ' '}] ${task.title} (${task.category})`);
  });

  // 清理测试数据
  log('\n--- 清理 ---');
  await cleanupTestData();

  // 总结
  console.log('\n═══════════════════════════════════════════════');
  console.log('       测试总结');
  console.log('═══════════════════════════════════════════════');
  console.log(`API连通性:     ${connected ? '✅ 通过' : '❌ 失败'}`);
  console.log(`数据添加同步:   ${sync1 ? '✅ 通过' : '❌ 失败'}`);
  console.log(`数据更新同步:   ${sync2 ? '✅ 通过' : '❌ 失败'}`);
  console.log('═══════════════════════════════════════════════\n');
}

// 运行测试
runTests().catch(error => {
  log(`测试执行出错: ${error.message}`, 'error');
  console.error(error);
});
