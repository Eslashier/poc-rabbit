export const MESSAGE_PATTERNS = {
  USER_MESSAGE: 'user.message',
  NOTIFICATION: 'notification.send',
  TASK_CREATED: 'task.created',
  SYSTEM_EVENT: 'system.event',
} as const;

export type MessagePattern = typeof MESSAGE_PATTERNS[keyof typeof MESSAGE_PATTERNS];