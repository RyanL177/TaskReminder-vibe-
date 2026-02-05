// 生成唯一ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// 格式化日期
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// 格式化时间
export const formatTime = (timeString: string): string => {
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
};

// 计算距离到期时间
export const getDueDateStatus = (dueDate: string): { status: 'overdue' | 'today' | 'upcoming' | 'none'; days: number } => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  
  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return { status: 'overdue', days: Math.abs(diffDays) };
  } else if (diffDays === 0) {
    return { status: 'today', days: 0 };
  } else if (diffDays <= 3) {
    return { status: 'upcoming', days: diffDays };
  } else {
    return { status: 'none', days: diffDays };
  }
};

// 按优先级排序
export const sortTasksByPriority = (tasks: { completed: boolean; priority: 'high' | 'medium' | 'low' }[]) => {
  const priorityOrder: { high: number; medium: number; low: number } = { high: 0, medium: 1, low: 2 };
  return tasks.sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
};

// 验证时间格式
export const isValidTime = (time: string): boolean => {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
};

// 获取今天的日期（YYYY-MM-DD格式）
export const getTodayDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

// 获取未来日期
export const getFutureDate = (days: number): string => {
  const future = new Date();
  future.setDate(future.getDate() + days);
  return future.toISOString().split('T')[0];
};