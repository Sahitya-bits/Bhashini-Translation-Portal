import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ChangePasswordModal from './ChangePasswordModal';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="bg-white border-b border-navy-100">
      <div className="h-1 w-full bg-gradient-to-r from-saffron-500 via-white to-indiagreen-500" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded bg-navy-700 text-white flex items-center justify-center font-semibold text-sm">
            B
          </div>
          <div className="leading-tight">
            <p className="font-semibold text-navy-800 text-sm sm:text-base">Bhashini Translation Portal</p>
            <p className="text-xs text-navy-400">Language Expert Review Interface</p>
          </div>
        </Link>

        {user && (
          <div className="flex items-center gap-4">
            <nav className="hidden sm:flex items-center gap-1 text-sm">
              {user.role === 'admin' ? (
                <>
                  <Link to="/admin/tasks" className="px-3 py-1.5 rounded-md text-navy-600 hover:bg-navy-50 font-medium">
                    Assign Tasks
                  </Link>
                  <Link to="/admin" className="px-3 py-1.5 rounded-md text-navy-600 hover:bg-navy-50 font-medium">
                    Admin Panel
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/" className="px-3 py-1.5 rounded-md text-navy-600 hover:bg-navy-50 font-medium">
                    My Tasks
                  </Link>
                  <Link to="/workspace" className="px-3 py-1.5 rounded-md text-navy-600 hover:bg-navy-50 font-medium">
                    Workspace
                  </Link>
                </>
              )}
            </nav>
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-sm font-medium text-navy-800">{user.name}</p>
              <p className="text-xs text-navy-400">
                {user.role === 'admin' ? 'Administrator' : user.folderName}
              </p>
            </div>
            <button
              onClick={() => setShowPasswordModal(true)}
              className="text-sm font-medium px-3 py-1.5 rounded-md border border-navy-200 text-navy-600 hover:bg-navy-50"
            >
              Change password
            </button>
            <button
              onClick={handleLogout}
              className="text-sm font-medium px-3 py-1.5 rounded-md border border-navy-200 text-navy-600 hover:bg-navy-50"
            >
              Sign out
            </button>
          </div>
        )}
      </div>

      {showPasswordModal && <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />}
    </header>
  );
}
