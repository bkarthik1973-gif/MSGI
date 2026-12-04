import React from 'react';
import { Bell, CheckCheck, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationsDrawer: React.FC = () => {
  const {
    notifications,
    notificationsOpen,
    setNotificationsOpen,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    navigateTo,
  } = useApp();

  if (!notificationsOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      onClick={() => setNotificationsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-[#0B1F3A]">Notifications</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {unreadCount} unread · {notifications.length} total
            </p>
          </div>
          <div className="flex items-center gap-1">
            {notifications.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="min-h-[36px] px-2.5 text-xs font-medium text-[#0D9488] hover:bg-slate-100 rounded-lg flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark read</span>
                </button>
                <button
                  type="button"
                  onClick={clearNotifications}
                  className="min-h-[36px] px-2.5 text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-lg flex items-center gap-1"
                  aria-label="Clear notifications"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setNotificationsOpen(false)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              aria-label="Close notifications"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Bell className="w-6 h-6" />
              </div>
              <p className="font-display font-semibold text-sm text-slate-900">All caught up</p>
              <p className="text-xs text-slate-500 mt-1">
                New connection requests, mentorship updates, and matching opportunities appear here.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  markNotificationRead(item.id);
                  if (item.targetNav) {
                    navigateTo(item.targetNav.tab, item.targetNav.subView);
                    setNotificationsOpen(false);
                  }
                }}
                className={`w-full text-left px-5 py-4 transition-colors hover:bg-slate-50 flex items-start gap-3 ${
                  !item.read ? 'bg-[#0D9488]/[0.04]' : 'bg-white'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                    !item.read ? 'bg-[#0D9488]' : 'bg-transparent'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0B1F3A] truncate">{item.title}</p>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.body}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
