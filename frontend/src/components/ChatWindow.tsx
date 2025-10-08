'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { socketClient } from '@/lib/socket';
import { api } from '@/lib/api';
import type { Message, Conversation, TypingStatus, User } from '@/lib/types';
import Header from './Header';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import QuickReplies from './QuickReplies';
import TypingIndicator from './TypingIndicator';

interface ChatWindowProps {
  conversationId: string;
  currentUser: User;
}

export default function ChatWindow({ conversationId, currentUser }: ChatWindowProps) {
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const messagesReadRef = useRef<Set<string>>(new Set());

  const otherParticipant = conversation?.participants.find(
    (p) => p.userId !== currentUser.userId
  );

  // Load conversation and messages
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [convData, messagesData] = await Promise.all([
          api.getConversation(conversationId),
          api.getMessages(conversationId, 50),
        ]);

        setConversation(convData);
        setMessages(messagesData.messages);
      } catch (err: any) {
        setError(err.message || 'Failed to load conversation');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [conversationId]);

  // Setup Socket.IO
  useEffect(() => {
    const token = api.getToken();
    if (!token) return;

    socketClient.connect(token);

    const handleConnect = () => {
      console.log('Connected to chat');
      setIsConnected(true);
      socketClient.joinConversation(conversationId);
    };

    const handleDisconnect = () => {
      console.log('Disconnected from chat');
      setIsConnected(false);
    };

    const handleMessage = (message: Message) => {
      setMessages((prev) => {
        // Check if message already exists
        const exists = prev.some(
          (m) => m.messageId === message.messageId || m.tempId === message.tempId
        );
        if (exists) return prev;
        return [...prev, message];
      });

      // Mark as delivered if not our message
      if (message.senderId !== currentUser.userId) {
        socketClient.markDelivered(message.messageId);
      }
    };

    const handleMessageAck = (data: { tempId: string; messageId: string; createdAt: string }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.tempId === data.tempId
            ? { ...msg, messageId: data.messageId, status: 'sent', createdAt: data.createdAt }
            : msg
        )
      );
    };

    const handleMessageDelivered = (data: { messageId: string; deliveredAt: string }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.messageId === data.messageId
            ? { ...msg, status: 'delivered', deliveredAt: data.deliveredAt }
            : msg
        )
      );
    };

    const handleMessageRead = (data: { messageId: string; readAt: string }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.messageId === data.messageId
            ? { ...msg, status: 'read', readAt: data.readAt }
            : msg
        )
      );
    };

    const handleTyping = (data: TypingStatus) => {
      if (data.userId !== currentUser.userId) {
        setIsTyping(data.isTyping);
        if (data.isTyping) {
          setTypingUser(otherParticipant?.name || 'User');
        }
      }
    };

    const handlePresence = (data: { userId: string; status: string }) => {
      if (data.userId === otherParticipant?.userId) {
        setIsOnline(data.status === 'online');
      }
    };

    socketClient.on('connect', handleConnect);
    socketClient.on('disconnect', handleDisconnect);
    socketClient.on('message', handleMessage);
    socketClient.on('message_ack', handleMessageAck);
    socketClient.on('message_delivered', handleMessageDelivered);
    socketClient.on('message_read', handleMessageRead);
    socketClient.on('typing', handleTyping);
    socketClient.on('presence', handlePresence);

    return () => {
      socketClient.off('connect', handleConnect);
      socketClient.off('disconnect', handleDisconnect);
      socketClient.off('message', handleMessage);
      socketClient.off('message_ack', handleMessageAck);
      socketClient.off('message_delivered', handleMessageDelivered);
      socketClient.off('message_read', handleMessageRead);
      socketClient.off('typing', handleTyping);
      socketClient.off('presence', handlePresence);
    };
  }, [conversationId, currentUser.userId, otherParticipant]);

  const handleSendMessage = useCallback(
    (text: string, isQuickReply = false) => {
      const tempId = `temp_${Date.now()}_${Math.random()}`;
      
      const tempMessage: Message = {
        messageId: tempId,
        conversationId,
        senderId: currentUser.userId,
        senderRole: currentUser.role,
        type: 'text',
        text,
        status: 'sending',
        createdAt: new Date().toISOString(),
        tempId,
        metadata: { quickReply: isQuickReply },
      };

      // Add optimistically
      setMessages((prev) => [...prev, tempMessage]);

      // Send via socket
      socketClient.sendMessage({
        conversationId,
        tempId,
        type: 'text',
        text,
        metadata: { quickReply: isQuickReply },
      });
    },
    [conversationId, currentUser]
  );

  const handleTyping = useCallback(
    (isTyping: boolean) => {
      socketClient.sendTyping(conversationId, isTyping);
    },
    [conversationId]
  );

  const handleMessageVisible = useCallback(
    (messageId: string) => {
      // Only mark messages from other user as read
      const message = messages.find((m) => m.messageId === messageId);
      if (
        message &&
        message.senderId !== currentUser.userId &&
        message.status !== 'read' &&
        !messagesReadRef.current.has(messageId)
      ) {
        messagesReadRef.current.add(messageId);
        socketClient.markRead(messageId);
      }
    },
    [messages, currentUser.userId]
  );

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header
        participant={otherParticipant || null}
        isOnline={isOnline}
        rideDetails={conversation?.rideDetails}
      />

      {!isConnected && (
        <div className="px-4 py-2 bg-yellow-50 border-b border-yellow-200 text-sm text-yellow-800 text-center">
          Connecting to chat...
        </div>
      )}

      <MessageList
        messages={messages}
        currentUserId={currentUser.userId}
        onMessageVisible={handleMessageVisible}
      />

      {isTyping && typingUser && <TypingIndicator userName={typingUser} />}

      <QuickReplies
        role={currentUser.role}
        onSelect={(text) => handleSendMessage(text, true)}
      />

      <MessageInput
        onSend={handleSendMessage}
        onTyping={handleTyping}
        disabled={!isConnected}
      />
    </div>
  );
}