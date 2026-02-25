import { useState, useEffect, useRef } from 'react';
import { Bell, X, Check, Briefcase, FileText, AlertTriangle, Clock, Zap } from 'lucide-react';
import { useJobs } from '../../contexts';
import type { Notification, NotificationType } from '../../types';
import { cn } from '../../lib/utils';

const notificationIcons: Record<NotificationType, typeof Bell> = {
  high_match_job: Briefcase,
  low_resume_score: FileText,
  jd_no_alignment: AlertTriangle,
  interview_reminder: Clock,
  inactivity_nudge: Zap,
};

const notificationColors: Record<NotificationType, string> = {
  high_match_job: 'text-blue-600 bg-blue-50',
  low_resume_score: 'text-amber-600 bg-amber-50',
  jd_no_alignment: 'text-red-600 bg-red-50',
  interview_reminder: 'text-purple-600 bg-purple-50',
  inactivity_nudge: 'text-orange-600 bg-orange-50',
};

export function NotificationBell() {
  const { notifications, markNotificationRead, clearNotifications, checkAndGenerateNotifications } = useJobs();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Check for new notifications periodically
  useEffect(() => {
    checkAndGenerateNotifications();
    const interval = setInterval(checkAndGenerateNotifications, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [checkAndGenerateNotifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markNotificationRead(notification.id);
    }
    if (notification.actionLink) {
      window.location.href = notification.actionLink;
    }
    setIsOpen(false);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative rounded-lg p-2 hover:bg-slate-100 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5 text-slate-600" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-96 rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-100 p-4">
            <h3 className="font-semibold text-slate-900">Notifications</h3>
            <div className="flex items-center gap-2">
              {notifications.length > 0 && (
                <button
                  onClick={clearNotifications}
                  className="text-xs text-slate-500 hover:text-slate-700"
                >
                  Clear all
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="rounded p-1 hover:bg-slate-100"
              >
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="mx-auto h-12 w-12 text-slate-200" />
                <p className="mt-3 text-sm text-slate-500">No notifications yet</p>
                <p className="text-xs text-slate-400">
                  We'll notify you about important updates
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map((notification) => {
                  const Icon = notificationIcons[notification.type];
                  return (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={cn(
                        'cursor-pointer p-4 transition-colors hover:bg-slate-50',
                        !notification.read && 'bg-blue-50/50'
                      )}
                    >
                      <div className="flex gap-3">
                        <div className={cn(
                          'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg',
                          notificationColors[notification.type]
                        )}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={cn(
                              'text-sm font-medium',
                              !notification.read ? 'text-slate-900' : 'text-slate-700'
                            )}>
                              {notification.title}
                            </p>
                            {!notification.read && (
                              <span className="h-2 w-2 flex-shrink-0 rounded-full bg-blue-500" />
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-xs text-slate-400">
                              {formatTime(notification.timestamp)}
                            </span>
                            {notification.actionLabel && (
                              <span className="text-xs font-medium text-primary hover:underline">
                                {notification.actionLabel}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {unreadCount > 0 && (
            <div className="border-t border-slate-100 p-3">
              <button
                onClick={() => {
                  notifications.filter(n => !n.read).forEach(n => markNotificationRead(n.id));
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <Check className="h-4 w-4" />
                Mark all as read
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
