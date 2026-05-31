'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Users, FolderKanban, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { Role } from '@/types';
import { getInitials, getRoleLabel } from '@/lib/utils';

interface ProjectProgress {
  id: string; name: string; status: string; team: string;
  totalTasks: number; completedTasks: number; progress: number;
}

interface TaskDistribution {
  todo: number; inProgress: number; review: number; done: number;
}

interface MemberPerformance {
  id: string; firstName: string; lastName: string; email: string; role: string; team: string | null;
  stats: { total: number; done: number; inProgress: number; review: number; todo: number; overdue: number; highPriority: number; completionRate: number; };
}

export default function ReportsPage() {
  const { user } = useAuthStore();
  const [projectProgress, setProjectProgress] = useState<ProjectProgress[]>([]);
  const [taskDistribution, setTaskDistribution] = useState<TaskDistribution | null>(null);
  const [memberPerformance, setMemberPerformance] = useState<MemberPerformance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'members'>('overview');

  const canViewPerformance = user?.role === Role.ADMIN || user?.role === Role.DEPARTMENT_MANAGER || user?.role === Role.TEAM_LEADER;

  useEffect(() => { loadReports(); }, []);

  const loadReports = async () => {
    try {
      const promises: Promise<any>[] = [
        api.get<TaskDistribution>('/reports/tasks/distribution'),
      ];
      if (canViewPerformance) {
        promises.push(api.get<ProjectProgress[]>('/reports/projects'));
        promises.push(api.get<MemberPerformance[]>('/reports/members/performance'));
      }
      const results = await Promise.all(promises);
      setTaskDistribution(results[0]);
      if (canViewPerformance) {
        setProjectProgress(results[1]);
        setMemberPerformance(results[2]);
      }
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div>
        <Header title="Reports" subtitle="Analytics and performance" />
        <div className="p-6 text-center text-sm text-gray-500">Loading reports...</div>
      </div>
    );
  }

  const tabs = canViewPerformance
    ? [{ key: 'overview', label: 'Overview' }, { key: 'members', label: 'Member Performance' }]
    : [{ key: 'overview', label: 'Overview' }];

  return (
    <div>
      <Header title="Reports" subtitle="Analytics and performance" />

      <div className="p-6 space-y-6">
        {/* Tabs */}
        {canViewPerformance && (
          <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg w-fit">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.key ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'overview' && (
          <>
            {/* Task Distribution */}
            {taskDistribution && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-5 text-center">
                    <p className="text-3xl font-bold text-gray-700">{taskDistribution.todo}</p>
                    <p className="text-sm text-gray-500 mt-1">To Do</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5 text-center">
                    <p className="text-3xl font-bold text-blue-600">{taskDistribution.inProgress}</p>
                    <p className="text-sm text-gray-500 mt-1">In Progress</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5 text-center">
                    <p className="text-3xl font-bold text-amber-600">{taskDistribution.review}</p>
                    <p className="text-sm text-gray-500 mt-1">In Review</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5 text-center">
                    <p className="text-3xl font-bold text-emerald-600">{taskDistribution.done}</p>
                    <p className="text-sm text-gray-500 mt-1">Completed</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Project Progress */}
            {projectProgress.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <FolderKanban className="w-5 h-5 text-gray-500" />
                    Project Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {projectProgress.map((project) => (
                      <div key={project.id}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div>
                            <p className="text-sm font-medium">{project.name}</p>
                            <p className="text-xs text-gray-500">{project.team}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-semibold">{project.progress}%</span>
                            <p className="text-xs text-gray-400">{project.completedTasks}/{project.totalTasks} tasks</p>
                          </div>
                        </div>
                        <Progress value={project.progress} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {activeTab === 'members' && (
          <>
            {/* Member Performance */}
            {memberPerformance.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                <p className="text-sm text-gray-500">No member data available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {memberPerformance.map((member) => (
                  <Card key={member.id}>
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Avatar & Info */}
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarFallback className="text-sm font-medium bg-gray-100 text-gray-700">
                            {getInitials(member.firstName, member.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold text-gray-900">
                              {member.firstName} {member.lastName}
                            </h3>
                            <span className="text-xs text-gray-400">{getRoleLabel(member.role)}</span>
                            {member.team && <span className="text-xs text-gray-400">· {member.team}</span>}
                          </div>

                          {/* Progress bar */}
                          <div className="flex items-center gap-3 mb-3">
                            <Progress value={member.stats.completionRate} className="h-2 flex-1" />
                            <span className="text-sm font-semibold text-gray-700 w-10 text-right">
                              {member.stats.completionRate}%
                            </span>
                          </div>

                          {/* Stats grid */}
                          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                            <div className="text-center p-2 bg-gray-50 rounded">
                              <p className="text-lg font-bold text-gray-900">{member.stats.total}</p>
                              <p className="text-[11px] text-gray-500">Total</p>
                            </div>
                            <div className="text-center p-2 bg-emerald-50 rounded">
                              <p className="text-lg font-bold text-emerald-600">{member.stats.done}</p>
                              <p className="text-[11px] text-gray-500">Done</p>
                            </div>
                            <div className="text-center p-2 bg-blue-50 rounded">
                              <p className="text-lg font-bold text-blue-600">{member.stats.inProgress}</p>
                              <p className="text-[11px] text-gray-500">Active</p>
                            </div>
                            <div className="text-center p-2 bg-amber-50 rounded">
                              <p className="text-lg font-bold text-amber-600">{member.stats.review}</p>
                              <p className="text-[11px] text-gray-500">Review</p>
                            </div>
                            <div className="text-center p-2 bg-red-50 rounded">
                              <p className="text-lg font-bold text-red-600">{member.stats.overdue}</p>
                              <p className="text-[11px] text-gray-500">Overdue</p>
                            </div>
                            <div className="text-center p-2 bg-orange-50 rounded">
                              <p className="text-lg font-bold text-orange-600">{member.stats.highPriority}</p>
                              <p className="text-[11px] text-gray-500">High Pri</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
