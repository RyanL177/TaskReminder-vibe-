export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  dueDate: string;
  reminderTime?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  taskId: string;
  title: string;
  time: string;
  active: boolean;
}

export type TaskCategory = 'work' | 'personal' | 'health' | 'finance' | 'other';

export const CATEGORIES: Record<TaskCategory, { label: string; color: string; icon: string }> = {
  work: { label: '工作', color: 'bg-blue-100 text-blue-800', icon: '💼' },
  personal: { label: '个人', color: 'bg-purple-100 text-purple-800', icon: '👤' },
  health: { label: '健康', color: 'bg-green-100 text-green-800', icon: '🏥' },
  finance: { label: '财务', color: 'bg-orange-100 text-orange-800', icon: '💰' },
  other: { label: '其他', color: 'bg-gray-100 text-gray-800', icon: '📋' },
};

export const PRIORITIES = {
  high: { label: '高', color: 'text-red-600 bg-red-100' },
  medium: { label: '中', color: 'text-yellow-600 bg-yellow-100' },
  low: { label: '低', color: 'text-green-600 bg-green-100' },
};