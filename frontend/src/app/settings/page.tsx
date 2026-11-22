
"use client";

import { useEffect, useState } from "react";
import {
  GitBranch,
  Plus,
  Trash2,
  ShieldCheck,
  RefreshCw,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Lock,
  Settings as SettingsIcon,
  User,
  Bell,
  Palette,
  Database,
  Download,
  Mail,
  Moon,
  Sun,
  Save,
  KeyRound,
  Monitor,
  Info,
} from "lucide-react";

import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { authenticatedFetch } from "@/lib/api";

interface GitHubConnection {
  id: string;
  github_user_id: number;
  github_username: string;
  created_at: string;
  updated_at: string;
}

interface ProfileSettings {
  displayName: string;
  email: string;
}

interface NotificationSettings {
  auditCompleted: boolean;
  pullRequestAlerts: boolean;
  securityAlerts: boolean;
}

interface AppPreferences {
  theme: "light" | "dark" | "system";
  defaultLanguage: string;
  compactDashboard: boolean;
}

const DEFAULT_PROFILE: ProfileSettings = {
  displayName: "",
  email: "",
};

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  auditCompleted: true,
  pullRequestAlerts: true,
  securityAlerts: true,
};

const DEFAULT_PREFERENCES: AppPreferences = {
  theme: "light",
  defaultLanguage: "Python",
  compactDashboard: false,
};

export default function SettingsPage() {
  const [connections, setConnections] = useState<GitHubConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnectingId, setDisconnectingId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profile, setProfile] = useState<ProfileSettings>(DEFAULT_PROFILE);
  const [notifications, setNotifications] =
    useState<NotificationSettings>(DEFAULT_NOTIFICATIONS);
  const [preferences, setPreferences] =
    useState<AppPreferences>(DEFAULT_PREFERENCES);

  const [profileSaved, setProfileSaved] = useState(false);

  // Load connected GitHub accounts.
  async function fetchConnections() {
    setLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch("/github/connections");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load GitHub accounts.");
      }

      setConnections(data.connections || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load GitHub accounts."
      );
    } finally {
      setLoading(false);
    }
  }

  // Load locally saved settings.
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem("auditor_profile_settings");
      const savedNotifications = localStorage.getItem(
        "auditor_notification_settings"
      );
      const savedPreferences = localStorage.getItem(
        "auditor_app_preferences"
      );

      if (savedProfile) {
        setProfile({
          ...DEFAULT_PROFILE,
          ...JSON.parse(savedProfile),
        });
      }

      if (savedNotifications) {
        setNotifications({
          ...DEFAULT_NOTIFICATIONS,
          ...JSON.parse(savedNotifications),
        });
      }

      if (savedPreferences) {
        setPreferences({
          ...DEFAULT_PREFERENCES,
          ...JSON.parse(savedPreferences),
        });
      }
    } catch {
      console.error("Unable to load saved settings.");
    }
  }, []);

  // Connect another GitHub account using OAuth.
  async function connectGitHub() {
    setConnecting(true);
    setError("");
    setSuccess("");

    try {
      const response = await authenticatedFetch("/github/login", {
        method: "GET",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to connect GitHub.");
      }

      if (!data.authorization_url) {
        throw new Error("GitHub authorization URL was not returned.");
      }

      window.location.href = data.authorization_url;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect GitHub."
      );
      setConnecting(false);
    }
  }

  // Disconnect a specific GitHub account.
  async function disconnectAccount(account: GitHubConnection) {
    const confirmed = window.confirm(
      `Disconnect @${account.github_username} from GitHub Auditor?\n\nPreviously collected repositories, pull requests, and code chunks will be preserved.`
    );

    if (!confirmed) return;

    setDisconnectingId(account.id);
    setError("");
    setSuccess("");

    try {
      const response = await authenticatedFetch(
        `/github/connections/${encodeURIComponent(account.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to disconnect this account.");
      }

      setSuccess(
        data.message ||
          `@${account.github_username} was disconnected successfully.`
      );

      await fetchConnections();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to disconnect this account."
      );
    } finally {
      setDisconnectingId("");
    }
  }

  // Save profile settings locally.
  function saveProfile() {
    try {
      localStorage.setItem(
        "auditor_profile_settings",
        JSON.stringify(profile)
      );
      setProfileSaved(true);
      setSuccess("Profile preferences saved in this browser.");
      setTimeout(() => setProfileSaved(false), 3000);
    } catch {
      setError("Unable to save profile preferences.");
    }
  }

  // Save notification preferences locally.
  function updateNotification(
    key: keyof NotificationSettings,
    value: boolean
  ) {
    const updated = { ...notifications, [key]: value };
    setNotifications(updated);

    try {
      localStorage.setItem(
        "auditor_notification_settings",
        JSON.stringify(updated)
      );
      setSuccess("Notification preferences saved.");
    } catch {
      setError("Unable to save notification preferences.");
    }
  }

  // Save application preferences locally.
  function updatePreference<K extends keyof AppPreferences>(
    key: K,
    value: AppPreferences[K]
  ) {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);

    try {
      localStorage.setItem(
        "auditor_app_preferences",
        JSON.stringify(updated)
      );
      setSuccess("Application preferences saved.");
    } catch {
      setError("Unable to save application preferences.");
    }
  }

  // Export available settings and GitHub connection information.
  function exportData() {
    const exportData = {
      exportedAt: new Date().toISOString(),
      profilePreferences: profile,
      notificationPreferences: notifications,
      applicationPreferences: preferences,
      githubConnections: connections.map((account) => ({
        github_username: account.github_username,
        github_user_id: account.github_user_id,
        connected_at: account.created_at,
      })),
      note: "This export contains settings and GitHub connection metadata only. It does not contain repository source code, pull requests, or tokens.",
    };

    const blob = new Blob(
      [JSON.stringify(exportData, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "github-auditor-settings-export.json";
    link.click();

    URL.revokeObjectURL(url);
    setSuccess("Settings export downloaded successfully.");
  }

  // Password management is not connected to Supabase Auth yet.
  function handlePasswordManagement() {
    setError(
      "Password management is not connected yet. Supabase Auth integration is required."
    );
  }

  // Account deletion is intentionally not connected yet.
  function handleAccountDeletion() {
    setError(
      "Account deletion is not available yet. A secure backend deletion workflow must be implemented first."
    );
  }

  function formatDate(date: string) {
    if (!date) return "Unknown";

    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  useEffect(() => {
    void fetchConnections();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-64 min-h-screen">
        <Topbar />

        <div className="space-y-8 p-8">

          {/* Page Heading */}
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <SettingsIcon size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Settings
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage your profile, security, notifications and application.
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
              <button
                onClick={() => setError("")}
                className="ml-auto font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
              <p>{success}</p>
              <button
                onClick={() => setSuccess("")}
                className="ml-auto font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* 1. Profile Settings */}
          <section
            id="profile"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                <User size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Profile Settings
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your display information.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Display Name
                </label>
                <input
                  type="text"
                  value={profile.displayName}
                  onChange={(e) =>
                    setProfile({ ...profile, displayName: e.target.value })
                  }
                  placeholder="Enter your display name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  placeholder="Enter your email"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                onClick={saveProfile}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Save size={16} />
                Save Profile Preferences
              </button>

              {profileSaved && (
                <span className="text-sm font-medium text-emerald-600">
                  Saved
                </span>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
              <Info size={15} className="mt-0.5 shrink-0" />
              These are local display preferences. They do not change your
              actual Supabase account name or email.
            </p>
          </section>

          {/* 2. GitHub Accounts */}
          <section
            id="github"
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-slate-100 p-3 text-slate-800">
                  <GitBranch size={25} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    GitHub Accounts
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Manage the GitHub accounts connected to your workspace.
                  </p>
                </div>
              </div>

              <button
                onClick={fetchConnections}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Connected Accounts
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {connections.length} GitHub account(s) connected.
                  </p>
                </div>

                <button
                  onClick={connectGitHub}
                  disabled={connecting || disconnectingId !== ""}
                  className="flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={17} />
                  {connecting ? "Connecting..." : "Connect Another Account"}
                </button>
              </div>

              {loading && (
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading your GitHub accounts...
                </div>
              )}

              {!loading && connections.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                  <GitBranch size={36} className="mx-auto text-slate-400" />
                  <h3 className="mt-4 font-semibold text-slate-800">
                    No GitHub accounts connected
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Connect your GitHub account to start managing repositories.
                  </p>
                  <button
                    onClick={connectGitHub}
                    disabled={connecting}
                    className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {connecting ? "Connecting..." : "Connect GitHub"}
                  </button>
                </div>
              )}

              {!loading && connections.length > 0 && (
                <div className="space-y-4">
                  {connections.map((account) => (
                    <div
                      key={account.id}
                      className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 p-5 transition hover:border-blue-200 hover:bg-slate-50/70 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-4">
                        <div className="rounded-full bg-slate-900 p-3 text-white">
                          <GitBranch size={25} />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-slate-900">
                              @{account.github_username}
                            </h3>
                            <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={12} />
                              Connected
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-slate-500">
                            GitHub User ID: {account.github_user_id}
                          </p>

                          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                            <CalendarDays size={14} />
                            Connected on {formatDate(account.created_at)}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => disconnectAccount(account)}
                        disabled={disconnectingId !== "" || connecting}
                        className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                        {disconnectingId === account.id
                          ? "Disconnecting..."
                          : "Disconnect"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 3. Security & Privacy */}
          <section
            id="security"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Security & Privacy
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Information about account and GitHub access security.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-4">
                <Lock size={20} className="mt-0.5 shrink-0 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Encrypted GitHub Tokens
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    GitHub access tokens are encrypted before being stored by
                    the backend. They are not displayed on this page.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-4">
                <ShieldCheck
                  size={20}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Account Separation
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Connected GitHub accounts are associated with your
                    authenticated GitHub Auditor user account.
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <KeyRound size={20} className="mt-0.5 text-blue-600" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Password Management
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Password changes require Supabase Auth integration.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handlePasswordManagement}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Password Options
                </button>
              </div>
            </div>
          </section>

          {/* 4. Notifications */}
          <section
            id="notifications"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
                <Bell size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Notifications
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose which application alerts you want to enable.
                </p>
              </div>
            </div>

            <div className="mt-6 divide-y divide-slate-100">
              {[
                {
                  key: "auditCompleted" as const,
                  title: "Audit Completed",
                  description: "Get notified when a repository audit finishes.",
                },
                {
                  key: "pullRequestAlerts" as const,
                  title: "Pull Request Alerts",
                  description: "Receive alerts about pull request activity.",
                },
                {
                  key: "securityAlerts" as const,
                  title: "Security Alerts",
                  description: "Receive alerts about detected security issues.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-5"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications[item.key]}
                    onClick={() =>
                      updateNotification(
                        item.key,
                        !notifications[item.key]
                      )
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      notifications[item.key]
                        ? "bg-blue-600"
                        : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        notifications[item.key]
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-slate-500">
              These preferences are saved locally. Actual email or push
              notifications require a notification service.
            </p>
          </section>

          {/* 5. Application Preferences */}
          <section
            id="preferences"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
                <Palette size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Application Preferences
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Customize how GitHub Auditor behaves.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Monitor size={17} />
                  Appearance
                </label>

                <select
                  value={preferences.theme}
                  onChange={(e) =>
                    updatePreference(
                      "theme",
                      e.target.value as AppPreferences["theme"]
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System Default</option>
                </select>
                <p className="mt-2 text-xs text-slate-500">
                  Saves your preferred theme. Global theme switching is not
                  connected yet.
                </p>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <GitBranch size={17} />
                  Default Programming Language
                </label>

                <select
                  value={preferences.defaultLanguage}
                  onChange={(e) =>
                    updatePreference("defaultLanguage", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option>Python</option>
                  <option>JavaScript</option>
                  <option>TypeScript</option>
                  <option>Java</option>
                  <option>C++</option>
                  <option>C#</option>
                  <option>Go</option>
                  <option>PHP</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Compact Dashboard
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Save your preference for a more compact dashboard layout.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={preferences.compactDashboard}
                onClick={() =>
                  updatePreference(
                    "compactDashboard",
                    !preferences.compactDashboard
                  )
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  preferences.compactDashboard
                    ? "bg-blue-600"
                    : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    preferences.compactDashboard
                      ? "left-6"
                      : "left-1"
                  }`}
                />
              </button>
            </div>
          </section>

          {/* 6. Data & Account Management */}
          <section
            id="data"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-100 p-3 text-cyan-700">
                <Database size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Data & Account Management
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Export available settings and manage your account.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <Download size={21} className="mt-0.5 text-blue-600" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Export Settings
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Download your preferences and connected GitHub account
                      metadata as a JSON file.
                    </p>
                  </div>
                </div>

                <button
                  onClick={exportData}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Download size={16} />
                  Export Data
                </button>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-lg border border-red-200 bg-red-50/50 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <Trash2 size={21} className="mt-0.5 text-red-600" />
                  <div>
                    <h3 className="text-sm font-semibold text-red-800">
                      Delete Account
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Permanently deleting an account requires a secure
                      backend deletion workflow.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleAccountDeletion}
                  className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                >
                  Account Deletion Options
                </button>
              </div>
            </div>
          </section>

          {/* Connection Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Connection Summary
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-blue-50 p-5">
                <p className="text-sm text-blue-700">
                  Connected GitHub Accounts
                </p>
                <p className="mt-2 text-3xl font-bold text-blue-900">
                  {connections.length}
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 p-5">
                <p className="text-sm text-emerald-700">
                  Connection Status
                </p>
                <p className="mt-2 text-xl font-bold text-emerald-900">
                  {connections.length > 0 ? "Active" : "No Accounts"}
                </p>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
