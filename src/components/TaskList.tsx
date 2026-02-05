import React, { memo, useState } from 'react';
import { Tag, Button, Divider } from 'tdesign-react';
import { EditIcon, DeleteIcon, CheckCircleIcon, CircleFilledIcon, SearchIcon } from 'tdesign-icons-react';
import { Task, CATEGORIES, PRIORITIES } from '../types';
import { formatDate, getDueDateStatus } from '../utils/helpers';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onToggleComplete: (taskId: string) => void;
  onAddTask: () => void;
}

const TaskList: React.FC<TaskListProps> = memo(({ tasks, onEdit, onDelete, onToggleComplete, onAddTask }) => {
  const [filterTab, setFilterTab] = useState<'all' | 'today'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  let filteredTasks = tasks;
  
  if (filterTab === 'today') {
    const today = new Date().toISOString().split('T')[0];
    filteredTasks = filteredTasks.filter(t => t.dueDate === today);
  }
  
  if (searchQuery) {
    filteredTasks = filteredTasks.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }
  
  if (priorityFilter !== 'all') {
    filteredTasks = filteredTasks.filter(t => t.priority === priorityFilter);
  }
  
  if (statusFilter !== 'all') {
    filteredTasks = filteredTasks.filter(t => 
      statusFilter === 'completed' ? t.completed : !t.completed
    );
  }

  const pendingTasks = filteredTasks.filter(task => !task.completed);
  const completedTasks = filteredTasks.filter(task => task.completed);

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <CheckCircleIcon style={{ fontSize: '40px' }} />
        </div>
        <h3>暂无任务</h3>
        <p>点击上方按钮创建任务</p>
        <button className="btn-secondary" onClick={onAddTask} style={{ marginTop: '16px' }}>
          <span>+</span>
          <span>创建任务</span>
        </button>
      </div>
    );
  }

  const TaskItem: React.FC<{ task: Task }> = ({ task }) => {
    const categoryInfo = CATEGORIES[task.category as keyof typeof CATEGORIES] || CATEGORIES.other;
    const priorityInfo = PRIORITIES[task.priority];
    const dueStatus = getDueDateStatus(task.dueDate);

    return (
      <div className="task-item">
        <Button
          variant="text"
          onClick={() => onToggleComplete(task.id)}
          style={{ padding: '4px', marginRight: '12px' }}
        >
          {task.completed ? (
            <CheckCircleIcon style={{ color: '#22c55e', fontSize: '20px' }} />
          ) : (
            <CircleFilledIcon style={{ color: '#d1d5db', fontSize: '20px' }} />
          )}
        </Button>
        
        <div className="task-content">
          <div className={`task-title ${task.completed ? 'completed' : ''}`}>
            {task.title}
          </div>
          <div className="task-meta">
            <span className={`task-tag ${task.priority}`}>
              {priorityInfo.label}
            </span>
            <span>{categoryInfo.icon} {categoryInfo.label}</span>
            <span>{formatDate(task.dueDate)}</span>
            {task.reminderTime && <span>⏰ {task.reminderTime}</span>}
            {dueStatus.status === 'overdue' && <span style={{ color: '#ef4444' }}>逾期 {dueStatus.days} 天</span>}
            {dueStatus.status === 'today' && <span style={{ color: '#f97316' }}>今日到期</span>}
          </div>
        </div>

        <div className="task-actions">
          <button className="task-btn" onClick={() => onEdit(task)}>
            <EditIcon />
          </button>
          <button className="task-btn" onClick={() => onDelete(task.id)} style={{ color: '#ef4444' }}>
            <DeleteIcon />
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* 筛选栏 */}
      <div className="filter-bar">
        <div className="filter-tabs">
          <button 
            className={`filter-tab ${filterTab === 'all' ? 'active' : ''}`}
            onClick={() => setFilterTab('all')}
          >
            <span>📋</span>
            <span>全部</span>
          </button>
          <button 
            className={`filter-tab ${filterTab === 'today' ? 'active' : ''}`}
            onClick={() => setFilterTab('today')}
          >
            <span>⏰</span>
            <span>今日</span>
          </button>
        </div>
        
        <div className="filter-right">
          <div className="search-box">
            <SearchIcon style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input 
              type="text" 
              placeholder="搜索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select 
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">全部优先级</option>
            <option value="high">高优先级</option>
            <option value="medium">中优先级</option>
            <option value="low">低优先级</option>
          </select>
          <select 
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">全部状态</option>
            <option value="pending">待完成</option>
            <option value="completed">已完成</option>
          </select>
        </div>
      </div>

      {/* 任务列表 */}
      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
            没有找到匹配的任务
          </div>
        ) : (
          <>
            {pendingTasks.length > 0 && (
              <>
                {pendingTasks.map(task => (
                  <TaskItem key={task.id} task={task} />
                ))}
              </>
            )}

            {completedTasks.length > 0 && (
              <>
                {pendingTasks.length > 0 && <Divider />}
                {completedTasks.map(task => (
                  <TaskItem key={task.id} task={task} />
                ))}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
});

TaskList.displayName = 'TaskList';

export default TaskList;