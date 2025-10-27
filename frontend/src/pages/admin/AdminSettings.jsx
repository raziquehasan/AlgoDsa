import React, { useState, useEffect } from 'react';
import { 
  Save, 
  RefreshCw, 
  Database,
  Server,
  Mail,
  Shield,
  Globe,
  Clock,
  Users,
  FileText,
  AlertTriangle,
  CheckCircle,
  Monitor,
  HardDrive,
  Cpu,
  Activity,
  Download,
  Upload,
  Trash2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import adminAxios from '../../utils/adminAxios';

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [systemInfo, setSystemInfo] = useState(null);
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    general: {
      siteName: 'AlgoHaven',
      siteDescription: 'Master Data Structures and Algorithms',
      maintenanceMode: false,
      registrationEnabled: true,
      maxSubmissionsPerDay: 100
    },
    judge: {
      timeLimit: 5000,
      memoryLimit: 256,
      enabledLanguages: ['javascript', 'python', 'java', 'cpp', 'c'],
      judgeServerUrl: 'http://localhost:2358'
    },
    email: {
      smtpHost: '',
      smtpPort: 587,
      smtpUser: '',
      smtpPassword: '',
      fromEmail: '',
      enableEmailNotifications: false
    },
    security: {
      sessionTimeout: 24,
      maxLoginAttempts: 5,
      passwordMinLength: 8,
      requireEmailVerification: false,
      enableTwoFactor: false
    }
  });

  useEffect(() => {
    fetchSettings();
    fetchSystemInfo();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await adminAxios.get('/admin/settings');
      setSettings(response.data.settings);
    } catch (error) {
      console.error('Settings error:', error);
      toast.error('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemInfo = async () => {
    try {
      const response = await adminAxios.get('/admin/system-info');
      setSystemInfo(response.data.systemInfo);
    } catch (error) {
      console.error('System info error:', error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminAxios.put('/admin/settings', { settings });
      toast.success('Settings saved successfully');
    } catch (error) {
      console.error('Save settings error:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const testJudgeConnection = async () => {
    try {
      await adminAxios.post('/admin/settings/test-judge');
      toast.success('Judge server connection successful');
    } catch (error) {
      toast.error('Judge server connection failed');
    }
  };

  const testEmailConnection = async () => {
    try {
      await adminAxios.post('/admin/settings/test-email', settings.email);
      toast.success('Email configuration test successful');
    } catch (error) {
      toast.error('Email configuration test failed');
    }
  };

  const exportSettings = async () => {
    try {
      const dataStr = JSON.stringify(settings, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `algohaven-settings-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Settings exported successfully');
    } catch (error) {
      toast.error('Failed to export settings');
    }
  };

  const importSettings = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target.result);
          setSettings(importedSettings);
          toast.success('Settings imported successfully');
        } catch (error) {
          toast.error('Invalid settings file');
        }
      };
      reader.readAsText(file);
    }
  };

  const clearCache = async () => {
    try {
      await adminAxios.post('/admin/clear-cache');
      toast.success('Cache cleared successfully');
    } catch (error) {
      toast.error('Failed to clear cache');
    }
  };

  const SettingCard = ({ title, icon: Icon, children }) => (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
      <div className="flex items-center mb-4">
        <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
      </div>
      {children}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'judge', label: 'Judge', icon: Server },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'system', label: 'System Monitor', icon: Monitor }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              System Settings
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Configure your AlgoHaven platform settings
            </p>
          </div>
          <div className="flex space-x-3">
            <Button onClick={exportSettings} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <label className="cursor-pointer">
              <Button variant="outline" as="span">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
              <input
                type="file"
                accept=".json"
                onChange={importSettings}
                className="hidden"
              />
            </label>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {saving ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Settings
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-slate-200 dark:border-slate-700">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'system' && systemInfo && (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
            {/* Server Info */}
            <SettingCard title="Server Information" icon={Server}>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Node Version:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{systemInfo.server.nodeVersion}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Platform:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{systemInfo.server.platform}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Architecture:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{systemInfo.server.arch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Uptime:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{formatUptime(systemInfo.server.uptime)}</span>
                </div>
              </div>
            </SettingCard>

            {/* Memory Usage */}
            <SettingCard title="Memory Usage" icon={HardDrive}>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">RSS:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{formatBytes(systemInfo.server.memoryUsage.rss)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Heap Used:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{formatBytes(systemInfo.server.memoryUsage.heapUsed)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Heap Total:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{formatBytes(systemInfo.server.memoryUsage.heapTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">External:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{formatBytes(systemInfo.server.memoryUsage.external)}</span>
                </div>
              </div>
            </SettingCard>

            {/* Database Info */}
            <SettingCard title="Database Status" icon={Database}>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 dark:text-slate-400">Connection:</span>
                  <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                    systemInfo.database.connected 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                  }`}>
                    {systemInfo.database.connected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Users:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{systemInfo.database.collections.users}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Problems:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{systemInfo.database.collections.problems}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Submissions:</span>
                  <span className="text-slate-900 dark:text-white font-medium">{systemInfo.database.collections.submissions}</span>
                </div>
              </div>
            </SettingCard>

            {/* System Actions */}
            <div className="lg:col-span-2 xl:col-span-3">
              <SettingCard title="System Actions" icon={Activity}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button onClick={clearCache} variant="outline" className="w-full">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear Cache
                  </Button>
                  <Button onClick={fetchSystemInfo} variant="outline" className="w-full">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh Info
                  </Button>
                  <Button onClick={() => window.location.reload()} variant="outline" className="w-full">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Restart Frontend
                  </Button>
                </div>
              </SettingCard>
            </div>
          </div>
        )}

        {activeTab !== 'system' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* General Settings */}
            {activeTab === 'general' && (
              <SettingCard title="General Settings" icon={Globe}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Site Name
                </label>
                <input
                  type="text"
                  value={settings.general.siteName}
                  onChange={(e) => handleInputChange('general', 'siteName', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Site Description
                </label>
                <textarea
                  value={settings.general.siteDescription}
                  onChange={(e) => handleInputChange('general', 'siteDescription', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Maintenance Mode
                </label>
                <input
                  type="checkbox"
                  checked={settings.general.maintenanceMode}
                  onChange={(e) => handleInputChange('general', 'maintenanceMode', e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Registration Enabled
                </label>
                <input
                  type="checkbox"
                  checked={settings.general.registrationEnabled}
                  onChange={(e) => handleInputChange('general', 'registrationEnabled', e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </div>
            </div>
              </SettingCard>
            )}

            {/* Judge Settings */}
            {activeTab === 'judge' && (
              <SettingCard title="Judge Configuration" icon={Server}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Judge Server URL
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={settings.judge.judgeServerUrl}
                    onChange={(e) => handleInputChange('judge', 'judgeServerUrl', e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                  <Button onClick={testJudgeConnection} variant="outline" size="sm">
                    Test
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Time Limit (ms)
                  </label>
                  <input
                    type="number"
                    value={settings.judge.timeLimit}
                    onChange={(e) => handleInputChange('judge', 'timeLimit', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Memory Limit (MB)
                  </label>
                  <input
                    type="number"
                    value={settings.judge.memoryLimit}
                    onChange={(e) => handleInputChange('judge', 'memoryLimit', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
              </SettingCard>
            )}

            {/* Email Settings */}
            {activeTab === 'email' && (
              <SettingCard title="Email Configuration" icon={Mail}>
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Enable Email Notifications
                </label>
                <input
                  type="checkbox"
                  checked={settings.email.enableEmailNotifications}
                  onChange={(e) => handleInputChange('email', 'enableEmailNotifications', e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    SMTP Host
                  </label>
                  <input
                    type="text"
                    value={settings.email.smtpHost}
                    onChange={(e) => handleInputChange('email', 'smtpHost', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    SMTP Port
                  </label>
                  <input
                    type="number"
                    value={settings.email.smtpPort}
                    onChange={(e) => handleInputChange('email', 'smtpPort', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  From Email
                </label>
                <div className="flex space-x-2">
                  <input
                    type="email"
                    value={settings.email.fromEmail}
                    onChange={(e) => handleInputChange('email', 'fromEmail', e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                  <Button onClick={testEmailConnection} variant="outline" size="sm">
                    Test
                  </Button>
                </div>
              </div>
            </div>
              </SettingCard>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <SettingCard title="Security Settings" icon={Shield}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Session Timeout (hours)
                </label>
                <input
                  type="number"
                  value={settings.security.sessionTimeout}
                  onChange={(e) => handleInputChange('security', 'sessionTimeout', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Max Login Attempts
                  </label>
                  <input
                    type="number"
                    value={settings.security.maxLoginAttempts}
                    onChange={(e) => handleInputChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Min Password Length
                  </label>
                  <input
                    type="number"
                    value={settings.security.passwordMinLength}
                    onChange={(e) => handleInputChange('security', 'passwordMinLength', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Require Email Verification
                </label>
                <input
                  type="checkbox"
                  checked={settings.security.requireEmailVerification}
                  onChange={(e) => handleInputChange('security', 'requireEmailVerification', e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </div>
            </div>
              </SettingCard>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSettings;
