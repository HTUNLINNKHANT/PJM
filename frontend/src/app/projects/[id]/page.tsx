'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Calendar, Users, CheckSquare, Pencil, Trash2, X } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api';
import { Project, Task, Role } from '@/types';
import { formatDate, getStatusColor, getPriorityColor, getInitials } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [kanban, setKanban] = useState<Record<string, Task[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    status: '',
    startDate: '',
    endDate: '',
  });

  const canManage = user?.role === Role.ADMIN || user?.role === Role.DEPARTMENT_MANAGER;

  useEffect(() => {
    if (params.id) {
      loadProject(params.id as string);
    }
  }, [params.id]);

  const loadProject = async (id: string) => {
    try {
      const [projectData, kanbanData] = await Promise.all([
        api.get<Project>(`/projects/${id}`),
        api.get<Record<string, Task[]>>(`/tasks/kanban/${id}`),
      ]);
      setProject(projectData);
      setKanban(kanbanData);
      setEditForm({
        name: projectData.name,
        description: projectData.description || '',
        status: projectData.status,
        startDate: projectData.startDate ? projectData.startDate.split('T')[0] : '',
        endDate: projectData.endDate ? projectData.endDate.split('T')[0] : '',
      });
    } catch (error) {
      console.error('Failed to load project:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;

    try {
      await api.patch(`/projects/${project.id}`, {
        name: editForm.name,
        description: editForm.description || undefined,
        status: editForm.status,
        startDate: editForm.startDate || undefined,
        endDate: editForm.endDate || undefined,
      });
      setIsEditing(false);
      toast({ title: 'Project updated', description: 'Changes have been saved.', variant: 'success' });
      loadProject(project.id);
    } catch (error) {
      toast({ title: 'Failed to update', description: 'Something went wrong.', variant: 'error' });
    }
  };

  const handleDeleteProject = async () => {
    if (!project) return;

    try {
      await api.delete(`/projects/${project.id}`);
      toast({ title: 'Project deleted', description: `"${project.name}" has been removed.`, variant: 'success' });
      router.push('/projects');
    } catch (error) {
      toast({ title: 'Failed to delete', description: 'Something went wrong.', variant: 'error' });
      setShowDeleteModal(false);
    }
  };

  if (isLoading) {
    return <div className="p-6 text-center text-gray-500">Loading project...</div>;
  }

  if (!project) {
    return <div className="p-6 text-center text-gray-500">Project not found</div>;
  }

  const columns = [
    { key: 'TODO', label: 'To Do', color: 'border-gray-300' },
    { key: 'IN_PROGRESS', label: 'In Progress', color: 'border-blue-400' },
    { key: 'REVIEW', label: 'Review', color: 'border-yellow-400' },
    { key: 'DONE', label: 'Done', color: 'border-green-400' },
  ];

  return (
    <div>
      <Header title={project.name} subtitle={project.description || undefined} />

      <div className="p-6 space-y-6">
        {/* Action buttons */}
        {canManage && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
              <Pencil className="w-4 h-4 mr-2" />
              {isEditing ? 'Cancel' : 'Edit Project'}
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setShowDeleteModal(true)}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {project && (
          <ConfirmModal
            open={showDeleteModal}
            onClose={() => setShowDeleteModal(false)}
            onConfirm={handleDeleteProject}
            title="Delete Project"
            description={`Are you sure you want to delete "${project.name}"? All tasks in this project will be removed. This action cannot be undone.`}
          />
        )}

        {/* Edit Form */}
        {isEditing && (
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleUpdateProject} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-gray-700">Project Name</label>
                    <Input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-gray-700">Description</label>
                    <Input
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Status</label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    >
                      <option value="PLANNING">Planning</option>
                      <option value="ACTIVE">Active</option>
                      <option value="ON_HOLD">On Hold</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Start Date</label>
                    <Input
                      type="date"
                      value={editForm.startDate}
                      onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">End Date</label>
                    <Input
                      type="date"
                      value={editForm.endDate}
                      onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                  <Button type="submit">Save Changes</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Project Info */}
        <div className="flex items-center gap-4 flex-wrap">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}>
            {project.status}
          </span>
          <span className="flex items-center gap-1 text-sm text-gray-500">
            <Users className="w-4 h-4" />
            {project.team?.name}
          </span>
          {project.endDate && (
            <span className="flex items-center gap-1 text-sm text-gray-500">
              <Calendar className="w-4 h-4" />
              Due {formatDate(project.endDate)}
            </span>
          )}
          <span className="flex items-center gap-1 text-sm text-gray-500">
            <CheckSquare className="w-4 h-4" />
            {project.tasks?.length || 0} tasks
          </span>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => (
            <div key={column.key} className="space-y-3">
              <div className={`flex items-center gap-2 pb-2 border-b-2 ${column.color}`}>
                <h3 className="font-medium text-sm text-gray-700">{column.label}</h3>
                <Badge variant="secondary" className="text-xs">
                  {(kanban[column.key] || []).length}
                </Badge>
              </div>
              <div className="space-y-2">
                {(kanban[column.key] || []).map((task) => (
                  <Card key={task.id} className="hover:shadow-sm transition-shadow">
                    <CardContent className="p-3">
                      <p className="text-sm font-medium text-gray-900 mb-2">
                        {task.title}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        {task.assignee && (
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-[10px]">
                              {getInitials(task.assignee.firstName, task.assignee.lastName)}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
