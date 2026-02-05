import React from 'react';
import { Switch, Tag } from 'tdesign-react';
import { AlarmIcon, NotificationFilledIcon, NotificationIcon } from 'tdesign-icons-react';
import { Reminder, Task } from '../types';
import { formatTime } from '../utils/helpers';

interface ReminderPanelProps {
  reminders: Reminder[];
  tasks: Task[];
  onToggleReminder: (reminderId: string) => void;
}

const ReminderPanel: React.FC<ReminderPanelProps> = ({ reminders, tasks, onToggleReminder }) => {
  const activeReminders = reminders.filter(r => r.active);
  const inactiveReminders = reminders.filter(r => !r.active);

  const getTaskForReminder = (reminder: Reminder) => {
    return tasks.find(task => task.id === reminder.taskId);
  };

  const ReminderItem: React.FC<{ reminder: Reminder }> = ({ reminder }) => {
    const task = getTaskForReminder(reminder);
    
    return (
      <div className="task-item">
        <div style={{ marginRight: '12px' }}>
          {reminder.active ? (
            <NotificationFilledIcon style={{ color: '#3b82f6', fontSize: '20px' }} />
          ) : (
            <NotificationIcon style={{ color: '#9ca3af', fontSize: '20px' }} />
          )}
        </div>
        
        <div className="task-content">
          <div className="task-title" style={{ color: reminder.active ? '#111827' : '#9ca3af' }}>
            {reminder.title}
          </div>
          <div className="task-meta">
            <span>⏰ {formatTime(reminder.time)}</span>
            {task && (
              <Tag size="small" theme={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'success'}>
                {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}优先级
              </Tag>
            )}
            {!task && <Tag size="small" theme="default" variant="outline">任务已删除</Tag>}
          </div>
        </div>

        <Switch
          value={reminder.active}
          onChange={() => onToggleReminder(reminder.id)}
          label={reminder.active ? '开启' : '关闭'}
        />
      </div>
    );
  };

  if (reminders.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <AlarmIcon style={{ fontSize: '40px' }} />
        </div>
        <h3>暂无提醒</h3>
        <p>请在添加任务时设置提醒时间</p>
      </div>
    );
  }

  return (
    <div>
      <div className="stat-box" style={{ marginBottom: '24px' }}>
        <div className="stat-icon blue">
          <AlarmIcon style={{ fontSize: '24px' }} />
        </div>
        <div className="stat-info">
          <h3>{activeReminders.length}</h3>
          <p>活跃提醒 / {inactiveReminders.length} 个已关闭</p>
        </div>
      </div>

      <div className="task-list">
        {activeReminders.length > 0 && (
          <>
            <div style={{ padding: '12px 16px', background: '#f9fafb', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
              活跃提醒 ({activeReminders.length})
            </div>
            {activeReminders.map(reminder => (
              <ReminderItem key={reminder.id} reminder={reminder} />
            ))}
          </>
        )}

        {inactiveReminders.length > 0 && (
          <>
            <div style={{ padding: '12px 16px', background: '#f9fafb', fontSize: '14px', fontWeight: 500, color: '#6b7280' }}>
              已关闭提醒 ({inactiveReminders.length})
            </div>
            {inactiveReminders.map(reminder => (
              <ReminderItem key={reminder.id} reminder={reminder} />
            ))}
          </>
        )}
      </div>

      <div className="info-card">
        <h4 style={{ fontWeight: 600, color: '#111827', marginBottom: '8px' }}>提醒说明</h4>
        <ul style={{ fontSize: '14px', color: '#4b5563', paddingLeft: '16px', margin: 0 }}>
          <li>提醒将在设定的时间触发，需要浏览器通知权限</li>
          <li>关闭提醒后，任务到期时不会收到通知</li>
          <li>删除任务时，对应的提醒也会被自动删除</li>
        </ul>
      </div>
    </div>
  );
};

export default ReminderPanel;