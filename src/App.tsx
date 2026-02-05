import React, { useState, useEffect, useCallback } from 'react';
import { ConfigProvider, MessagePlugin } from 'tdesign-react';
import { Task, Reminder } from './types';
import Header from './components/Header';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import ReminderPanel from './components/ReminderPanel';
import StatisticsPanel from './components/StatisticsPanel';
import ErrorBoundary from './components/ErrorBoundary';
import { generateId } from './utils/helpers';

const API_URL = '/api';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'tasks' | 'reminders'>('tasks');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showForm, setShowForm] = useState(false);

  // 从云端加载数据
  const loadData = useCallback(async () => {
    try {
      const [tasksRes, remindersRes] = await Promise.all([
        fetch(`${API_URL}/tasks`),
        fetch(`${API_URL}/reminders`)
      ]);
      
      if (tasksRes.ok && remindersRes.ok) {
        const tasksData = await tasksRes.json();
        const remindersData = await remindersRes.json();
        setTasks(tasksData);
        setReminders(remindersData);
      }
    } catch (error) {
      MessagePlugin.error('加载数据失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // 每30秒自动刷新数据
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  // 检查提醒时间
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5);
      
      reminders.forEach(reminder => {
        if (reminder.active && reminder.time === currentTime) {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`提醒: ${reminder.title}`, {
              body: `时间: ${reminder.time}`,
              icon: '/vite.svg',
            });
          }
          MessagePlugin.success(`提醒: ${reminder.title} - ${reminder.time}`);
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [reminders]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const addTask = useCallback(async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask)
      });
      
      if (response.ok) {
        if (taskData.reminderTime) {
          const newReminder: Reminder = {
            id: generateId(),
            taskId: newTask.id,
            title: newTask.title,
            time: taskData.reminderTime,
            active: true,
          };
          await fetch(`${API_URL}/reminders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newReminder)
          });
        }
        await loadData();
        MessagePlugin.success('任务添加成功');
        setShowForm(false);
      }
    } catch (error) {
      MessagePlugin.error('添加任务失败');
    }
  }, [loadData]);

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedTask = { ...task, ...updates, updatedAt: new Date().toISOString() };

    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTask)
      });
      
      if (response.ok) {
        if (updates.reminderTime || updates.title) {
          const reminder = reminders.find(r => r.taskId === taskId);
          if (reminder) {
            await fetch(`${API_URL}/reminders/${reminder.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...reminder,
                title: updates.title || reminder.title,
                time: updates.reminderTime || reminder.time
              })
            });
          }
        }
        await loadData();
        MessagePlugin.success('任务更新成功');
        setEditingTask(null);
        setShowForm(false);
      }
    } catch (error) {
      MessagePlugin.error('更新任务失败');
    }
  }, [tasks, reminders, loadData]);

  const deleteTask = useCallback(async (taskId: string) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, { method: 'DELETE' });
      if (response.ok) {
        await loadData();
        MessagePlugin.success('任务删除成功');
      }
    } catch (error) {
      MessagePlugin.error('删除任务失败');
    }
  }, [loadData]);

  const toggleTaskCompletion = useCallback(async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...task, completed: !task.completed })
      });
      
      if (response.ok) {
        await loadData();
      }
    } catch (error) {
      MessagePlugin.error('操作失败');
    }
  }, [tasks, loadData]);

  const toggleReminder = useCallback(async (reminderId: string) => {
    const reminder = reminders.find(r => r.id === reminderId);
    if (!reminder) return;

    try {
      const response = await fetch(`${API_URL}/reminders/${reminderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !reminder.active })
      });
      
      if (response.ok) {
        await loadData();
      }
    } catch (error) {
      MessagePlugin.error('操作失败');
    }
  }, [reminders, loadData]);

  const handleDataChange = useCallback(async (newTasks: Task[], newReminders: Reminder[]) => {
    // 批量导入数据
    for (const task of newTasks) {
      await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task)
      });
    }
    for (const reminder of newReminders) {
      await fetch(`${API_URL}/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reminder)
      });
    }
    await loadData();
  }, [loadData]);

  const editTask = useCallback((task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingTask(null);
    setShowForm(false);
  }, []);

  const pendingTasks = tasks.filter(task => !task.completed);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center', color: '#6b7280' }}>
          <div style={{ fontSize: '24px', marginBottom: '16px' }}>⏳</div>
          <div>正在连接云端...</div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <ConfigProvider globalConfig={{}}>
        <div className="app-container">
          <Header 
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onAddTask={() => setShowForm(true)}
            onDataChange={handleDataChange}
            pendingCount={pendingTasks.length}
          />
          
          <div className="app-content">
            {activeTab === 'tasks' ? (
              <div>
                {tasks.length > 0 && !showForm && (
                  <StatisticsPanel tasks={tasks} />
                )}
                
                {showForm ? (
                  <TaskForm
                    task={editingTask}
                    onSubmit={editingTask ? (data) => updateTask(editingTask.id, data) : addTask}
                    onCancel={cancelEdit}
                  />
                ) : (
                  <TaskList
                    tasks={tasks}
                    onEdit={editTask}
                    onDelete={deleteTask}
                    onToggleComplete={toggleTaskCompletion}
                    onAddTask={() => setShowForm(true)}
                  />
                )}
              </div>
            ) : (
              <ReminderPanel
                reminders={reminders}
                tasks={tasks}
                onToggleReminder={toggleReminder}
              />
            )}
          </div>
        </div>
      </ConfigProvider>
    </ErrorBoundary>
  );
};

export default App;
