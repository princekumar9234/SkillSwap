import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { SERVER_ORIGIN } from '../utils/formatters';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { token, user, setUnreadNotifications, setUnreadMessages } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token || !user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return undefined;
    }

    const client = io(SERVER_ORIGIN, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    client.on('notification:new', (notification) => {
      setUnreadNotifications((prev) => prev + 1);
      if (notification?.type !== 'new_message') {
        toast(notification?.message || 'New SkillSwap notification', {
          icon: '🔔',
        });
      }
    });

    client.on('message:new', (message) => {
      if (String(message?.receiver?._id || message?.receiver) === String(user._id)) {
        setUnreadMessages((prev) => prev + 1);
      }
    });

    setSocket(client);

    return () => {
      client.disconnect();
    };
  }, [token, user?._id]);

  return <SocketContext.Provider value={{ socket }}>{children}</SocketContext.Provider>;
};

export const useSocket = () => useContext(SocketContext);
