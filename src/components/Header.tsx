import React, { useRef, useState, useEffect } from 'react';
import { Badge, MessagePlugin } from 'tdesign-react';
import { CheckIcon, DownloadIcon, UploadIcon, TeaIcon, DeleteIcon } from 'tdesign-icons-react';
import { exportData, importData, clearAllData, generateTestData } from '../utils/dataExport';

interface HeaderProps {
  activeTab: 'tasks' | 'reminders';
  onTabChange: (tab: 'tasks' | 'reminders') => void;
  onAddTask: () => void;
  onDataChange: (tasks: any[], reminders: any[]) => void;
  pendingCount: number;
}

const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange, onAddTask, onDataChange, pendingCount }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExport = () => {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    exportData(tasks, reminders);
    MessagePlugin.success('数据导出成功');
    setDropdownOpen(false);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    importData(file)
      .then(({ tasks, reminders }) => {
        onDataChange(tasks, reminders);
        MessagePlugin.success('数据导入成功');
      })
      .catch((error) => {
        MessagePlugin.error(`导入失败: ${error.message}`);
      })
      .finally(() => {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      });
    setDropdownOpen(false);
  };

  const handleTestData = () => {
    const { tasks, reminders } = generateTestData();
    onDataChange(tasks, reminders);
    MessagePlugin.success('测试数据已加载');
    setDropdownOpen(false);
  };

  const handleClearData = () => {
    const { tasks, reminders } = clearAllData();
    onDataChange(tasks, reminders);
    MessagePlugin.success('数据已清除');
    setDropdownOpen(false);
  };

  return (
    <header className="top-header">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImport}
        accept=".json"
        style={{ display: 'none' }}
      />
      
      <div className="header-brand">
        <div className="brand-icon">
          <CheckIcon />
        </div>
        <div className="brand-text">
          <h1>任务提醒</h1>
          <p>云端同步 · 多端共享</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="status-badge">
          <span className="status-dot"></span>
          <span>云端已连接</span>
        </div>
        
        <div ref={dropdownRef} style={{ position: 'relative' }}>
          <button 
            className="btn-secondary" 
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <span>数据管理</span>
            <span style={{ 
              display: 'inline-block',
              marginLeft: '6px',
              transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s'
            }}>▼</span>
          </button>
          
          {dropdownOpen && (
            <div className="dropdown-menu" style={{ 
              position: 'absolute', 
              top: 'calc(100% + 8px)', 
              right: 0,
              zIndex: 1000
            }}>
              <button className="dropdown-item" onClick={handleExport}>
                <DownloadIcon style={{ fontSize: '16px' }} />
                <span>导出数据</span>
              </button>
              <button className="dropdown-item" onClick={() => {
                fileInputRef.current?.click();
                setDropdownOpen(false);
              }}>
                <UploadIcon style={{ fontSize: '16px' }} />
                <span>导入数据</span>
              </button>
              <button className="dropdown-item" onClick={handleTestData}>
                <TeaIcon style={{ fontSize: '16px' }} />
                <span>加载测试数据</span>
              </button>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item danger" onClick={handleClearData}>
                <DeleteIcon style={{ fontSize: '16px' }} />
                <span>清除所有数据</span>
              </button>
            </div>
          )}
        </div>
        
        <button className="btn-primary" onClick={onAddTask}>
          <span>+</span>
          <span>新建任务</span>
          {pendingCount > 0 && (
            <Badge count={pendingCount} size="small" style={{ marginLeft: '4px' }} />
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
