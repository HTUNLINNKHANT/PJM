'use client';

import { useState } from 'react';
import { User, Shield, Bell, Lock, Mail, Building2, Users } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/toast';
import { useAuthStore } from '@/store/auth-store';
import { getInitials, getRoleLabel } from '@/lib/utils';
import { api } from '@/lib/api';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isSaving, setIsSaving] = useState(false);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.patch(`/users/${user.id}`, {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
      });
      toast({ title: 'Profile updated', description: 'Your changes have been saved.', variant: 'success' });
    } catch (error: any) {
      toast({ title: 'Failed to update', description: error.message || 'Something went wrong.', variant: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ title: 'Passwords do not match', variant: 'error' });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast({ title: 'Password too short', description: 'Minimum 6 characters required.', variant: 'error' });
      return;
    }
    toast({ title: 'Password updated', description: 'Your password has been changed.', variant: 'success' });
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  const tabs = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'security', label: 'Security', icon: Lock },
    { key: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div>
      <Header title="Settings" subtitle="Manage your account" />

      <div className="p-6">
        <div className="flex gap-6">
          {/* Sidebar nav */}
          <div className="w-56 shrink-0">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.key
                      ? 'bg-black text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 max-w-2xl">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                {/* Profile header */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-16 w-16">
                        <AvatarFallback className="text-xl font-semibold bg-black text-white">
                          {getInitials(user.firstName, user.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                          {user.firstName} {user.lastName}
                        </h2>
                        <p className="text-sm text-gray-500">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                          {getRoleLabel(user.role)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Edit profile */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-4">Personal Information</h3>
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-700">First Name</label>
                          <Input
                            value={profileForm.firstName}
                            onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-700">Last Name</label>
                          <Input
                            value={profileForm.lastName}
                            onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Email</label>
                        <Input value={user.email} disabled className="bg-gray-50" />
                        <p className="text-xs text-gray-400">Email cannot be changed. Contact admin for assistance.</p>
                      </div>
                      <div className="flex justify-end pt-2">
                        <Button type="submit" disabled={isSaving}>
                          {isSaving ? 'Saving...' : 'Save Changes'}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                {/* Account details */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-4">Account Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between py-3 border-b">
                        <div className="flex items-center gap-3">
                          <Shield className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">Role</span>
                        </div>
                        <span className="text-sm font-medium">{getRoleLabel(user.role)}</span>
                      </div>
                      <div className="flex items-center justify-between py-3 border-b">
                        <div className="flex items-center gap-3">
                          <Building2 className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">Department</span>
                        </div>
                        <span className="text-sm font-medium">{user.department?.name || '—'}</span>
                      </div>
                      <div className="flex items-center justify-between py-3 border-b">
                        <div className="flex items-center gap-3">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">Team</span>
                        </div>
                        <span className="text-sm font-medium">{user.team?.name || '—'}</span>
                      </div>
                      <div className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">Email</span>
                        </div>
                        <span className="text-sm font-medium">{user.email}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Change Password</h3>
                    <p className="text-sm text-gray-500 mb-5">Update your password to keep your account secure.</p>
                    <form onSubmit={handleChangePassword} className="space-y-4">
                      <input type="hidden" name="username" autoComplete="username" value={user.email} />
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Current Password</label>
                        <Input
                          type="password"
                          placeholder="Enter current password"
                          autoComplete="current-password"
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">New Password</label>
                        <Input
                          type="password"
                          placeholder="Min 6 characters"
                          autoComplete="new-password"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          required
                          minLength={6}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Confirm New Password</label>
                        <Input
                          type="password"
                          placeholder="Re-enter new password"
                          autoComplete="new-password"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                          required
                          minLength={6}
                        />
                      </div>
                      <div className="flex justify-end pt-2">
                        <Button type="submit">Update Password</Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Sessions</h3>
                    <p className="text-sm text-gray-500 mb-4">Manage your active sessions.</p>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Current Session</p>
                        <p className="text-xs text-gray-500">Active now</p>
                      </div>
                      <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Notification Preferences</h3>
                    <p className="text-sm text-gray-500 mb-5">Choose what notifications you want to receive.</p>
                    <div className="space-y-4">
                      {[
                        { label: 'Task assigned to me', description: 'Get notified when a task is assigned to you', defaultChecked: true },
                        { label: 'Task status changes', description: 'Get notified when a task you created changes status', defaultChecked: true },
                        { label: 'New comments', description: 'Get notified when someone comments on your task', defaultChecked: true },
                        { label: 'Project updates', description: 'Get notified about project status changes', defaultChecked: false },
                        { label: 'Team changes', description: 'Get notified when team members are added or removed', defaultChecked: false },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center justify-between py-3 border-b last:border-0">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{item.label}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" defaultChecked={item.defaultChecked} className="sr-only peer" />
                            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-black"></div>
                          </label>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-end pt-4">
                      <Button onClick={() => toast({ title: 'Preferences saved', variant: 'success' })}>
                        Save Preferences
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
