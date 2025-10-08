export interface User {
  userId: string;
  name: string;
  role: 'driver' | 'passenger';
  avatar?: string;
}

export interface Participant {
  userId: string;
  role: 'driver' | 'passenger';
  name: string;
  avatar?: string;
}

export interface Message {
  messageId: string;
  conversationId: string;
  senderId: string;
  senderRole: 'driver' | 'passenger';
  type: 'text' | 'location' | 'system';
  text: string;
  metadata?: {
    location?: {
      latitude: number;
      longitude: number;
      address?: string;
    };
    quickReply?: boolean;
  };
  status: 'sending' | 'sent' | 'delivered' | 'read';
  createdAt: string;
  deliveredAt?: string;
  readAt?: string;
  tempId?: string;
}

export interface Conversation {
  conversationId: string;
  participants: Participant[];
  rideDetails?: {
    rideId: string;
    pickupLocation?: string;
    dropoffLocation?: string;
    estimatedArrival?: string;
  };
  lastMessage?: {
    text: string;
    senderId: string;
    createdAt: string;
  };
  unreadCount?: number;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface TypingStatus {
  userId: string;
  userRole: 'driver' | 'passenger';
  isTyping: boolean;
}
