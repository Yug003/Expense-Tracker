import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import Sidebar, { NAV_ITEMS } from './Sidebar';
import Header from './Header';
import TransactionModal from '../transactions/TransactionModal';

export default function MainLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [txModalState, setTxModalState] = useState({
    isOpen: false,
    defaultType: 'expense',
    editingTransaction: null,
  });

  const openAddTransaction = (defaultType = 'expense') => {
    setTxModalState({
      isOpen: true,
      defaultType,
      editingTransaction: null,
    });
  };

  const openEditTransaction = (transaction) => {
    setTxModalState({
      isOpen: true,
      defaultType: transaction.type,
      editingTransaction: transaction,
    });
  };

  const closeTransactionModal = () => {
    setTxModalState((prev) => ({ ...prev, isOpen: false, editingTransaction: null }));
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenAddTransaction={openAddTransaction}
        />

        <main className="flex-1 px-4 py-5 pb-28 sm:px-6 sm:py-6 lg:pb-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={{ openAddTransaction, openEditTransaction }} />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <TransactionModal
        isOpen={txModalState.isOpen}
        onClose={closeTransactionModal}
        defaultType={txModalState.defaultType}
        editingTransaction={txModalState.editingTransaction}
      />
    </div>
  );
}
