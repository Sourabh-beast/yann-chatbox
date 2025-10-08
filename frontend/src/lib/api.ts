const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('chat_token', token);
    }
  }

  getToken(): string | null {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem('chat_token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('chat_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async login(userId: string, role: 'driver' | 'passenger', name: string) {
    const data = await this.request<{ token: string; userId: string; role: string }>(
      '/api/auth/token',
      {
        method: 'POST',
        body: JSON.stringify({ userId, role, name }),
      }
    );
    this.setToken(data.token);
    return data;
  }

  async getConversation(conversationId: string) {
    return this.request<Conversation>(`/api/conversations/${conversationId}`);
  }

  async getMessages(conversationId: string, limit = 30, before?: string) {
    const params = new URLSearchParams({ limit: limit.toString() });
    if (before) params.append('before', before);
    
    return this.request<{
      messages: Message[];
      hasMore: boolean;
      oldestMessageId?: string;
    }>(`/api/conversations/${conversationId}/messages?${params}`);
  }

  async getUserConversations() {
    return this.request<{ conversations: Conversation[]; total: number }>(
      '/api/conversations'
    );
  }
}

export const api = new ApiClient();