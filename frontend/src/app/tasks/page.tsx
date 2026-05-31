'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Calendar, CheckSquare, Circle, ArrowUp, ArrowUpRight, AlertCircle, X, MessageSquare, Paperclip } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { SelectField } from '@/components/ui/select-field';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api';
import { Task, PaginatedResponse, Role, Project, User } from '@/types';
import { formatDate, getStatusColor, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

function PriorityBadge({ priority }: { priority: string }) {
  const config: Record<string, { icon: React.ReactNode; className: string; dot: string }> = {
    LOW: { icon: <Circle className="w-2.5 h-2.5 fill-current" />, className: 'text-gray-500', dot: 'bg-gray-400' },
    MEDIUM: { icon: <ArrowUp className="w-2.5 h-2.5" />, className: 'text-blue-600', dot: 'bg-blue-500' },
    HIGH: { icon: <ArrowUpRight className="w-2.5 h-2.5" />, className: 'text-orange-600', dot: 'bg-orange-500' },
    URGENT: { icon: <AlertCircle className="w-2.5 h-2.5" />, className: 'text-red-600', dot: 'bg-red-500' },
  };
  const { icon, className } = config[priority] || config.LOW;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${className}`}>
      {icon}
      {priority}
    </span>
  );
}

export default function TasksPage() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [formData, setFormData] = useState({
    title: '', description: '', projectId: '', assigneeId: '', priority: 'MEDIUM', dueDate: '',
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { loadTasks(); }, [filter]);

  const loadTasks = async () => {
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const response = await api.get<PaginatedResponse<Task>>(`/tasks${params}`);
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = async () => {
    try {
      const [projectsRes, membersRes] = await Promise.all([
        api.get<PaginatedResponse<Project>>('/projects'),
        api.get<PaginatedResponse<User>>('/users'),
      ]);
      setProjects(projectsRes.data);
      setMembers(membersRes.data);
    } catch (error) { console.error(error); }
    setFormData({ title: '', description: '', projectId: '', assigneeId: '', priority: 'MEDIUM', dueDate: '' });
    setFormError('');
    setShowCreateForm(true);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      await api.post('/tasks', {
        title: formData.title,
        description: formData.description || undefined,
        projectId: formData.projectId,
        assigneeId: formData.assigneeId || undefined,
        priority: formData.priority,
        dueDate: formData.dueDate || undefined,
      });
      toast({ title: 'Task created', description: `"${formData.title}" has been added.`, variant: 'success' });
      setShowCreateForm(false);
      loadTasks();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canCreateTask = user?.role === Role.ADMIN || user?.role === Role.TEAM_LEADER;

  const statusFilters = [
    { key: 'all', label: 'All', count: tasks.length },
    { key: 'TODO', label: 'To Do' },
    { key: 'IN_PROGRESS', label: 'In Progress' },
    { key: 'REVIEW', label: 'Review' },
    { key: 'DONE', label: 'Done' },
  ];

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date() ;
  };

  return (
    <div>
      <Header title="Tasks" subtitle="View and manage all tasks" />

      <div className="p-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
            {statusFilters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  filter === f.key ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {canCreateTask && (
            <Button onClick={handleOpenCreate}>
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          )}
        </div>

        {/* Create Task Form */}
        {showCreateForm && (
          <Card className="mb-6 shadow-sm border-black/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-semibold">Create New Task</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Add a task and assign it to a team member</p>
                </div>
                <button onClick={() => setShowCreateForm(false)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {formError && <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 rounded-lg">{formError}</div>}
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Task Title *</label>
                  <Input placeholder="e.g. Implement login page" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <Input placeholder="Brief description of what needs to be done" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SelectField
                    label="Project *"
                    value={formData.projectId}
                    onChange={(v) => setFormData({ ...formData, projectId: v })}
                    options={projects.map((p) => ({ value: p.id, label: p.name, description: p.team?.name }))}
                    placeholder="Select project"
                    required
                  />
                  <SelectField
                    label="Assign To"
                    value={formData.assigneeId}
                    onChange={(v) => setFormData({ ...formData, assigneeId: v })}
                    options={members.map((m) => ({ value: m.id, label: `${m.firstName} ${m.lastName}`, description: m.role.replace('_', ' ') }))}
                    placeholder="Unassigned"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SelectField
                    label="Priority"
                    value={formData.priority}
                    onChange={(v) => setFormData({ ...formData, priority: v })}
                    options={[
                      { value: 'LOW', label: 'Low', description: 'No rush' },
                      { value: 'MEDIUM', label: 'Medium', description: 'Normal priority' },
                      { value: 'HIGH', label: 'High', description: 'Important' },
                      { value: 'URGENT', label: 'Urgent', description: 'Needs immediate attention' },
                    ]}
                    required
                  />
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Due Date</label>
                    <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-3 border-t">
                  <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create Task'}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Tasks List */}
        {isLoading ? (
          <div className="text-center py-16 text-sm text-gray-500">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-16">
            <CheckSquare className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="text-sm text-gray-500">No tasks found</p>
            {canCreateTask && <p className="text-xs text-gray-400 mt-1">Click "New Task" to get started</p>}
          </div>
        ) : (
          <div className="space-y-1.5">
            {tasks.map((task) => (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <div className="flex items-center gap-4 p-4 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50/50 transition-all cursor-pointer group">
                  {/* Status dot */}
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    task.status === 'DONE' ? 'bg-emerald-500' :
                    task.status === 'IN_PROGRESS' ? 'bg-blue-500' :
                    task.status === 'REVIEW' ? 'bg-amber-500' : 'bg-gray-300'
                  }`} />

                  {/* Main content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-medium text-gray-900 truncate group-hover:text-black">
                        {task.title}
                      </h3>
                      {task._count && (task._count.comments > 0 || task._count.attachments > 0) && (
                        <div className="flex items-center gap-1.5 text-gray-400">
                          {task._count.comments > 0 && (
                            <span className="flex items-center gap-0.5 text-[11px]">
                              <MessageSquare className="w-3 h-3" />{task._count.comments}
                            </span>
                          )}
                          {task._count.attachments > 0 && (
                            <span className="flex items-center gap-0.5 text-[11px]">
                              <Paperclip className="w-3 h-3" />{task._count.attachments}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-400">{task.project?.name}</span>
                      {task.dueDate && (
                        <span className={`text-xs flex items-center gap-1 ${isOverdue(task.dueDate) && task.status !== 'DONE' ? 'text-red-500' : 'text-gray-400'}`}>
                          <Calendar className="w-3 h-3" />
                          {formatDate(task.dueDate)}
                          {isOverdue(task.dueDate) && task.status !== 'DONE' && <span className="text-[10px] font-medium ml-0.5">overdue</span>}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex items-center gap-4 shrink-0">
                    {/* Priority */}
                    <PriorityBadge priority={task.priority} />

                    {/* Status */}
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status.replace('_', ' ')}
                    </span>

                    {/* Assigned by → to */}
                    <div className="flex items-center gap-2 pl-3 border-l min-w-[180px]">
                      <span className="text-xs text-gray-400">
                        {task.creator?.firstName} {task.creator?.lastName.charAt(0)}.
                      </span>
                      <span className="text-gray-300">→</span>
                      {task.assignee ? (
                        <div className="flex items-center gap-1.5">
                          <Avatar className="h-5 w-5">
                            <AvatarFallback className="text-[8px] font-medium bg-black text-white">
                              {getInitials(task.assignee.firstName, task.assignee.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium text-gray-700">
                            {task.assignee.firstName} {task.assignee.lastName.charAt(0)}.
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-300">Unassigned</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
