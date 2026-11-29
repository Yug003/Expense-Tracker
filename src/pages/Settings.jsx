import { useRef, useState } from 'react';
import {
  User,
  Sliders,
  Database,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Sun,
  Moon,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useExpenses } from '../hooks/useExpenses';
import { CURRENCY_CONFIG, DATE_FORMATS } from '../utils/formatters';
import { exportJSONData } from '../utils/exportCSV';

const AVATAR_COLORS = [
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
];

export default function Settings() {
  const {
    transactions,
    budgets,
    profile,
    preferences,
    updateProfile,
    updatePreferences,
    clearAllTransactions,
    resetToDemoData,
    importApplicationData,
  } = useExpenses();

  const fileInputRef = useRef(null);

  const [profileForm, setProfileForm] = useState({
    name: profile.name,
    email: profile.email,
    avatarColor: profile.avatarColor || '#4F46E5',
  });
  const [profileErrors, setProfileErrors] = useState({});

  const [confirmAction, setConfirmAction] = useState(null); // 'clear' | 'reset' | null

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const errs = {};
    if (!profileForm.name.trim()) {
      errs.name = 'Display name cannot be empty.';
    }
    if (!profileForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
      errs.email = 'Enter a valid email address.';
    }
    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }
    setProfileErrors({});
    updateProfile(profileForm);
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      transactions,
      budgets,
      profile,
      preferences,
    };
    exportJSONData(
      payload,
      `ledgerflow-backup-${new Date().toISOString().slice(0, 10)}.json`
    );
    toast.success('Full application backup exported as JSON');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        importApplicationData(parsed);
      } catch {
        toast.error('Could not parse JSON file. Ensure it is a valid backup.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Settings */}
        <Card>
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Profile Settings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage your local display profile and avatar
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-xs"
                style={{ backgroundColor: profileForm.avatarColor }}
              >
                {profile.initials}
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  Avatar Accent Color
                </p>
                <div className="flex items-center gap-2">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        setProfileForm((p) => ({ ...p, avatarColor: color }))
                      }
                      aria-label={`Select avatar color ${color}`}
                      className="flex h-6 w-6 items-center justify-center rounded-full transition-transform hover:scale-110"
                      style={{ backgroundColor: color }}
                    >
                      {profileForm.avatarColor === color && (
                        <Check className="h-3.5 w-3.5 text-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Input
              label="Display Name"
              value={profileForm.name}
              onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              error={profileErrors.name}
              required
            />

            <Input
              label="Email Address"
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
              error={profileErrors.email}
              required
            />

            <div className="flex justify-end pt-1">
              <Button type="submit" size="sm">
                Save Profile
              </Button>
            </div>
          </form>
        </Card>

        {/* Preferences */}
        <Card>
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <Sliders className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure display currency, date formatting, and theme
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <Select
              label="Default Currency"
              value={preferences.currency}
              onChange={(e) => updatePreferences({ currency: e.target.value })}
              options={Object.values(CURRENCY_CONFIG).map((c) => ({
                value: c.code,
                label: c.label,
              }))}
            />

            <Select
              label="Date Format"
              value={preferences.dateFormat}
              onChange={(e) => updatePreferences({ dateFormat: e.target.value })}
              options={DATE_FORMATS}
            />

            <div>
              <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Appearance Theme
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updatePreferences({ theme: 'light' })}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-semibold transition-all ${
                    preferences.theme === 'light'
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Sun className="h-4 w-4" />
                  <span>Light Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => updatePreferences({ theme: 'dark' })}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-semibold transition-all ${
                    preferences.theme === 'dark'
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Moon className="h-4 w-4" />
                  <span>Dark Mode</span>
                </button>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Data Management & JSON Backup */}
      <Card>
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Database className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Application Data & Backup
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All records are stored locally in browser localStorage ({transactions.length}{' '}
              transactions, {budgets.length} budgets).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Export JSON Backup
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Download transactions, budgets, and preferences as a JSON file.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-4 w-full"
              onClick={handleExportJSON}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Import JSON Data
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Restore from a previously exported LedgerFlow JSON backup.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <Button
              variant="outline"
              size="sm"
              className="mt-4 w-full"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import JSON</span>
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Restore Demo Data
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Reset transactions and budgets back to the 6-month demo dataset.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4 w-full"
              onClick={() => setConfirmAction('reset')}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Data</span>
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-red-200/70 bg-red-50/40 p-4 dark:border-red-500/20 dark:bg-red-500/5">
            <div>
              <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">
                Clear Transactions
              </h3>
              <p className="mt-1 text-xs text-red-600/80 dark:text-red-300/80">
                Permanently remove all recorded transactions from localStorage.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              className="mt-4 w-full"
              onClick={() => setConfirmAction('clear')}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All Data</span>
            </Button>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={confirmAction === 'reset'}
        onClose={() => setConfirmAction(null)}
        onConfirm={resetToDemoData}
        title="Restore Default Demo Data"
        message="This will replace your current transactions and budgets with the built-in 6-month demo dataset. Export a JSON backup first if you want to keep your changes."
        confirmLabel="Restore Demo Data"
        variant="primary"
      />

      <ConfirmDialog
        isOpen={confirmAction === 'clear'}
        onClose={() => setConfirmAction(null)}
        onConfirm={clearAllTransactions}
        title="Clear All Transactions"
        message="Are you sure you want to delete every transaction? Your dashboard totals will reset to zero and this cannot be undone without a JSON backup."
        confirmLabel="Clear All Transactions"
        variant="danger"
      />
    </div>
  );
}
