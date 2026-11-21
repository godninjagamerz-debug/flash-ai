import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Settings as SettingsIcon,
  Shield,
  Smartphone,
  Monitor,
  Tablet,
  Globe,
  Clock,
  LogOut,
  Key,
  Eye,
  EyeOff,
  AlertTriangle,
  Brain,
  HardDrive,
  Download,
  Upload,
  Trash2,
  FileText,
  Mic,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { useAuth } from '@/components/auth/AuthProvider';
import { sessionsApi, authApi, adminApi } from '@/db/api';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { DeleteAccountDialog } from '@/components/settings/DeleteAccountDialog';
import { learningCacheService } from '@/services/learningCacheService';
import { voiceAssistantService } from '@/services/voiceAssistantService';
import { Separator } from '@/components/ui/separator';

interface SessionData {
  id: string;
  user_id: string;
  ip_address: string | null;
  user_agent: string | null;
  device_name: string | null;
  last_active: string;
  created_at: string;
  username?: string | null;
  email?: string | null;
}

export default function Settings() {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [allSessions, setAllSessions] = useState<SessionData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Cache management
  const [cacheStats, setCacheStats] = useState<{ totalEntries: number; totalHits: number; oldestEntry: number | null; newestEntry: number | null } | null>(null);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [isExportingCache, setIsExportingCache] = useState(false);
  const [showCacheModal, setShowCacheModal] = useState(false);

  // Google AI Studio API Key
  const [googleApiKey, setGoogleApiKey] = useState('');
  const [showGoogleKey, setShowGoogleKey] = useState(false);
  const [isSavingGoogleKey, setIsSavingGoogleKey] = useState(false);

  const { profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!profile) {
      navigate('/login');
      return;
    }

    loadSessions();
    loadCacheStats();
    loadGoogleApiKey();
  }, [profile, navigate]);

  const loadSessions = async () => {
    setIsLoading(true);
    const mySessions = await sessionsApi.getMySessions();
    setSessions(mySessions);

    if (profile?.role === 'admin') {
      const all = await adminApi.getAllSessions();
      setAllSessions(all);
    }

    setIsLoading(false);
  };

  const loadCacheStats = async () => {
    try {
      const stats = await learningCacheService.getStats();
      setCacheStats({
        totalEntries: stats.totalEntries,
        totalHits: stats.totalHits,
        oldestEntry: stats.oldestEntry,
        newestEntry: stats.newestEntry,
      });
    } catch (err) {
      console.warn('Failed to load cache stats:', err);
    }
  };

  const loadGoogleApiKey = () => {
    try {
      const key = localStorage.getItem('zevronat_google_ai_studio_key');
      if (key) setGoogleApiKey(key);
    } catch {}
  };

  const getDeviceIcon = (userAgent: string | null) => {
    if (!userAgent) return <Monitor className="w-5 h-5" />;
    const ua = userAgent.toLowerCase();
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
      return <Smartphone className="w-5 h-5" />;
    }
    if (ua.includes('tablet') || ua.includes('ipad')) {
      return <Tablet className="w-5 h-5" />;
    }
    return <Monitor className="w-5 h-5" />;
  };

  const getDeviceName = (userAgent: string | null) => {
    if (!userAgent) return 'Unknown Device';
    const ua = userAgent.toLowerCase();

    if (ua.includes('chrome')) return 'Chrome Browser';
    if (ua.includes('firefox')) return 'Firefox Browser';
    if (ua.includes('safari')) return 'Safari Browser';
    if (ua.includes('edge')) return 'Edge Browser';
    if (ua.includes('opera')) return 'Opera Browser';

    if (ua.includes('windows')) return 'Windows PC';
    if (ua.includes('mac')) return 'Mac Computer';
    if (ua.includes('linux')) return 'Linux Computer';
    if (ua.includes('android')) return 'Android Device';
    if (ua.includes('iphone')) return 'iPhone';
    if (ua.includes('ipad')) return 'iPad';

    return 'Unknown Device';
  };

  const formatLastActive = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleSignOutSession = async (sessionId: string) => {
    const success = await sessionsApi.signOutSession(sessionId);
    if (success) {
      toast({
        title: '✅ Session Signed Out',
        description: 'The device has been signed out successfully.',
      });
      loadSessions();
    } else {
      toast({
        title: 'Sign Out Failed',
        description: 'Failed to sign out the session.',
        variant: 'destructive',
      });
    }
  };

  const handleSignOutAllOther = async () => {
    if (!confirm('Sign out all other devices? You will remain signed in on this device.')) return;

    const currentSessionId = sessions[0]?.id;
    if (!currentSessionId) {
      toast({
        title: 'Error',
        description: 'Could not identify current session.',
        variant: 'destructive',
      });
      return;
    }

    const success = await sessionsApi.signOutOtherSessions(currentSessionId);
    if (success) {
      toast({
        title: '✅ All Other Sessions Signed Out',
        description: 'You have been signed out from all other devices.',
      });
      loadSessions();
    } else {
      toast({
        title: 'Sign Out Failed',
        description: 'Failed to sign out other sessions.',
        variant: 'destructive',
      });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Passwords Do Not Match',
        description: 'Please make sure your new passwords match.',
        variant: 'destructive',
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: 'Password Too Short',
        description: 'Password must be at least 8 characters long.',
        variant: 'destructive',
      });
      return;
    }

    setIsChangingPassword(true);

    const result = await authApi.changePassword(currentPassword, newPassword);

    if (result.success) {
      toast({
        title: '✅ Password Changed',
        description: 'Your password has been updated successfully.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      toast({
        title: 'Password Change Failed',
        description: result.error || 'Failed to change password.',
        variant: 'destructive',
      });
    }

    setIsChangingPassword(false);
  };

  // Cache management functions
  const handleClearCache = async () => {
    if (!confirm('Clear all cached responses? This cannot be undone.')) return;
    setIsClearingCache(true);
    try {
      await learningCacheService.clearCache();
      toast({ title: '✅ Cache Cleared', description: 'Learning cache has been cleared.' });
      await loadCacheStats();
    } catch (err) {
      toast({ title: 'Failed to Clear Cache', description: String(err), variant: 'destructive' });
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleExportCache = async () => {
    setIsExportingCache(true);
    try {
      const data = await learningCacheService.exportCache();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `zevronat-learning-cache-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: '✅ Cache Exported', description: 'Learning cache saved to file.' });
    } catch (err) {
      toast({ title: 'Export Failed', description: String(err), variant: 'destructive' });
    } finally {
      setIsExportingCache(false);
    }
  };

  const handleImportCache = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await learningCacheService.importCache(text);
      toast({ title: '✅ Cache Imported', description: 'Learning cache restored from file.' });
      await loadCacheStats();
    } catch (err) {
      toast({ title: 'Import Failed', description: String(err), variant: 'destructive' });
    }
    e.target.value = '';
  };

  const handleSaveGoogleKey = async () => {
    if (!googleApiKey.trim()) {
      toast({ title: 'Enter API Key', description: 'Please enter a valid Google AI Studio API key.', variant: 'destructive' });
      return;
    }
    setIsSavingGoogleKey(true);
    try {
      voiceAssistantService.setGoogleApiKey(googleApiKey.trim());
      localStorage.setItem('zevronat_google_ai_studio_key', googleApiKey.trim());
      toast({ title: '✅ API Key Saved', description: 'Google AI Studio key stored locally.' });
    } catch (err) {
      toast({ title: 'Failed to Save', description: String(err), variant: 'destructive' });
    } finally {
      setIsSavingGoogleKey(false);
    }
  };

  const handleClearGoogleKey = () => {
    voiceAssistantService.clearGoogleApiKey();
    localStorage.removeItem('zevronat_google_ai_studio_key');
    setGoogleApiKey('');
    toast({ title: '✅ API Key Cleared', description: 'Google AI Studio key removed.' });
  };

  if (!profile) {
    return null;
  }

  const hasGoogleKey = !!googleApiKey.trim();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-indigo-50 dark:from-gray-950 dark:via-gray-950 dark:to-indigo-900/20 overflow-x-hidden w-full">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-3 sm:px-4 xl:px-6 py-3.5 flex items-center justify-between gap-2 max-w-full">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
              className="hover:scale-105 transition-all border shrink-0 h-8 px-2 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              <span className="hidden xs:inline">Back</span>
            </Button>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-blue-600 flex items-center justify-center shadow-lg shrink-0">
              <SettingsIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent truncate">Settings</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate hidden sm:block">Manage your account, cache, and AI preferences</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-3 sm:px-4 xl:px-6 py-6 max-w-5xl w-full">
        <Tabs defaultValue="security" className="w-full">
          <div className="w-full overflow-x-auto no-scrollbar pb-2">
            <TabsList className="inline-flex w-full sm:w-auto justify-start gap-1 p-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl min-w-full sm:min-w-0">
              <TabsTrigger
                value="security"
                className="flex-1 sm:flex-initial data-[state=active]:bg-indigo-500 data-[state=active]:text-white rounded-lg py-2 px-4 font-semibold text-xs sm:text-sm whitespace-nowrap"
              >
                <Shield className="w-3.5 h-3.5 mr-1.5" />
                Security
              </TabsTrigger>
              <TabsTrigger
                value="password"
                className="flex-1 sm:flex-initial data-[state=active]:bg-indigo-500 data-[state=active]:text-white rounded-lg py-2 px-4 font-semibold text-xs sm:text-sm whitespace-nowrap"
              >
                <Key className="w-3.5 h-3.5 mr-1.5" />
                Password
              </TabsTrigger>
              <TabsTrigger
                value="cache"
                className="flex-1 sm:flex-initial data-[state=active]:bg-indigo-500 data-[state=active]:text-white rounded-lg py-2 px-4 font-semibold text-xs sm:text-sm whitespace-nowrap"
              >
                <Brain className="w-3.5 h-3.5 mr-1.5" />
                Learning Cache
              </TabsTrigger>
              <TabsTrigger
                value="voice"
                className="flex-1 sm:flex-initial data-[state=active]:bg-indigo-500 data-[state=active]:text-white rounded-lg py-2 px-4 font-semibold text-xs sm:text-sm whitespace-nowrap"
              >
                <Mic className="w-3.5 h-3.5 mr-1.5" />
                Voice
              </TabsTrigger>
              {profile.role === 'admin' && (
                <TabsTrigger
                  value="admin-sessions"
                  className="flex-1 sm:flex-initial data-[state=active]:bg-indigo-500 data-[state=active]:text-white rounded-lg py-2 px-4 font-semibold text-xs sm:text-sm whitespace-nowrap"
                >
                  <Globe className="w-3.5 h-3.5 mr-1.5" />
                  All Sessions
                </TabsTrigger>
              )}
            </TabsList>
          </div>

          {/* Security Tab - Device Management */}
          <TabsContent value="security" className="space-y-6 mt-4">
            <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">Active Devices</CardTitle>
                    <CardDescription className="text-xs sm:text-sm mt-0.5">
                      Manage devices where you're currently signed in
                    </CardDescription>
                  </div>
                  {sessions.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSignOutAllOther}
                      className="border hover:bg-red-50 dark:hover:bg-red-900/30 hover:border-red-500/50 text-xs shrink-0 self-start sm:self-auto"
                    >
                      <LogOut className="w-3.5 h-3.5 mr-1.5" />
                      Sign Out All Others
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Loading devices...</p>
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="text-center py-8">
                    <Smartphone className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">No active sessions found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sessions.map((session, index) => (
                      <div
                        key={session.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-white/50 dark:bg-gray-800/50 transition-all hover:border-indigo-500/30"
                      >
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                            {getDeviceIcon(session.user_agent)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                {getDeviceName(session.user_agent)}
                              </h3>
                              {index === 0 && (
                                <Badge variant="default" className="text-[10px] py-0 px-1.5 h-4 font-bold bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                                  Current
                                </Badge>
                              )}
                            </div>
                            <div className="space-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                              {session.ip_address && (
                                <div className="flex items-center gap-1.5">
                                  <Globe className="w-3.5 h-3.5" />
                                  <span className="font-mono">{session.ip_address}</span>
                                </div>
                              )}
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                <span>Last active {formatLastActive(session.last_active)}</span>
                              </div>
                              <p className="text-[11px] truncate">
                                {session.user_agent || 'Unknown browser'}
                              </p>
                            </div>
                          </div>
                        </div>
                        {index !== 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSignOutSession(session.id)}
                            className="border hover:bg-red-50 dark:hover:bg-red-900/30 hover:border-red-500/50 text-xs self-end sm:self-center h-8"
                          >
                            <LogOut className="w-3.5 h-3.5 mr-1" />
                            Sign Out
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Password Tab */}
          <TabsContent value="password" className="space-y-6 mt-4">
            <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">Change Password</CardTitle>
                <CardDescription className="text-xs sm:text-sm mt-0.5">
                  Update your password to keep your account secure
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md w-full">
                  <div className="space-y-1.5">
                    <Label htmlFor="current-password" className="text-xs font-semibold">
                      Current Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="current-password"
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        className="pr-10 h-10 border text-xs sm:text-sm"
                        placeholder="Enter current password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                      >
                        {showCurrentPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="new-password" className="text-xs font-semibold">
                      New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={8}
                        className="pr-10 h-10 border text-xs sm:text-sm"
                        placeholder="Min 8 characters"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                      >
                        {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="confirm-password" className="text-xs font-semibold">
                      Confirm New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={8}
                        className="pr-10 h-10 border text-xs sm:text-sm"
                        placeholder="Confirm new password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                      >
                        {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isChangingPassword}
                    className="w-full h-11 bg-indigo-600 text-white font-semibold text-xs sm:text-sm mt-2 hover:bg-indigo-700"
                  >
                    {isChangingPassword ? 'Changing Password...' : 'Change Password'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Delete Account Section */}
            <Card className="border border-red-200 dark:border-red-800 bg-white dark:bg-gray-900 shadow-lg mt-4">
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-lg sm:text-xl font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Danger Zone
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Irreversible actions that will permanently affect your account
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-3">
                <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl">
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    Once you delete your account, there is no going back. All your data, conversations,
                    and settings will be permanently removed.
                  </p>
                </div>

                <DeleteAccountDialog
                  userId={profile.id}
                  username={profile.username || profile.email || undefined}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Learning Cache Tab */}
          <TabsContent value="cache" className="space-y-6 mt-4">
            <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">Learning Cache</CardTitle>
                    <CardDescription className="text-xs sm:text-sm mt-0.5">
                      Instant responses for repeated questions — no API calls needed
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Total Entries</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{cacheStats?.totalEntries || 0}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-green-600 dark:text-green-400">Cache Hits</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{cacheStats?.totalHits || 0}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">Hit Rate</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                      {cacheStats && cacheStats.totalEntries > 0
                        ? Math.round((cacheStats.totalHits / (cacheStats.totalEntries + cacheStats.totalHits)) * 100)
                        : 0}%
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">Oldest Entry</p>
                    <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                      {cacheStats?.oldestEntry
                        ? new Date(cacheStats.oldestEntry).toLocaleDateString()
                        : '—'}
                    </p>
                  </div>
                </div>

                <Separator className="my-2" />

                {/* Actions */}
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportCache}
                    disabled={isExportingCache || (cacheStats?.totalEntries || 0) === 0}
                    className="flex items-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Cache
                    {isExportingCache && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('cache-import')?.click()}
                    className="flex items-center gap-2"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Import Cache
                  </Button>
                  <input
                    id="cache-import"
                    type="file"
                    accept=".json"
                    onChange={handleImportCache}
                    className="hidden"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleClearCache}
                    disabled={isClearingCache || (cacheStats?.totalEntries || 0) === 0}
                    className="flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear All Cache
                    {isClearingCache && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  </Button>
                </div>

                <Separator className="my-2" />

                {/* Info */}
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    <strong className="text-gray-900 dark:text-white">How it works:</strong> When you ask a question, Zevronat AI first checks the local learning cache.
                    If a similar question was asked before, the cached response is returned instantly — no API call, no wait.
                    New responses are automatically cached for future use. Cache is stored in your browser's localStorage
                    with a 30-day TTL and 1000-entry LRU limit.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Terms Link */}
            <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg sm:text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">Terms & Conditions</CardTitle>
                    <CardDescription className="text-xs sm:text-sm mt-0.5">
                      Read the full Terms of Service
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/terms')}
                  className="flex items-center gap-2 w-full sm:w-auto"
                >
                  <FileText className="w-3.5 h-3.5" />
                  View Terms of Service
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Voice Tab */}
          <TabsContent value="voice" className="space-y-6 mt-4">
            <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Mic className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">Voice Mode</CardTitle>
                    <CardDescription className="text-xs sm:text-sm mt-0.5">
                      Configure AI voice preferences and premium Google Chirp 3 HD voices
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-6">
                {/* Browser Voices */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      <span className="text-base">🎙️</span>
                    </span>
                    Browser Voices (Free, Built-in)
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                    Uses your browser's built-in SpeechSynthesis API. No API key required.
                    Quality varies by browser and OS.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { id: 'natural', name: 'Natural', desc: 'Balanced, neutral tone' },
                      { id: 'warm', name: 'Warm', desc: 'Friendly, approachable' },
                      { id: 'professional', name: 'Professional', desc: 'Clear, authoritative' },
                      { id: 'energetic', name: 'Energetic', desc: 'Upbeat, enthusiastic' },
                      { id: 'deep', name: 'Deep', desc: 'Low, resonant voice' },
                    ].map(v => (
                      <Button
                        key={v.id}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start text-left p-3 h-auto"
                        onClick={() => voiceAssistantService.setVoiceProfile(v.id)}
                      >
                        <div>
                          <p className="font-medium text-sm">{v.name}</p>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400">{v.desc}</p>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator className="my-2" />

                {/* Google AI Studio Premium Voices */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                      <Layers className="w-4 h-4 text-white" />
                    </span>
                    Google AI Studio Voices (Premium)
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                    Chirp 3 HD voices — ultra-realistic, expressive, multilingual.
                    Requires your own Google AI Studio API key (free at <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer" className="underline text-indigo-600 dark:text-indigo-400 hover:text-indigo-500">aistudio.google.com</a>).
                  </p>

                  <div className="space-y-3">
                    <div className="relative">
                      <Label className="text-xs font-semibold mb-1 block">Google AI Studio API Key</Label>
                      <div className="relative">
                        <Input
                          type={showGoogleKey ? 'text' : 'password'}
                          value={googleApiKey}
                          onChange={(e) => setGoogleApiKey(e.target.value)}
                          placeholder={hasGoogleKey ? '••••••••••••••••' : 'Enter your Google AI Studio API key'}
                          className="pr-10 h-10 text-xs sm:text-sm"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowGoogleKey(!showGoogleKey)}
                          className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                        >
                          {showGoogleKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={handleSaveGoogleKey}
                        disabled={isSavingGoogleKey || !googleApiKey.trim()}
                        className="flex items-center gap-2"
                      >
                        <Key className="w-3.5 h-3.5" />
                        {hasGoogleKey ? 'Update Key' : 'Save Key'}
                        {isSavingGoogleKey && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                      </Button>
                      {hasGoogleKey && (
                        <Button
                          variant="outline"
                          onClick={handleClearGoogleKey}
                          className="text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Key
                        </Button>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                      {hasGoogleKey
                        ? '✅ Premium voices enabled. Use Voice Mode to select Chirp 3 HD voices (Zephyr, Puck, Charon, Koe, Fenrir, Leda, Aoede).'
                        : '🔒 Premium voices locked. Add your Google AI Studio API key to unlock Chirp 3 HD voices.'}
                    </p>
                  </div>
                </div>

                <Separator className="my-2" />

                {/* Voice Profiles */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    </span>
                    Available Premium Voices
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {[
                      { id: 'zephyr', name: 'Zephyr', desc: 'Bright & energetic' },
                      { id: 'puck', name: 'Puck', desc: 'Playful & dynamic' },
                      { id: 'charon', name: 'Charon', desc: 'Deep & authoritative' },
                      { id: 'koe', name: 'Koe', desc: 'Warm & friendly' },
                      { id: 'fenrir', name: 'Fenrir', desc: 'Strong & confident' },
                      { id: 'leda', name: 'Leda', desc: 'Calm & soothing' },
                      { id: 'aoede', name: 'Aoede', desc: 'Melodic & expressive' },
                    ].map(v => (
                      <Button
                        key={v.id}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start text-left p-3 h-auto"
                        onClick={() => voiceAssistantService.setVoiceProfile(`google-${v.id}`)}
                        disabled={!hasGoogleKey}
                      >
                        <div>
                          <p className="font-medium text-sm">{v.name}</p>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400">{v.desc}</p>
                        </div>
                      </Button>
                    ))}
                  </div>
                  {!hasGoogleKey && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-2">
                      Add your Google AI Studio API key above to enable these premium voices.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admin Sessions Tab */}
          {profile.role === 'admin' && (
            <TabsContent value="admin-sessions" className="space-y-6 mt-4">
              <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 bg-clip-text text-transparent">All User Sessions</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    View active sessions across all accounts
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                  {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-8">
                      <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
                      <p className="text-xs text-gray-500 dark:text-gray-400">Loading sessions...</p>
                    </div>
                  ) : allSessions.length === 0 ? (
                    <div className="text-center py-8">
                      <Globe className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                      <p className="text-xs text-gray-500 dark:text-gray-400">No active sessions found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {allSessions.map((session) => (
                        <div
                          key={session.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-xl"
                        >
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                              {getDeviceIcon(session.user_agent)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                  {session.username || session.email || 'Unknown User'}
                                </h3>
                                <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4">
                                  {getDeviceName(session.user_agent)}
                                </Badge>
                              </div>
                              <div className="space-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                                {session.ip_address && (
                                  <div className="flex items-center gap-1.5">
                                    <Globe className="w-3.5 h-3.5" />
                                    <span className="font-mono text-indigo-600 dark:text-indigo-400">{session.ip_address}</span>
                                  </div>
                                )}
                                <div className="flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>Last active {formatLastActive(session.last_active)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}