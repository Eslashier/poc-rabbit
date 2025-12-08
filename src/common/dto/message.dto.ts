export class SendMessageDto {
  message: string;
  timestamp?: Date;
  userId?: string;
  metadata?: Record<string, any>;
}

export class MessageResponseDto {
  id: string;
  status: 'sent' | 'processed' | 'failed' | 'queued';
  message: string;
  timestamp: Date;
}