'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Calendar, Users, FolderKanban, X, ChevronRight, CheckSquare } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { SelectField } from '@/components/ui/select-field';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api';
import { Project, PaginatedResponse, Team } from '@/types';
import { formatDate, getStatusColor } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { Role } from '@/types';

export default function ProjectsPage() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [teams, setTeams] = useState<Team[]>([]);
  const [formData, setFormData] = useState({
    name: '', description: '', teamId: '', startDate: '', endDate: '',
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { loadProjects(); }, [statusFilter]);

  const loadProjects = async () => {
    try {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const response = await api.get<PaginatedResponse<Project>>(`/projects${params}`);
      setProjects(response.data);
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = async () => {
    try {
      const res = await api.get<PaginatedResponse<Team>>('/teams');
      setTeams(res.data);
    } catch (error) { console.error(error); }
    setFormData({ name: '', description: '', teamId: '', startDate: '', endDate: '' });
    setFormError('');
    setShowCreateForm(true);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      await api.post('/projects', {
        name: formData.name,
        description: formData.description || undefined,
        teamId: formData.teamId,
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
      });
      toast({ title: 'Project created', description: `${formData.name} is ready.`, variant: 'success' });
      setShowCreateForm(false);
      loadProjects();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canCreateProject = user?.role === Role.ADMIN || user?.role === Role.DEPARTMENT_MANAGER || user?.role === Role.TEAM_LEADER;

  const statusFilters = [
    { key: 'all', label: 'All' },
    { key: 'PLANNING', label: 'Planning' },
    { key: 'ACTIVE', label: 'Active' },
    { key: 'ON_HOLD', label: 'On Hold' },
    { key: 'COMPLETED', label: 'Completed' },
  ];

  const getProgressForProject = (project: Project) => {
    // Estimate based on status
    const statusProgress: Record<string, number> = {
      PLANNING: 10, ACTIVE: 50, ON_HOLD: 30, COMPLETED: 100, CANCELLED: 0,
    };
    return statusProgress[project.status] || 0;
  };

  return (
    <div>
      <Header title="Projects" subtitle="Manage and track all your projects" />

      <div className="p-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
            {statusFilters.map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  statusFilter === f.key ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {canCreateProject && (
            <Button onClick={handleOpenCreate}>
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          )}
        </div>

        {/* Create Project Form */}
        {showCreateForm && (
          <Card className="mb-6 shadow-sm border-black/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-semibold">Create New Project</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Set up a new project and assign it to a team</p>
                </div>
                <button onClick={() => setShowCreateForm(false)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {formError && <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 rounded-lg">{formError}</div>}
              <form onSubmit={handleCreateProject} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Project Name *</label>
                  <Input placeholder="e.g. Website Redesign" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <Input placeholder="Brief description of the project goals" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                </div>
                <SelectField
                  label="Assign to Team *"
                  value={formData.teamId}
                  onChange={(v) => setFormData({ ...formData, teamId: v })}
                  options={teams.map((t) => ({ value: t.id, label: t.name, description: t.leader ? `Led by ${t.leader.firstName} ${t.leader.lastName}` : 'No leader' }))}
                  placeholder="Select a team"
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Start Date</label>
                    <Input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">End Date</label>
                    <Input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-3 border-t">
                  <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create Project'}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Projects List */}
        {isLoading ? (
          <div className="text-center py-16 text-sm text-gray-500">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16">
            <FolderKanban className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="text-sm text-gray-500">No projects found</p>
            {canCreateProject && <p className="text-xs text-gray-400 mt-1">Click "New Project" to get started</p>}
          </div>
        ) : (
          <div className="space-y-2">
            {projects.map((project) => {
              const progress = getProgressForProject(project);
              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="hover:shadow-sm transition-all cursor-pointer">
                    <CardContent className="p-0">
                      <div className="flex items-center p-4 gap-4">
                        {/* Icon */}
                        <div className="w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center shrink-0">
                          <FolderKanban className="w-5 h-5 text-gray-600" />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">{project.name}</h3>
                            <span className={`px-2 py-0.5 rounded text-[11px] font-medium shrink-0 ${getStatusColor(project.status)}`}>
                              {project.status.replace('_', ' ')}
                            </span>
                          </div>
                          {project.description && (
                            <p className="text-xs text-gray-500 truncate mb-2">{project.description}</p>
                          )}
                          {/* Progress bar */}
                          <div className="flex items-center gap-3">
                            <Progress value={progress} className="h-1.5 flex-1 max-w-[200px]" />
                            <span className="text-[11px] text-gray-400">{progress}%</span>
                          </div>
                        </div>

                        {/* Meta */}
                        <div className="flex items-center gap-6 shrink-0">
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Users className="w-3.5 h-3.5" />
                            <span>{project.team?.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>{project._count?.tasks || 0} tasks</span>
                          </div>
                          {project.endDate && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{formatDate(project.endDate)}</span>
                            </div>
                          )}
                          <ChevronRight className="w-4 h-4 text-gray-300" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
