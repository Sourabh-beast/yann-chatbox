'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (userId: string, role: 'driver' | 'passenger', name: string) => {
    setLoading(true);
    setError('');

    try {
      await api.login(userId, role, name);
      
      // Navigate to demo conversation
      router.push('/chat/conv_demo_001');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Ride Chat</h1>
          <p className="text-gray-600">Real-time messaging demo</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <button
            onClick={() => handleLogin('driver_001', 'driver', 'John Driver')}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-4 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center space-x-3"
          >
            <span className="text-2xl">🚗</span>
            <span>Login as Driver</span>
          </button>

          <button
            onClick={() => handleLogin('passenger_001', 'passenger', 'Jane Passenger')}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-4 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center space-x-3"
          >
            <span className="text-2xl">👤</span>
            <span>Login as Passenger</span>
          </button>
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">Demo Instructions:</h3>
          <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
            <li>Open this page in two browser tabs</li>
            <li>Login as Driver in one tab</li>
            <li>Login as Passenger in another (use incognito)</li>
            <li>Start chatting in real-time!</li>
          </ol>
        </div>

        <div className="mt-6 text-center text-xs text-gray-500">
          <p>Backend must be running on port 3001</p>
        </div>
      </div>
    </main>
  );
}