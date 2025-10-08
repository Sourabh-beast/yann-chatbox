# Ride Chat Frontend

Next.js-based chat interface for driver-passenger real-time messaging.

## Features

- Real-time messaging with Socket.IO
- Typing indicators
- Read/delivered receipts
- Quick reply buttons
- Responsive design (mobile + desktop)
- Message history with pagination
- Online/offline presence

## Setup

### Install Dependencies

```bash
npm install
```

### Configure Environment

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

### Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

## Usage

### Demo Users

Two demo accounts are available:

1. **Driver** - John Driver (driver_001)
2. **Passenger** - Jane Passenger (passenger_001)

### Testing

1. Open http://localhost:3000
2. Click "Login as Driver" or "Login as Passenger"
3. Open second tab in incognito mode
4. Login as the other user
5. Start chatting!

## Embedding in Mobile Apps

This chat UI can be embedded in mobile apps via WebView or you can use the backend APIs directly with native UI.

### WebView Integration

```swift
// iOS Example
let webView = WKWebView()
let url = URL(string: "https://chat.yourdomain.com?token=\(chatToken)&conversationId=\(convId)")!
webView.load(URLRequest(url: url))
```

### Native Integration

Use the Socket.IO client libraries directly. See `/docs/mobile-integration.md` in the backend.

## Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Login/home page
│   └── chat/[id]/page.tsx  # Chat screen
├── components/
│   ├── ChatWindow.tsx      # Main chat container
│   ├── MessageList.tsx     # Message display
│   ├── MessageInput.tsx    # Input area
│   ├── QuickReplies.tsx    # Quick reply buttons
│   ├── TypingIndicator.tsx # Typing status
│   └── Header.tsx          # Chat header
├── lib/
│   ├── socket.ts           # Socket.IO client
│   ├── api.ts              # REST API client
│   └── types.ts            # TypeScript types
└── styles/
    └── globals.css         # Global styles
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NEXT_PUBLIC_API_URL | Backend REST API URL | http://localhost:3001 |
| NEXT_PUBLIC_WS_URL | WebSocket URL | http://localhost:3001 |

## Customization

### Colors

Edit `tailwind.config.js` to change the color scheme:

```js
theme: {
  extend: {
    colors: {
      primary: {
        // Your brand colors
      }
    }
  }
}
```

### Quick Replies

Edit quick replies in `src/components/QuickReplies.tsx`:

```typescript
const QUICK_REPLIES = {
  driver: ["On my way", "Arrived", "Running late"],
  passenger: ["Where are you?", "I'm ready", "Please wait"]
};
```

## Troubleshooting

**WebSocket not connecting:**
- Check `NEXT_PUBLIC_WS_URL` is correct
- Ensure backend is running
- Check browser console for errors

**Messages not showing:**
- Verify you've joined a conversation
- Check network tab for API responses
- Ensure conversation exists in backend

## License

MIT