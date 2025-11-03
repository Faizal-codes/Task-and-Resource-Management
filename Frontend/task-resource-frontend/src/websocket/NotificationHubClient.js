import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { useEffect, useContext, useRef } from 'react';
import AuthContext from '../contexts/AuthContext';

export const useNotificationHub = (onUnreadCount) => {
  const { token } = useContext(AuthContext);
  const connectionRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const connection = new HubConnectionBuilder()
      .withUrl('http://localhost:5140/ws/notifications', {
        accessTokenFactory: () => token,
      })
      // .configureLogging(LogLevel.Information)
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .build();

    connectionRef.current = connection;

    connection.on('unreadCount', (count) => {
      onUnreadCount(count);
    });

    connection.start()
      .then(() => {
        let a;
      })
      .catch(err => {
        console.error('SignalR connection failed:', err);
      });

    return () => {
      connection.stop();
    };
  }, [token, onUnreadCount]);
};