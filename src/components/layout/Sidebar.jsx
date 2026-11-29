import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Calendar,
  X,
} from 'lucide-react';
import { useExpenses } from '../../hooks/useExpenses';
import { getMonthLabel } from '../../utils/formatters';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { profile, selectedPeriod } = useExpenses();
  const monthLabel = getMonthLabel(selectedPeriod.month, selectedPeriod.year);

  const sidebarContent = (isCollapsed, isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900">
      <div>
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-slate-200/80 px-4 dark:border-slate-800 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <NavLink
            to="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Wallet className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="block truncate text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  LedgerFlow
                </span>
                <span className="block truncate text-[11px] font-medium text-slate-400">
                  Personal Finance
                </span>
              </div>
            )}
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Active Month Indicator */}
        <div className="px-3 pt-4">
          <div
            className={`flex items-center rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300 ${
              isCollapsed ? 'justify-center px-0' : 'gap-2.5'
            }`}
            title={`Active Period: ${monthLabel}`}
          >
            <Calendar className="h-4 w-4 shrink-0" />
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
                  Active Period
                </p>
                <p className="truncate text-xs font-semibold">{monthLabel}</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 space-y-1 px-3" aria-label="Primary Navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={isMobile ? onCloseMobile : undefined}
              title={isCollapsed ? label : undefined}
              className={({ isActive }) =>
                `group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  isCollapsed ? 'justify-center' : 'gap-3'
                } ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!isCollapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Expand Button (when collapsed) & Profile Section */}
      <div className="border-t border-slate-200/80 p-3 dark:border-slate-800">
        {!isMobile && isCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mb-3 flex w-full items-center justify-center rounded-xl py-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        <NavLink
          to="/settings"
          onClick={isMobile ? onCloseMobile : undefined}
          className={`flex items-center rounded-xl p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/70 ${
            isCollapsed ? 'justify-center' : 'gap-3'
          }`}
          title={`${profile.name} (${profile.email})`}
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: profile.avatarColor || '#4F46E5' }}
          >
            {profile.initials || 'AS'}
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {profile.name}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {profile.email}
              </p>
            </div>
          )}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:flex lg:shrink-0 lg:flex-col border-r border-slate-200/80 transition-all duration-200 dark:border-slate-800 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        {sidebarContent(collapsed, false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            {sidebarContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
