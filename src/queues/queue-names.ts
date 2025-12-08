export const QUEUE_NAMES = {
  MESSAGES: 'messages',
  NOTIFICATIONS: 'notifications',
  TASKS: 'tasks',
  SYSTEM_EVENTS: 'system-events',
} as const;

export type QueueName = typeof QUEUE_NAMES[keyof typeof QUEUE_NAMES];
