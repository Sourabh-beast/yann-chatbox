import { io, Socket } from 'socket.io-client';
import type { Message, TypingStatus } from './types';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

class SocketClient {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();

  connect(token: string) {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    this.setupEventHandlers();
    return this.socket;
  }

  private setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.emit('connect', null);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.emit('disconnect', null);
    });

    this.socket.on('error', (error: any) => {
      console.error('Socket error:', error);
      this.emit('error', error);
    });

    this.socket.on('message', (message: Message) => {
      this.emit('message', message);
    });

    this.socket.on('message_ack', (data: any) => {
      this.emit('message_ack', data);
    });

    this.socket.on('message_delivered', (data: any) => {
      this.emit('message_delivered', data);
    });

    this.socket.on('message_read', (data: any) => {
      this.emit('message_read', data);
    });

    this.socket.on('typing', (data: TypingStatus) => {
      this.emit('typing', data);
    });

    this.socket.on('presence', (data: any) => {
      this.emit('presence', data);
    });

    this.socket.on('joined_conversation', (data: any) => {
      this.emit('joined_conversation', data);
    });
  }

  joinConversation(conversationId: string) {
    this.socket?.emit('join_conversation', { conversationId });
  }

  sendMessage(data: {
    conversationId: string;
    tempId: string;
    type: 'text' | 'location';
    text?: string;
    metadata?: any;
  }) {
    this.socket?.emit('message', data);
  }

  markDelivered(messageId: string) {
    this.socket?.emit('message_delivered', { messageId });
  }

  markRead(messageId: string) {
    this.socket?.emit('message_read', { messageId });
  }

  sendTyping(conversationId: string, isTyping: boolean) {
    this.socket?.emit('typing', { conversationId, isTyping });
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: Function) {
    this.listeners.get(event)?.delete(callback);
  }

  private emit(event: string, data: any) {
    this.listeners.get(event)?.forEach((callback) => callback(data));
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.listeners.clear();
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketClient = new SocketClient();