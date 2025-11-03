import { useEffect, useState, useContext } from 'react';
import AuthContext from '../contexts/AuthContext';
import { api } from '../api/api';
import { Bell } from 'lucide-react';
import { useNotificationHub } from '../websocket/NotificationHubClient'; // NEW

function NotificationBadge() {
  const { token } = useContext(AuthContext);
  const [unreadCount, setUnreadCount] = useState(0);

  // Polling (kept as fallback)
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await api.get('/notifications/unread-count', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUnreadCount(res.data.count || 0);
      } catch (err) {
        console.error('Polling error:', err);
      }
    };

    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [token]);

  // REAL-TIME
  useNotificationHub((count) => {
    setUnreadCount(count);
  });

  return (
    <div className="relative">
      <Bell size={18} className="group-hover:scale-110 transition-transform duration-200" />
      {unreadCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </div>
  );
}

export default NotificationBadge;