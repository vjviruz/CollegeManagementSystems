import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useWebSocket } from "@/contexts/websocket-context";
import DashboardHeader from "@/components/dashboard-header";
import SidebarNav from "@/components/sidebar-nav";
import { Users, Book, Clock, ChartLine, Plus, Edit, BarChart, Code, Database, Cog } from "lucide-react";

const facultyNavItems = [
  { href: '#', label: 'Dashboard', icon: 'home', active: true },
  { href: '#', label: 'My Courses', icon: 'book', badge: 4 },
  { href: '#', label: 'Assignments', icon: 'tasks' },
  { href: '#', label: 'Students', icon: 'users' },
  { href: '#', label: 'Analytics', icon: 'chart-bar' },
  { href: '#', label: 'Schedule', icon: 'calendar' },
  { href: '#', label: 'Profile', icon: 'user' }
];

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { isConnected } = useWebSocket();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/dashboard/faculty'],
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
    totalStudents: 0,
    activeCourses: 0,
    totalAssignments: 0,
    pendingReviews: 0,
    averagePerformance: 0
  };

  const courses = (dashboardData as any)?.courses || [];
  
  const getCourseIcon = (courseTitle: string) => {
    if (courseTitle.toLowerCase().includes('programming') || courseTitle.toLowerCase().includes('code')) {
      return Code;
    }
    if (courseTitle.toLowerCase().includes('database')) {
      return Database;
    }
    if (courseTitle.toLowerCase().includes('software') || courseTitle.toLowerCase().includes('engineering')) {
      return Cog;
    }
    return Book;
  };

  const recentSubmissions = [
    {
      title: 'Web Dev Project',
      student: 'John Doe',
      course: 'CS 301',
      time: '2 min ago',
      status: 'review'
    },
    {
      title: 'Database Report',
      student: 'Jane Smith',
      course: 'CS 405',
      time: '5 min ago', 
      status: 'review'
    },
    {
      title: 'Algorithm Analysis',
      student: 'Mike Johnson',
      course: 'CS 302',
      time: '15 min ago',
      status: 'graded'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader 
        title="Faculty Portal" 
        user={user} 
        isConnected={isConnected}
        notificationCount={7}
      />

      <div className="flex">
        <SidebarNav items={facultyNavItems} />

        <main className="flex-1 p-6">
          {/* Welcome Section */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                Good morning, <span data-testid="text-faculty-name">Dr. {user?.lastName}</span>!
              </h2>
              <p className="text-muted-foreground">Manage your courses and track student progress.</p>
            </div>
            <Button className="inline-flex items-center space-x-2" data-testid="button-create-assignment">
              <Plus size={16} />
              <span>Create Assignment</span>
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card data-testid="card-total-students">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                    <p className="text-2xl font-bold" data-testid="text-total-students">{stats.totalStudents}</p>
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
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <Book className="text-accent" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-pending-reviews">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pending Reviews</p>
                    <p className="text-2xl font-bold text-yellow-600" data-testid="text-pending-reviews">{stats.pendingReviews}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Clock className="text-yellow-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-avg-performance">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg. Performance</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-avg-performance">{stats.averagePerformance}%</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <ChartLine className="text-green-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Course Management */}
            <Card className="lg:col-span-2" data-testid="card-course-management">
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">My Courses</CardTitle>
                  <Button variant="link" className="text-primary text-sm hover:underline" data-testid="button-manage-courses">
                    Manage all
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {courses.slice(0, 3).map((course: any, index: number) => {
                    const CourseIcon = getCourseIcon(course.title || '');
                    return (
                      <div key={course.id || index} className="flex items-center justify-between p-4 border border-border rounded-lg" data-testid={`course-${index}`}>
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                            <CourseIcon className="text-primary" size={20} />
                          </div>
                          <div>
                            <h4 className="font-medium" data-testid={`course-title-${index}`}>
                              {course.title || `Course ${index + 1}`}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {course.enrolledStudents?.length || 0} students • Spring 2024
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Badge variant="secondary" className="bg-green-100 text-green-600">Active</Badge>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm" data-testid={`button-edit-course-${index}`}>
                              <Edit size={16} className="text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-analytics-course-${index}`}>
                              <BarChart size={16} className="text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {courses.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground" data-testid="text-no-courses">
                      <Book className="mx-auto h-12 w-12 mb-4" />
                      <p>No courses available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Submissions */}
            <Card data-testid="card-recent-submissions">
              <CardHeader className="border-b border-border">
                <CardTitle className="text-lg font-semibold">Recent Submissions</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {recentSubmissions.map((submission, index) => (
                    <div key={index} className="p-3 border border-border rounded-lg" data-testid={`submission-${index}`}>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-sm" data-testid={`submission-title-${index}`}>{submission.title}</h4>
                        <span className="text-xs text-muted-foreground">{submission.time}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {submission.student} - {submission.course}
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        {submission.status === 'review' ? (
                          <>
                            <Button size="sm" variant="default" className="text-xs" data-testid={`button-review-${index}`}>
                              Review
                            </Button>
                            <Button size="sm" variant="secondary" className="text-xs" data-testid={`button-download-${index}`}>
                              Download
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button size="sm" variant="secondary" className="text-xs bg-green-600 text-white" data-testid={`button-graded-${index}`}>
                              Graded
                            </Button>
                            <Button size="sm" variant="secondary" className="text-xs" data-testid={`button-view-${index}`}>
                              View
                            </Button>
                          </>
                        )}
                      </div>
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
