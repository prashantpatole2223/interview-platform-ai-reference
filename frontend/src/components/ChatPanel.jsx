import { useEffect, useRef, useState } from 'react';

const formatTime = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const ChatPanel = ({ messages, typingUsers, currentUserId, isLoading, onSend, onTyping }) => {
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft);
    setDraft('');
  };

  const handleChange = (e) => {
    setDraft(e.target.value);
    onTyping(e.target.value.length > 0);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto thin-scrollbar p-4">
        {isLoading ? (
          <p className="text-center text-sm text-slate-400">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-slate-400">No messages yet. Say hello!</p>
        ) : (
          messages.map((msg) => {
            const isOwn = (msg.sender?._id || msg.sender) === currentUserId;
            return (
              <div key={msg._id} className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                    isOwn ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {!isOwn && (
                    <p className="mb-0.5 text-xs font-semibold text-primary-600">{msg.sender?.name}</p>
                  )}
                  <p className="break-words">{msg.text}</p>
                </div>
                <span className="mt-1 text-[11px] text-slate-400">{formatTime(msg.createdAt)}</span>
              </div>
            );
          })
        )}

        {typingUsers.length > 0 && (
          <div className="flex items-center gap-1 pl-1 text-xs text-slate-400">
            <span>{typingUsers.map((u) => u.name).join(', ')} typing</span>
            <span className="typing-dot">.</span>
            <span className="typing-dot" style={{ animationDelay: '0.2s' }}>.</span>
            <span className="typing-dot" style={{ animationDelay: '0.4s' }}>.</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-slate-200 p-3">
        <input
          type="text"
          value={draft}
          onChange={handleChange}
          placeholder="Type a message..."
          className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-600 text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-slate-200"
          aria-label="Send message"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;
