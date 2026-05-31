'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Mail, Users, FolderKanban } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { api } from '@/lib/api';
import { getInitials, getRoleLabel, getStatusColor } from '@/lib/utils';

interface TeamDetail {
  id: string;
  name: string;
  description?: string;
  department: { id: string; name: string };
  leader?: { id: string; firstName: string; lastName: string; email: string };
  members: { id: string; firstName: string; lastName: string; role: string; email: string }[];
  projects: { id: string; name: string; status: string }[];
}

export default function TeamDetailPage() {
  const params = useParams();
  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadTeam(params.id as string);
    }
  }, [params.id]);

  const loadTeam = async (id: string) => {
    try {
      const data = await api.get<TeamDetail>(`/teams/${id}`);
      setTeam(data);
    } catch (error) {
      console.error('Failed to load team:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      ADMIN: 'bg-red-600 text-white',
      DEPARTMENT_MANAGER: 'bg-black text-white',
      TEAM_LEADER: 'bg-gray-700 text-white',
      SENIOR_DEVELOPER: 'bg-gray-200 text-gray-700',
      JUNIOR_DEVELOPER: 'bg-gray-100 text-gray-600',
    };
    return colors[role] || 'bg-gray-100 text-gray-600';
  };

  if (isLoading) {
    return <div className="p-6 text-center text-gray-500">Loading team...</div>;
  }

  if (!team) {
    return <div className="p-6 text-center text-gray-500">Team not found</div>;
  }

  return (
    <div>
      <Header title={team.name} subtitle={team.description || `Department: ${team.department.name}`} />

      <div className="p-6 space-y-6">
        {/* Back link */}
        <Link href="/team">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Teams
          </Button>
        </Link>

        {/* Team Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5 text-center">
              <Users className="w-6 h-6 mx-auto text-gray-400 mb-2" />
              <p className="text-2xl font-bold">{team.members.length}</p>
              <p className="text-sm text-gray-500">Members</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 text-center">
              <FolderKanban className="w-6 h-6 mx-auto text-gray-400 mb-2" />
              <p className="text-2xl font-bold">{team.projects.length}</p>
              <p className="text-sm text-gray-500">Projects</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 text-center">
              <div className="w-6 h-6 mx-auto mb-2">
                {team.leader ? (
                  <Avatar className="h-6 w-6 mx-auto">
                    <AvatarFallback className="text-[9px]">
                      {getInitials(team.leader.firstName, team.leader.lastName)}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-gray-200 mx-auto" />
                )}
              </div>
              <p className="text-sm font-semibold">
                {team.leader ? `${team.leader.firstName} ${team.leader.lastName}` : 'None'}
              </p>
              <p className="text-sm text-gray-500">Team Leader</p>
            </CardContent>
          </Card>
        </div>

        {/* Projects */}
        <div>
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Projects ({team.projects.length})</h2>
          {team.projects.length === 0 ? (
            <p className="text-sm text-gray-400">No projects assigned to this team yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {team.projects.map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">{project.name}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(project.status)}`}>
                        {project.status}
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Members */}
        <div>
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Members ({team.members.length})</h2>
          {team.members.length === 0 ? (
            <p className="text-sm text-gray-400">No members in this team yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {team.members.map((member) => (
                <Card key={member.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="text-xs font-medium bg-gray-100 text-gray-700">
                          {getInitials(member.firstName, member.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {member.firstName} {member.lastName}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${getRoleBadgeColor(member.role)}`}>
                            {getRoleLabel(member.role)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
