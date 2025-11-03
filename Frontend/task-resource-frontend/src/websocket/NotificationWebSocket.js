// import { useEffect, useContext } from 'react';
// import AuthContext from '../contexts/AuthContext';
// import { api } from '../api/api';

// let ws = null;
// let reconnectAttempts = 0;
// const MAX_RECONNECT = 5;
// const RECONNECT_DELAY = 3000;

// export const useNotificationWebSocket = (onMessage) => {
//   const { token } = useContext(AuthContext);

//   useEffect(() => {
//     if (!token) return;

//     const connect = () => {
//       const wsUrl = `ws://localhost:5140/ws/notifications?access_token=${encodeURIComponent(token)}`;
//       ws = new WebSocket(wsUrl);

//       ws.onopen = () => {
//   reconnectAttempts = 0;
// };

// ws.onmessage = (event) => {
//   try {
//     const data = JSON.parse(event.data);
//     if (data.type === 'unreadCount') {
//       onMessage(data.count);
//     }
//   } catch (e) {
//     console.error('Invalid message', e);
//   }
// };

// ws.onclose = (e) => {
//   if (e.code !== 1000 && reconnectAttempts < 5) {
//     setTimeout(connect, 3000 * ++reconnectAttempts);
//   }
// };

// ws.onerror = (e) => {
//   console.error('WebSocket error', e);
// };
//     };

//     connect();

//     return () => {
//       if (ws) {
//         ws.close(1000, 'Component unmount');
//         ws = null;
//       }
//     };
//   }, [token, onMessage]);
// };