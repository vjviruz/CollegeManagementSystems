import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useWebSocket } from "@/contexts/websocket-context";
import DashboardHeader from "@/components/dashboard-header";
import SidebarNav from "@/components/sidebar-nav";
import { Users, Book, Server, HardDrive, Download, UserPlus, TriangleAlert, CheckCircle, Info } from "lucide-react";

const adminNavItems = [
  { href: '#', label: 'Dashboard', icon: 'home', active: true },
  { href: '#', label: 'User Management', icon: 'users' },
  { href: '#', label: 'Departments', icon: 'building' },
  { href: '#', label: 'Course Management', icon: 'book' },
  { href: '#', label: 'Analytics', icon: 'chart-bar' },
  { href: '#', label: 'System Settings', icon: 'cogs' },
  { href: '#', label: 'Security', icon: 'shield' }
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { isConnected } = useWebSocket();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/dashboard/admin'],
    enabled: !!user
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = (dashboardData as any)?.stats || {
    totalUsers: 0,
    totalStudents: 0,
    totalFaculty: 0,
    activeCourses: 0,
    totalAssignments: 0,
    systemUptime: 0,
    storageUsed: 0
  };

  const recentActivity = [
    {
      user: { name: 'John Doe', role: 'Student', avatar: 'JD' },
      action: 'Assignment Submission',
      time: '2 minutes ago',
      status: 'success'
    },
    {
      user: { name: 'Dr. Sarah Johnson', role: 'Faculty', avatar: 'SJ' },
      action: 'Course Material Upload',
      time: '5 minutes ago',
      status: 'success'
    },
    {
      user: { name: 'Mike Roberts', role: 'Student', avatar: 'MR' },
      action: 'Failed Login Attempt',
      time: '8 minutes ago',
      status: 'failed'
    }
  ];

  const systemAlerts = [
    {
      type: 'warning',
      title: 'High Storage Usage',
      description: 'Database storage at 68% capacity',
      time: '15 minutes ago',
      icon: TriangleAlert,
      color: 'yellow'
    },
    {
      type: 'success',
      title: 'System Update',
      description: 'Security patch applied successfully',
      time: '2 hours ago',
      icon: CheckCircle,
      color: 'green'
    },
    {
      type: 'info',
      title: 'Scheduled Maintenance',
      description: 'System maintenance on Sunday 2 AM',
      time: 'Scheduled',
      icon: Info,
      color: 'blue'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader 
        title="Admin Portal" 
        user={user} 
        isConnected={isConnected}
        notificationCount={12}
      />

      <div className="flex">
        <SidebarNav items={adminNavItems} />

        <main className="flex-1 p-6">
          {/* Welcome Section */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">System Overview</h2>
              <p className="text-muted-foreground">Monitor and manage your institution's operations.</p>
            </div>
            <div className="flex space-x-3">
              <Button variant="secondary" className="inline-flex items-center space-x-2" data-testid="button-export-report">
                <Download size={16} />
                <span>Export Report</span>
              </Button>
              <Button className="inline-flex items-center space-x-2" data-testid="button-add-user">
                <UserPlus size={16} />
                <span>Add User</span>
              </Button>
            </div>
          </div>

          {/* System Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card data-testid="card-total-users">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                    <p className="text-2xl font-bold" data-testid="text-total-users">{stats.totalUsers}</p>
                    <p className="text-xs text-green-600">+12% from last month</p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="text-primary" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-active-courses">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Courses</p>
                    <p className="text-2xl font-bold" data-testid="text-active-courses">{stats.activeCourses}</p>
                    <p className="text-xs text-green-600">+8% from last semester</p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <Book className="text-accent" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-system-uptime">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">System Uptime</p>
                    <p className="text-2xl font-bold" data-testid="text-system-uptime">{stats.systemUptime}%</p>
                    <p className="text-xs text-green-600">30 days average</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Server className="text-green-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-storage-used">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Storage Used</p>
                    <p className="text-2xl font-bold" data-testid="text-storage-used">{stats.storageUsed}TB</p>
                    <p className="text-xs text-yellow-600">68% of capacity</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <HardDrive className="text-yellow-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent User Activity */}
            <Card className="lg:col-span-2" data-testid="card-recent-activity">
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">Recent User Activity</CardTitle>
                  <Button variant="link" className="text-primary text-sm hover:underline" data-testid="button-view-all-activity">
                    View all
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="table-responsive">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 text-sm font-medium text-muted-foreground">User</th>
                        <th className="text-left py-3 text-sm font-medium text-muted-foreground">Action</th>
                        <th className="text-left py-3 text-sm font-medium text-muted-foreground">Time</th>
                        <th className="text-left py-3 text-sm font-medium text-muted-foreground">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivity.map((activity, index) => (
                        <tr key={index} className="border-b border-border" data-testid={`activity-row-${index}`}>
                          <td className="py-3">
                            <div className="flex items-center space-x-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                activity.user.role === 'Student' ? 'bg-primary' :
                                activity.user.role === 'Faculty' ? 'bg-accent' : 'bg-purple-600'
                              }`}>
                                <span className="text-white text-xs font-medium">{activity.user.avatar}</span>
                              </div>
                              <div>
                                <p className="text-sm font-medium" data-testid={`activity-user-${index}`}>
                                  {activity.user.name}
                                </p>
                                <p className="text-xs text-muted-foreground">{activity.user.role}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 text-sm" data-testid={`activity-action-${index}`}>{activity.action}</td>
                          <td className="py-3 text-sm text-muted-foreground">{activity.time}</td>
                          <td className="py-3">
                            <Badge variant={activity.status === 'success' ? 'default' : 'destructive'} className={
                              activity.status === 'success' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                            }>
                              {activity.status === 'success' ? 'Success' : 'Failed'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* System Alerts */}
            <Card data-testid="card-system-alerts">
              <CardHeader className="border-b border-border">
                <CardTitle className="text-lg font-semibold">System Alerts</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {systemAlerts.map((alert, index) => {
                    const Icon = alert.icon;
                    const colorClasses = {
                      yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800',
                      green: 'bg-green-50 border-green-200 text-green-800',
                      blue: 'bg-blue-50 border-blue-200 text-blue-800'
                    };
                    const iconColorClasses = {
                      yellow: 'text-yellow-600',
                      green: 'text-green-600',
                      blue: 'text-blue-600'
                    };

                    return (
                      <div 
                        key={index}
                        className={`p-4 border rounded-lg ${colorClasses[alert.color as keyof typeof colorClasses]}`}
                        data-testid={`alert-${index}`}
                      >
                        <div className="flex items-start space-x-3">
                          <Icon className={`mt-1 ${iconColorClasses[alert.color as keyof typeof iconColorClasses]}`} size={20} />
                          <div>
                            <h4 className="font-medium" data-testid={`alert-title-${index}`}>{alert.title}</h4>
                            <p className="text-sm" data-testid={`alert-description-${index}`}>{alert.description}</p>
                            <p className="text-xs mt-1" data-testid={`alert-time-${index}`}>{alert.time}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
