import { NavLink, Outlet } from 'react-router-dom';
import { useContext, useState, useEffect, useRef } from 'react';
import AuthContext from '../contexts/AuthContext';
import { Home, FolderKanban, CheckSquare, Package, Bell, Menu, X, User, Star, UserCircle } from 'lucide-react';
import NotificationBadge from '../components/NotificationBadge';

export default function ManagerLayout() {
  const { logout, user } = useContext(AuthContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // Close sidebar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isSidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        // Check if click is not on the hamburger button
        const hamburgerButton = document.querySelector('.hamburger-button');
        if (hamburgerButton && !hamburgerButton.contains(event.target)) {
          closeSidebar();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSidebarOpen]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen relative">
      {/* Hamburger Button for Mobile */}
      <button
        className="hamburger-button md:hidden fixed top-4 left-4 z-50 p-2 text-white bg-gray-800 rounded-md hover:bg-gray-700 transition-colors duration-200"
        onClick={toggleSidebar}
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay when sidebar is open on mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={closeSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`w-64 bg-gradient-to-b from-gray-800 to-gray-900 text-white h-screen flex flex-col transform transition-transform duration-300 fixed md:sticky top-0 z-40 shadow-lg ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <img 
              src="https://www.kindpng.com/picc/m/722-7221920_placeholder-profile-image-placeholder-png-transparent-png.png" 
              alt="Profile" 
              className="w-10 h-10 rounded-full"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'%3E%3C/path%3E%3Ccircle cx='12' cy='7' r='4'%3E%3C/circle%3E%3C/svg%3E";
              }}
            />
            <div>
              <p className="font-medium text-sm">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-400">Manager</p>
            </div>
          </div>
        </div>
        <nav className="p-6 flex-1">
          <ul className="space-y-2">
            <li>
              <NavLink
                to="/manager"
                end
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md hover:bg-gray-700 hover:text-white transition-colors duration-200 group ${
                    isActive ? 'bg-gray-700 text-white' : ''
                  }`
                }
              >
                <Home size={18} className="group-hover:scale-110 transition-transform duration-200" />
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/manager/projects"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md hover:bg-gray-700 hover:text-white transition-colors duration-200 group ${
                    isActive ? 'bg-gray-700 text-white' : ''
                  }`
                }
              >
                <FolderKanban size={18} className="group-hover:scale-110 transition-transform duration-200" />
                Projects
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/manager/tasks"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md hover:bg-gray-700 hover:text-white transition-colors duration-200 group ${
                    isActive ? 'bg-gray-700 text-white' : ''
                  }`
                }
              >
                <CheckSquare size={18} className="group-hover:scale-110 transition-transform duration-200" />
                Tasks
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/manager/resources"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md hover:bg-gray-700 hover:text-white transition-colors duration-200 group ${
                    isActive ? 'bg-gray-700 text-white' : ''
                  }`
                }
              >
                <Package size={18} className="group-hover:scale-110 transition-transform duration-200" />
                Resources
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/manager/notifications"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md hover:bg-gray-700 hover:text-white transition-colors duration-200 group ${
                    isActive ? 'bg-gray-700 text-white' : ''
                  }`
                }
              >
                <NotificationBadge />
                Notifications
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/manager/rate"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md hover:bg-gray-700 hover:text-white transition-colors duration-200 group ${
                    isActive ? 'bg-gray-700 text-white' : ''
                  }`
                }
              >
                <Star size={18} className="group-hover:scale-110 transition-transform duration-200" />
                Rate Tasks
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/manager/profile"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md hover:bg-gray-700 hover:text-white transition-colors duration-200 group ${
                    isActive ? 'bg-gray-700 text-white' : ''
                  }`
                }
              >
                <UserCircle size={18} className="group-hover:scale-110 transition-transform duration-200" />
                Profile
              </NavLink>
            </li>
          </ul>
        </nav>
        <div className="p-6 space-y-2">
          {/* Close Button - Mobile Only */}
          <button
            onClick={closeSidebar}
            className="md:hidden w-full block px-4 py-2 text-sm font-medium text-white bg-gray-700 rounded-md hover:bg-gray-600 transition-colors duration-200"
          >
            Close
          </button>
          <button
            onClick={logout}
            className="w-full block px-4 py-2 text-sm font-medium text-white bg-red-400 rounded-md hover:bg-red-500 transition-colors duration-200"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 pt-16 md:pt-6 bg-transparent w-full md:w-auto">
        <Outlet />
      </main>
    </div>
  );
}