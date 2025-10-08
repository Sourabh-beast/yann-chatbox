'use client';

import { useEffect, useRef } from 'react';
import { format, isToday, isYesterday, isSameDay } from 'date-fns';
import type { Message } from '@/lib/types';

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  onMessageVisible: (messageId: string) => void;
}

export default function MessageList({ messages, currentUserId, onMessageVisible }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Set up intersection observer for marking messages as read
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const messageId = entry.target.getAttribute('data-message-id');
            if (messageId) {
              onMessageVisible(messageId);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    return () => {
      observerRef.current?.disconnect();
    };
  }, [onMessageVisible]);

  useEffect(() => {
    // Observe all message elements
    const elements = document.querySelectorAll('[data-message-id]');
    elements.forEach((el) => {
      observerRef.current?.observe(el);
    });

    return () => {
      elements.forEach((el) => {
        observerRef.current?.unobserve(el);
      });
    };
  }, [messages]);

  const formatMessageTime = (date: string) => {
    return format(new Date(date), 'h:mm a');
  };

  const formatDateSeparator = (date: string) => {
    const messageDate = new Date(date);
    if (isToday(messageDate)) return 'Today';
    if (isYesterday(messageDate)) return 'Yesterday';
    return format(messageDate, 'MMMM d, yyyy');
  };

  const shouldShowDateSeparator = (currentMessage: Message, previousMessage?: Message) => {
    if (!previousMessage) return true;
    return !isSameDay(new Date(currentMessage.createdAt), new Date(previousMessage.createdAt));
  };

  const getStatusIcon = (message: Message) => {
    if (message.senderId !== currentUserId) return null;

    switch (message.status) {
      case 'sending':
        return <span className="text-gray-400 text-xs">⏱</span>;
      case 'sent':
        return <span className="text-gray-400 text-xs">✓</span>;
      case 'delivered':
        return <span className="text-gray-500 text-xs">✓✓</span>;
      case 'read':
        return <span className="text-blue-600 text-xs">✓✓</span>;
      default:
        return null;
    }
  };

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-center">
        <div>
          <div className="text-6xl mb-4">💬</div>
          <p className="text-gray-500">No messages yet</p>
          <p className="text-gray-400 text-sm mt-2">Start the conversation!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message, index) => {
        const isOwnMessage = message.senderId === currentUserId;
        const showDateSeparator = shouldShowDateSeparator(message, messages[index - 1]);

        return (
          <div key={message.messageId || message.tempId}>
            {showDateSeparator && (
              <div className="flex justify-center my-4">
                <div className="px-4 py-1 bg-gray-200 rounded-full text-xs text-gray-600">
                  {formatDateSeparator(message.createdAt)}
                </div>
              </div>
            )}

            <div
              className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} message-enter`}
              data-message-id={!isOwnMessage ? message.messageId : undefined}
            >
              <div
                className={`max-w-[70%] rounded-message px-4 py-2 ${
                  isOwnMessage
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-900'
                }`}
              >
                {message.type === 'location' && message.metadata?.location ? (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">📍</span>
                      <span className="font-medium">Location</span>
                    </div>
                    {message.metadata.location.address && (
                      <p className="text-sm opacity-90">
                        {message.metadata.location.address}
                      </p>
                    )}
                    <a
                      href={`https://maps.google.com/?q=${message.metadata.location.latitude},${message.metadata.location.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm underline opacity-90 hover:opacity-100"
                    >
                      View on map
                    </a>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap break-words">{message.text}</p>
                )}

                <div
                  className={`flex items-center justify-end space-x-2 mt-1 text-xs ${
                    isOwnMessage ? 'text-blue-100' : 'text-gray-500'
                  }`}
                >
                  <span>{formatMessageTime(message.createdAt)}</span>
                  {getStatusIcon(message)}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}