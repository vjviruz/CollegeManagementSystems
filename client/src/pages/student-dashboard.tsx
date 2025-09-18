import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useWebSocket } from "@/contexts/websocket-context";
import DashboardHeader from "@/components/dashboard-header";
import SidebarNav from "@/components/sidebar-nav";
import { Book, TriangleAlert, CheckCircle, Trophy, FileText, Clock, Check, Calendar } from "lucide-react";

const studentNavItems = [
  { href: '#', label: 'Dashboard', icon: 'home', active: true },
  { href: '#', label: 'Assignments', icon: 'tasks', badge: 5 },
  { href: '#', label: 'Courses', icon: 'book' },
  { href: '#', label: 'Progress', icon: 'chart-line' },
  { href: '#', label: 'Schedule', icon: 'calendar' },
  { href: '#', label: 'Profile', icon: 'user' }
];

export default function StudentDashboard() {
  const { user } = useAuth();
  const { isConnected } = useWebSocket();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/dashboard/student'],
    enabled: !!user
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = (dashboardData as any)?.stats || {
    totalAssignments: 0,
    pendingAssignments: 0,
    completedAssignments: 0,
    activeCourses: 0,
    averageGrade: 0
  };

  const assignments = (dashboardData as any)?.assignments || [];

  const getAssignmentStatus = (assignment: any) => {
    const dueDate = new Date(assignment.dueDate);
    const now = new Date();
    const daysDiff = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff < 0) return { status: 'overdue', color: 'destructive', text: 'Overdue' };
    if (daysDiff === 0) return { status: 'due-today', color: 'destructive', text: 'Due Today' };
    if (daysDiff <= 1) return { status: 'due-tomorrow', color: 'destructive', text: 'Due Tomorrow' };
    if (daysDiff <= 3) return { status: 'due-soon', color: 'secondary', text: `Due in ${daysDiff} days` };
    return { status: 'pending', color: 'secondary', text: `Due in ${daysDiff} days` };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <Check className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'overdue':
        return <TriangleAlert className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const todaySchedule = [
    {
      time: '9:00 AM',
      subject: 'Advanced Programming',
      room: 'Room 204, CS Building',
      current: true
    },
    {
      time: '11:00 AM', 
      subject: 'Database Systems',
      room: 'Room 301, CS Building',
      current: false
    },
    {
      time: '2:00 PM',
      subject: 'Software Engineering', 
      room: 'Room 105, Engineering',
      current: false
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader 
        title="Student Portal" 
        user={user} 
        isConnected={isConnected}
        notificationCount={3}
      />

      <div className="flex">
        <SidebarNav items={studentNavItems} />

        <main className="flex-1 p-6">
          {/* Welcome Section */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">
              Welcome back, <span data-testid="text-user-name">{user?.firstName}</span>!
            </h2>
            <p className="text-muted-foreground">Here's what's happening with your studies today.</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card data-testid="card-active-courses">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Courses</p>
                    <p className="text-2xl font-bold" data-testid="text-active-courses">{stats.activeCourses}</p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Book className="text-primary" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-pending-assignments">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pending Assignments</p>
                    <p className="text-2xl font-bold text-destructive" data-testid="text-pending-assignments">
                      {stats.pendingAssignments}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                    <TriangleAlert className="text-destructive" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-completed-assignments">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-completed-assignments">
                      {stats.completedAssignments}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="text-green-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-average-grade">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Average Grade</p>
                    <p className="text-2xl font-bold" data-testid="text-average-grade">{stats.averageGrade}%</p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <Trophy className="text-accent" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Assignments and Schedule */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-recent-assignments">
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">Recent Assignments</CardTitle>
                  <Button variant="link" className="text-primary text-sm hover:underline" data-testid="button-view-all-assignments">
                    View all
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {assignments.slice(0, 3).map((assignment: any, index: number) => {
                    const statusInfo = getAssignmentStatus(assignment);
                    return (
                      <div key={assignment.id || index} className="flex items-center space-x-4 p-4 border border-border rounded-lg" data-testid={`assignment-${index}`}>
                        <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
                          {getStatusIcon(assignment.status)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium" data-testid={`assignment-title-${index}`}>{assignment.title}</h4>
                          <p className="text-sm text-muted-foreground">{assignment.courseId}</p>
                          <p className="text-xs text-destructive">{statusInfo.text}</p>
                        </div>
                        <Badge variant={statusInfo.color === 'destructive' ? 'destructive' : 'secondary'}>
                          {assignment.status}
                        </Badge>
                      </div>
                    );
                  })}
                  
                  {assignments.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground" data-testid="text-no-assignments">
                      <FileText className="mx-auto h-12 w-12 mb-4" />
                      <p>No assignments available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-today-schedule">
              <CardHeader className="border-b border-border">
                <CardTitle className="text-lg font-semibold">Today's Schedule</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {todaySchedule.map((item, index) => (
                    <div 
                      key={index}
                      className={`flex items-center space-x-4 p-4 border-l-4 rounded-r-lg ${
                        item.current 
                          ? 'border-l-primary bg-primary/5' 
                          : 'border-l-muted bg-muted/30'
                      }`}
                      data-testid={`schedule-item-${index}`}
                    >
                      <div className="text-center">
                        <p className="text-sm font-semibold">{item.time.split(' ')[0]}</p>
                        <p className="text-xs text-muted-foreground">{item.time.split(' ')[1]}</p>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium" data-testid={`schedule-subject-${index}`}>{item.subject}</h4>
                        <p className="text-sm text-muted-foreground">{item.room}</p>
                      </div>
                      <span className={`w-2 h-2 rounded-full ${item.current ? 'bg-primary' : 'bg-muted-foreground'}`}></span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
