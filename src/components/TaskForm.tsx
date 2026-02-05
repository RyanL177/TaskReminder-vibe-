import React, { useState, useEffect } from 'react';
import { Button } from 'tdesign-react';
import { Task, CATEGORIES, PRIORITIES } from '../types';
import { getTodayDate } from '../utils/helpers';

interface TaskFormProps {
  task?: Task | null;
  onSubmit: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ task, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    category: 'work' as keyof typeof CATEGORIES,
    dueDate: getTodayDate(),
    reminderTime: '',
    completed: false,
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description,
        priority: task.priority,
        category: task.category as keyof typeof CATEGORIES,
        dueDate: task.dueDate,
        reminderTime: task.reminderTime || '',
        completed: task.completed,
      });
    }
  }, [task]);

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      return;
    }

    onSubmit({
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      reminderTime: formData.reminderTime || undefined,
    });
  };

  return (
    <div className="form-wrapper">
      <h2 className="form-title">{task ? '编辑任务' : '添加新任务'}</h2>
      
      <div className="form-group">
        <label className="form-label">任务标题 *</label>
        <input
          type="text"
          className="form-input"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="请输入任务标题"
          maxLength={100}
        />
      </div>

      <div className="form-group">
        <label className="form-label">任务描述</label>
        <input
          type="text"
          className="form-input"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          placeholder="请输入任务描述（可选）"
          maxLength={500}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">优先级 *</label>
          <select
            className="form-input"
            value={formData.priority}
            onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
          >
            <option value="high">高优先级</option>
            <option value="medium">中优先级</option>
            <option value="low">低优先级</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">分类 *</label>
          <select
            className="form-input"
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
          >
            {Object.entries(CATEGORIES).map(([key, value]) => (
              <option key={key} value={key}>{value.icon} {value.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">到期日期 *</label>
          <input
            type="date"
            className="form-input"
            value={formData.dueDate}
            onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label className="form-label">提醒时间</label>
          <input
            type="time"
            className="form-input"
            value={formData.reminderTime}
            onChange={(e) => setFormData(prev => ({ ...prev, reminderTime: e.target.value }))}
          />
        </div>
      </div>

      <div className="form-actions">
        <button className="btn-primary" onClick={handleSubmit}>
          {task ? '更新任务' : '添加任务'}
        </button>
        <button className="btn-secondary" onClick={onCancel}>
          取消
        </button>
      </div>
    </div>
  );
};

export default TaskForm;