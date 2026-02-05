import React from 'react';
import { Task } from '../types';

interface StatisticsPanelProps {
  tasks: Task[];
}

const StatisticsPanel: React.FC<StatisticsPanelProps> = ({ tasks }) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  return (
    <div className="stats-row">
      <div className="stat-box">
        <div className="stat-icon blue">📋</div>
        <div className="stat-info">
          <h3>{totalTasks}</h3>
          <p>全部任务</p>
        </div>
      </div>

      <div className="stat-box">
        <div className="stat-icon orange">⏰</div>
        <div className="stat-info">
          <h3>{pendingTasks}</h3>
          <p>待完成</p>
        </div>
      </div>

      <div className="stat-box">
        <div className="stat-icon green">✓</div>
        <div className="stat-info">
          <h3>{completedTasks}</h3>
          <p>已完成</p>
        </div>
      </div>

      <div className="stat-box">
        <div className="stat-icon red">🔥</div>
        <div className="stat-info">
          <h3>{tasks.filter(t => t.priority === 'high' && !t.completed).length}</h3>
          <p>高优先级</p>
        </div>
      </div>
    </div>
  );
};

export default StatisticsPanel;