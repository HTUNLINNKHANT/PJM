'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FolderKanban,
  CheckSquare,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  UserPlus,
  FolderPlus,
  ListPlus,
  TrendingUp,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { DashboardStats, Task, ActivityLog, Role } from '@/types';
import { formatRelativeTime, formatDate, getInitials, getStatusColor, getPriorityColor } from '@/lib/utils';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  useEffect(() => { loadDashboardData(); }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, tasksData, activitiesData] = await Promise.all([
        api.get<DashboardStats>('/reports/dashboard'),
        api.get<any>('/tasks?limit=6'),
        api.get<ActivityLog[]>('/activity-logs/recent?limit=8'),
      ]);
      setStats(statsData);
      setRecentTasks(tasksData.data || []);
      setActivities(activitiesData || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const isAdmin = user?.role === Role.ADMIN;
  const isManager = user?.role === Role.DEPARTMENT_MANAGER;
  const isLeader = user?.role === Role.TEAM_LEADER;
  const canManage = isAdmin || isManager || isLeader;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div>
      <Header title={`${greeting()}, ${user?.firstName}`} subtitle="Here's what's happening today" />

      <div className="p-6 space-y-6">
        {/* Quick Actions */}
        {canManage && (
          <div className="flex items-center gap-2 flex-wrap">
            {isAdmin && (
              <Link href="/team">
                <Button variant="outline" size="sm">
                  <UserPlus className="w-4 h-4 mr-1.5" />
                  Add Member
                </Button>
              </Link>
            )}
            {(isAdmin || isManager) && (
              <Link href="/team">
                <Button variant="outline" size="sm">
                  <FolderPlus className="w-4 h-4 mr-1.5" />
                  New Team
                </Button>
              </Link>
            )}
            {(isAdmin || isManager) && (
              <Link href="/projects">
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-1.5" />
                  New Project
                </Button>
              </Link>
            )}
            {(isAdmin || isLeader) && (
              <Link href="/tasks">
                <Button size="sm">
                  <ListPlus className="w-4 h-4 mr-1.5" />
                  New Task
                </Button>
              </Link>
            )}
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <FolderKanban className="w-5 h-5 text-gray-400" />
                  <span className="text-xs text-gray-400">Projects</span>
                </div>
                <p className="text-3xl font-bold">{stats.totalProjects}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <CheckSquare className="w-5 h-5 text-blue-500" />
                  <span className="text-xs text-gray-400">Active</span>
                </div>
                <p className="text-3xl font-bold">{stats.activeTasks}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <span className="text-xs text-gray-400">Overdue</span>
                </div>
                <p className="text-3xl font-bold text-red-600">{stats.overdueTasks}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span className="text-xs text-gray-400">Done</span>
                </div>
                <p className="text-3xl font-bold text-emerald-600">{stats.completedTasks}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Progress */}
        {stats && (
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <TrendingUp className="w-5 h-5 text-gray-400 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Overall Completion</span>
                    <span className="text-sm font-bold">{stats.completionRate}%</span>
                  </div>
                  <Progress value={stats.completionRate} className="h-2" />
                </div>
                <span className="text-xs text-gray-400 shrink-0">{stats.completedTasks}/{stats.totalTasks} tasks</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Tasks - takes 3 cols */}
          <div className="lg:col-span-3">
            <Card className="h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold">Recent Tasks</CardTitle>
                  <Link href="/tasks">
                    <Button variant="ghost" size="sm" className="text-xs text-gray-500 gap-1">
                      View all <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {recentTasks.length === 0 ? (
                  <div className="text-center py-10">
                    <CheckSquare className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm text-gray-500">No tasks yet</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {recentTasks.map((task) => (
                      <Link key={task.id} href={`/tasks/${task.id}`}>
                        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${
                            task.status === 'DONE' ? 'bg-emerald-500' :
                            task.status === 'IN_PROGRESS' ? 'bg-blue-500' :
                            task.status === 'REVIEW' ? 'bg-amber-500' : 'bg-gray-300'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate group-hover:text-black">
                              {task.title}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">{task.project?.name}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${getPriorityColor(task.priority)}`}>
                              {task.priority}
                            </span>
                            {task.dueDate && (
                              <span className="text-xs text-gray-400 flex items-center gap-0.5">
                                <Calendar className="w-3 h-3" />
                                {formatDate(task.dueDate)}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Activity - takes 2 cols */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {activities.length === 0 ? (
                  <div className="text-center py-10">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm text-gray-500">No recent activity</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activities.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3">
                        <Avatar className="h-7 w-7 shrink-0 mt-0.5">
                          <AvatarFallback className="text-[10px] bg-gray-100 text-gray-600">
                            {activity.user ? getInitials(activity.user.firstName, activity.user.lastName) : '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-700 leading-snug">
                            <span className="font-medium text-gray-900">
                              {activity.user?.firstName}
                            </span>{' '}
                            {activity.action} {activity.entity}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {formatRelativeTime(activity.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
