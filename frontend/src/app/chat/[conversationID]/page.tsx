'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import ChatWindow from '@/components/ChatWindow';
import type { User } from '@/lib/types';

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params.conversationId as string;
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check authentication
    const token = api.getToken();
    if (!token) {
      router.push('/');
      return;
    }

    // Decode token to get user info (in production, fetch from API)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setCurrentUser({
        userId: payload.userId,
        name: payload.userId === 'driver_001' ? 'John Driver' : 'Jane Passenger',
        role: payload.role,
      });
    } catch (err) {
      router.push('/');
      return;
    }

    setLoading(false);
  }, [router]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return <ChatWindow conversationId={conversationId} currentUser={currentUser} />;
}