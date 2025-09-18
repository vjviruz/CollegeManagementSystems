import React from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/auth-context";
import { GraduationCap, Bell, LogOut } from "lucide-react";

interface DashboardHeaderProps {
  title: string;
  user: any;
  isConnected: boolean;
  notificationCount?: number;
}

export default function DashboardHeader({ 
  title, 
  user, 
  isConnected, 
  notificationCount = 0 
}: DashboardHeaderProps) {
  const { logout } = useAuth();

  const getUserInitials = (firstName?: string, lastName?: string) => {
    if (!firstName || !lastName) return 'U';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getAvatarColor = (role?: string) => {
    switch (role) {
      case 'student': return 'bg-primary';
      case 'faculty': return 'bg-accent';
      case 'admin': return 'bg-purple-600';
      default: return 'bg-gray-500';
    }
  };

  return (
    <header className="bg-card border-b border-border shadow-sm" data-testid="dashboard-header">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <GraduationCap className="text-primary text-xl" size={24} />
              <h1 className="text-xl font-semibold">EduCloud</h1>
            </div>
            <span className="text-muted-foreground">|</span>
            <span className="text-sm text-muted-foreground" data-testid="text-portal-title">{title}</span>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Real-time status indicator */}
            <div className="flex items-center space-x-2" data-testid="status-indicator">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 pulse-update' : 'bg-red-500'}`}></div>
              <span className="text-xs text-muted-foreground">
                {isConnected ? 'Live' : 'Disconnected'}
              </span>
            </div>
            
            {/* Notifications */}
            <Button 
              variant="ghost" 
              size="sm" 
              className="relative p-2 hover:bg-muted rounded-lg transition-colors"
              data-testid="button-notifications"
            >
              <Bell className="text-muted-foreground" size={20} />
              {notificationCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 w-4 h-4 text-xs flex items-center justify-center p-0"
                  data-testid="badge-notification-count"
                >
                  {notificationCount}
                </Badge>
              )}
            </Button>

            {/* Profile */}
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium" data-testid="text-user-full-name">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-muted-foreground" data-testid="text-user-department">
                  {user?.department || user?.role}
                </p>
              </div>
              <div className={`w-8 h-8 ${getAvatarColor(user?.role)} rounded-full flex items-center justify-center`}>
                <span className="text-white text-sm font-medium" data-testid="text-user-initials">
                  {getUserInitials(user?.firstName, user?.lastName)}
                </span>
              </div>
              
              {/* Logout Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
                data-testid="button-logout"
              >
                <LogOut className="text-muted-foreground" size={16} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
