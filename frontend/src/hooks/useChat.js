import { useCallback, useEffect, useRef, useState } from 'react';
import { useSocket } from './useSocket';
import { getRoomMessages } from '../services/roomService';

/**
 * Manages chat history + real-time messages + typing indicators for a room.
 */
export const useChat = (roomCode) => {
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]); // [{ userId, name }]
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState(null);
  const typingTimeoutRef = useRef(null);

  // Load persisted chat history once when entering the room
  useEffect(() => {
    if (!roomCode) return;
    let cancelled = false;

    const loadHistory = async () => {
      setIsLoadingHistory(true);
      setHistoryError(null);
      try {
        const history = await getRoomMessages(roomCode);
        if (!cancelled) setMessages(history);
      } catch (error) {
        if (!cancelled) setHistoryError('Could not load chat history');
      } finally {
        if (!cancelled) setIsLoadingHistory(false);
      }
    };

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [roomCode]);

  // Listen for real-time messages and typing events
  useEffect(() => {
    if (!socket) return undefined;

    const handleMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    const handleTyping = ({ userId, name, isTyping }) => {
      setTypingUsers((prev) => {
        if (isTyping) {
          if (prev.some((u) => u.userId === userId)) return prev;
          return [...prev, { userId, name }];
        }
        return prev.filter((u) => u.userId !== userId);
      });
    };

    socket.on('chat:message', handleMessage);
    socket.on('chat:typing', handleTyping);

    return () => {
      socket.off('chat:message', handleMessage);
      socket.off('chat:typing', handleTyping);
    };
  }, [socket]);

  const sendMessage = useCallback(
    (text) => {
      if (!socket || !text?.trim()) return;
      socket.emit('chat:message', { roomCode, text: text.trim() }, (response) => {
        if (!response?.success) {
          console.error('Failed to send message:', response?.message);
        }
      });
      socket.emit('chat:typing', { roomCode, isTyping: false });
    },
    [socket, roomCode]
  );

  const notifyTyping = useCallback(
    (isTyping) => {
      if (!socket) return;
      socket.emit('chat:typing', { roomCode, isTyping });

      if (isTyping) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
          socket.emit('chat:typing', { roomCode, isTyping: false });
        }, 2000);
      }
    },
    [socket, roomCode]
  );

  return { messages, typingUsers, isLoadingHistory, historyError, sendMessage, notifyTyping };
};
