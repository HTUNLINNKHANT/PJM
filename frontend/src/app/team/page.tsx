'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Mail, Users, UserPlus, FolderPlus, Pencil, Trash2, X, ChevronRight } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { SelectField } from '@/components/ui/select-field';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api';
import { User, PaginatedResponse, Role, Team, Department } from '@/types';
import { getInitials, getRoleLabel } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

export default function TeamPage() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [members, setMembers] = useState<User[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'teams' | 'members'>('teams');

  // Add Member state
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberForm, setMemberForm] = useState({
    email: '', password: '', firstName: '', lastName: '',
    role: 'JUNIOR_DEVELOPER' as string, teamId: '',
  });

  // Create/Edit Team state
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teamForm, setTeamForm] = useState({
    name: '', description: '', departmentId: '', leaderId: '',
  });

  // Delete modal
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; teamId: string; teamName: string }>({
    open: false, teamId: '', teamName: '',
  });

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [membersRes, teamsRes] = await Promise.all([
        api.get<PaginatedResponse<User>>('/users'),
        api.get<PaginatedResponse<Team>>('/teams'),
      ]);
      setMembers(membersRes.data);
      setTeams(teamsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isAdmin = user?.role === Role.ADMIN;
  const isManager = user?.role === Role.ADMIN || user?.role === Role.DEPARTMENT_MANAGER;
  const canAddMember = isAdmin;

  // --- Team handlers ---
  const handleOpenCreateTeam = async () => {
    if (user?.role === Role.ADMIN) {
      try {
        const res = await api.get<PaginatedResponse<Department>>('/departments');
        setDepartments(res.data);
      } catch (error) { console.error(error); }
    }
    setEditingTeamId(null);
    setTeamForm({ name: '', description: '', departmentId: '', leaderId: '' });
    setFormError('');
    setShowCreateTeam(true);
    setShowAddMember(false);
  };

  const handleEditTeam = (team: Team) => {
    setTeamForm({
      name: team.name, description: team.description || '',
      departmentId: team.department?.id || '', leaderId: team.leader?.id || '',
    });
    setEditingTeamId(team.id);
    setFormError('');
    setShowCreateTeam(true);
    setShowAddMember(false);
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      const departmentId = user?.role === Role.ADMIN ? teamForm.departmentId : user?.department?.id;
      if (!departmentId) { setFormError('No department found.'); setIsSubmitting(false); return; }

      if (editingTeamId) {
        await api.patch(`/teams/${editingTeamId}`, { name: teamForm.name, description: teamForm.description || undefined, leaderId: teamForm.leaderId || undefined });
        toast({ title: 'Team updated', variant: 'success' });
      } else {
        await api.post('/teams', { name: teamForm.name, description: teamForm.description || undefined, departmentId, leaderId: teamForm.leaderId || undefined });
        toast({ title: 'Team created', description: `${teamForm.name} is ready.`, variant: 'success' });
      }
      setShowCreateTeam(false);
      setEditingTeamId(null);
      loadData();
    } catch (err: any) { setFormError(err.message || 'Failed to save team'); }
    finally { setIsSubmitting(false); }
  };

  const handleDeleteTeam = async () => {
    try {
      await api.delete(`/teams/${deleteModal.teamId}`);
      toast({ title: 'Team deleted', variant: 'success' });
      setDeleteModal({ open: false, teamId: '', teamName: '' });
      loadData();
    } catch (error: any) {
      toast({ title: 'Failed to delete', description: error.message, variant: 'error' });
      setDeleteModal({ open: false, teamId: '', teamName: '' });
    }
  };

  // --- Member handlers ---
  const handleOpenAddMember = () => { setFormError(''); setShowAddMember(true); setShowCreateTeam(false); };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      await api.post('/users', { ...memberForm, teamId: memberForm.teamId || undefined });
      toast({ title: 'Member added', description: `${memberForm.firstName} ${memberForm.lastName} joined.`, variant: 'success' });
      setShowAddMember(false);
      setMemberForm({ email: '', password: '', firstName: '', lastName: '', role: 'JUNIOR_DEVELOPER', teamId: '' });
      loadData();
    } catch (err: any) { setFormError(err.message || 'Failed to add member'); }
    finally { setIsSubmitting(false); }
  };

  const handleAssignToTeam = async (userId: string, teamId: string) => {
    try {
      await api.post(`/teams/${teamId}/members/${userId}`, {});
      toast({ title: 'Assigned', description: 'Member assigned to team.', variant: 'success' });
      loadData();
    } catch (error: any) {
      toast({ title: 'Failed', description: error.message, variant: 'error' });
    }
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      ADMIN: 'bg-red-600 text-white', DEPARTMENT_MANAGER: 'bg-black text-white',
      TEAM_LEADER: 'bg-gray-700 text-white', SENIOR_DEVELOPER: 'bg-gray-200 text-gray-700',
      JUNIOR_DEVELOPER: 'bg-gray-100 text-gray-600',
    };
    return colors[role] || 'bg-gray-100 text-gray-600';
  };

  const teamLeaderOptions = members.filter((m) => m.role === 'TEAM_LEADER').map((m) => ({ value: m.id, label: `${m.firstName} ${m.lastName}`, description: m.email }));
  const teamOptions = teams.map((t) => ({ value: t.id, label: t.name, description: `${t._count?.members || 0} members` }));

  return (
    <div>
      <Header title="Team" subtitle="Manage teams and members" />

      <div className="p-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          {/* Tabs */}
          <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
            <button
              onClick={() => setActiveTab('teams')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'teams' ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Teams ({teams.length})
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'members' ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Members ({members.length})
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {isManager && (
              <Button variant="outline" onClick={handleOpenCreateTeam}>
                <FolderPlus className="w-4 h-4 mr-2" />
                New Team
              </Button>
            )}
            {canAddMember && (
              <Button onClick={handleOpenAddMember}>
                <UserPlus className="w-4 h-4 mr-2" />
                Add Member
              </Button>
            )}
          </div>
        </div>

        {/* Create/Edit Team Form */}
        {showCreateTeam && (
          <Card className="mb-6 border-black/10 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-semibold">{editingTeamId ? 'Edit Team' : 'Create New Team'}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">{editingTeamId ? 'Update team details' : 'Add a team and assign a leader'}</p>
                </div>
                <button onClick={() => { setShowCreateTeam(false); setEditingTeamId(null); }} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {formError && <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 rounded-lg">{formError}</div>}
              <form onSubmit={handleCreateTeam} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`space-y-2 ${user?.role !== Role.ADMIN ? 'md:col-span-2' : ''}`}>
                    <label className="text-sm font-medium text-gray-700">Team Name *</label>
                    <Input placeholder="e.g. Backend Team" value={teamForm.name} onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} required />
                  </div>
                  {user?.role === Role.ADMIN && (
                    <SelectField label="Department *" value={teamForm.departmentId} onChange={(v) => setTeamForm({ ...teamForm, departmentId: v })} options={departments.map((d) => ({ value: d.id, label: d.name }))} placeholder="Select department" required />
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <Input placeholder="What does this team focus on?" value={teamForm.description} onChange={(e) => setTeamForm({ ...teamForm, description: e.target.value })} />
                </div>
                <SelectField label="Team Leader" value={teamForm.leaderId} onChange={(v) => setTeamForm({ ...teamForm, leaderId: v })} options={teamLeaderOptions} placeholder="No leader (optional)" />
                <div className="flex justify-end gap-3 pt-3 border-t">
                  <Button type="button" variant="outline" onClick={() => { setShowCreateTeam(false); setEditingTeamId(null); }}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : editingTeamId ? 'Save Changes' : 'Create Team'}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Add Member Form */}
        {showAddMember && (
          <Card className="mb-6 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-semibold">Add New Member</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Create a new user account</p>
                </div>
                <button onClick={() => setShowAddMember(false)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {formError && <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 rounded-lg">{formError}</div>}
              <form onSubmit={handleAddMember} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">First Name</label>
                    <Input placeholder="John" value={memberForm.firstName} onChange={(e) => setMemberForm({ ...memberForm, firstName: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Last Name</label>
                    <Input placeholder="Doe" value={memberForm.lastName} onChange={(e) => setMemberForm({ ...memberForm, lastName: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <Input type="email" placeholder="john@example.com" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Password</label>
                    <Input type="password" placeholder="Min 6 characters" value={memberForm.password} onChange={(e) => setMemberForm({ ...memberForm, password: e.target.value })} required minLength={6} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SelectField
                    label="Role"
                    value={memberForm.role}
                    onChange={(v) => setMemberForm({ ...memberForm, role: v })}
                    options={[
                      { value: 'JUNIOR_DEVELOPER', label: 'Junior Developer' },
                      { value: 'SENIOR_DEVELOPER', label: 'Senior Developer' },
                      { value: 'TEAM_LEADER', label: 'Team Leader' },
                      { value: 'DEPARTMENT_MANAGER', label: 'Project Manager' },
                      ...(isAdmin ? [{ value: 'ADMIN', label: 'Admin' }] : []),
                    ]}
                    required
                  />
                  <SelectField label="Assign to Team" value={memberForm.teamId} onChange={(v) => setMemberForm({ ...memberForm, teamId: v })} options={teamOptions} placeholder="No team (assign later)" />
                </div>
                <div className="flex justify-end gap-3 pt-3 border-t">
                  <Button type="button" variant="outline" onClick={() => setShowAddMember(false)}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Adding...' : 'Add Member'}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="text-center py-16 text-sm text-gray-500">Loading...</div>
        ) : activeTab === 'teams' ? (
          /* Teams Tab */
          teams.length === 0 ? (
            <div className="text-center py-16">
              <Users className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="text-sm text-gray-500">No teams yet</p>
              {isManager && <p className="text-xs text-gray-400 mt-1">Click "New Team" to get started</p>}
            </div>
          ) : (
            <div className="space-y-2">
              {teams.map((team) => (
                <Card key={team.id} className="hover:shadow-sm transition-all">
                  <CardContent className="p-0">
                    <div className="flex items-center">
                      {/* Clickable area */}
                      <Link href={`/team/${team.id}`} className="flex-1 flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors rounded-l-lg">
                        <div className="w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center shrink-0">
                          <Users className="w-5 h-5 text-gray-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-gray-900">{team.name}</h4>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {team.leader ? `Led by ${team.leader.firstName} ${team.leader.lastName}` : 'No leader assigned'}
                            {team.description && ` · ${team.description}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-6 mr-2">
                          <div className="text-center">
                            <p className="text-lg font-bold text-gray-900">{team._count?.members || 0}</p>
                            <p className="text-[11px] text-gray-400">members</p>
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-bold text-gray-900">{team._count?.projects || 0}</p>
                            <p className="text-[11px] text-gray-400">projects</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-300" />
                        </div>
                      </Link>

                      {/* Action buttons */}
                      {isManager && (
                        <div className="flex items-center gap-1 px-3 border-l">
                          <button onClick={() => handleEditTeam(team)} className="p-2 text-gray-400 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors" title="Edit">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteModal({ open: true, teamId: team.id, teamName: team.name })} className="p-2 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : (
          /* Members Tab */
          members.length === 0 ? (
            <div className="text-center py-16">
              <Users className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="text-sm text-gray-500">No members yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {members.map((member) => (
                <Card key={member.id} className="hover:shadow-sm transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-10 w-10 shrink-0">
                        <AvatarFallback className="text-sm font-medium bg-gray-100 text-gray-700">
                          {getInitials(member.firstName, member.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-gray-900">
                            {member.firstName} {member.lastName}
                          </h3>
                          <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${getRoleBadgeColor(member.role)}`}>
                            {getRoleLabel(member.role)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {member.email}
                        </p>
                      </div>
                      <div className="shrink-0">
                        {member.team ? (
                          <span className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                            {member.team.name}
                          </span>
                        ) : isManager ? (
                          <select
                            className="text-xs border rounded-md px-2 py-1.5 text-gray-600 bg-white"
                            defaultValue=""
                            onChange={(e) => { if (e.target.value) handleAssignToTeam(member.id, e.target.value); }}
                          >
                            <option value="">Assign to team...</option>
                            {teams.map((team) => (
                              <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-gray-300">No team</span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, teamId: '', teamName: '' })}
        onConfirm={handleDeleteTeam}
        title="Delete Team"
        description={`Are you sure you want to delete "${deleteModal.teamName}"? This action cannot be undone.`}
      />
    </div>
  );
}
