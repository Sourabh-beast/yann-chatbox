'use client';

interface QuickRepliesProps {
  role: 'driver' | 'passenger';
  onSelect: (text: string) => void;
}

const QUICK_REPLIES = {
  driver: [
    "On my way",
    "Reached — waiting",
    "Stuck in traffic, 3 mins",
    "Where exactly?"
  ],
  passenger: [
    "Where are you?",
    "I'm outside",
    "Come to Gate 2",
    "Please wait 2 mins"
  ]
};

export default function QuickReplies({ role, onSelect }: QuickRepliesProps) {
  const replies = QUICK_REPLIES[role];

  return (
    <div className="px-4 py-2 border-t border-gray-100 bg-gray-50">
      <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-hide">
        {replies.map((reply, index) => (
          <button
            key={index}
            onClick={() => onSelect(reply)}
            className="flex-shrink-0 px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded-full hover:bg-gray-100 hover:border-gray-400 transition-colors duration-150 whitespace-nowrap"
          >
            {reply}
          </button>
        ))}
      </div>
    </div>
  );
}