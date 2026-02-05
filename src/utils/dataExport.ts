import { Task, Reminder } from '../types';

// 导出数据为JSON文件
export const exportData = (tasks: Task[], reminders: Reminder[]) => {
  const data = {
    tasks,
    reminders,
    exportDate: new Date().toISOString(),
    version: '1.0'
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tasks-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// 导入数据
export const importData = (file: File): Promise<{ tasks: Task[], reminders: Reminder[] }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        
        // 验证数据格式
        if (!data.tasks || !data.reminders) {
          throw new Error('无效的数据格式');
        }
        
        resolve({
          tasks: data.tasks,
          reminders: data.reminders
        });
      } catch (error) {
        reject(new Error('文件解析失败'));
      }
    };
    
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
};

// 清除所有数据
export const clearAllData = (): { tasks: Task[], reminders: Reminder[] } => {
  return { tasks: [], reminders: [] };
};

// 生成测试数据
export const generateTestData = (): { tasks: Task[], reminders: Reminder[] } => {
  const testTasks: Task[] = [
    {
      id: 'test-1',
      title: '示例任务：项目会议',
      description: '每周团队项目进度会议',
      priority: 'high',
      category: 'work',
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // 明天
      reminderTime: '09:00',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'test-2',
      title: '示例任务：健身计划',
      description: '每周三次健身房锻炼',
      priority: 'medium',
      category: 'health',
      dueDate: new Date().toISOString().split('T')[0], // 今天
      reminderTime: '18:00',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'test-3',
      title: '示例任务：账单支付',
      description: '支付水电费和信用卡账单',
      priority: 'high',
      category: 'finance',
      dueDate: new Date(Date.now() + 259200000).toISOString().split('T')[0], // 3天后
      completed: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ];

  const testReminders: Reminder[] = [
    {
      id: 'reminder-1',
      taskId: 'test-1',
      title: '示例任务：项目会议',
      time: '09:00',
      active: true,
    },
    {
      id: 'reminder-2',
      taskId: 'test-2',
      title: '示例任务：健身计划',
      time: '18:00',
      active: true,
    }
  ];

  return { tasks: testTasks, reminders: testReminders };
};