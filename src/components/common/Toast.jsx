import { Toaster } from 'react-hot-toast';
import { useExpenses } from '../../hooks/useExpenses';

export default function Toast() {
  const { preferences } = useExpenses();
  const isDark = preferences.theme === 'dark';

  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3200,
        style: {
          background: isDark ? '#0f172a' : '#ffffff',
          color: isDark ? '#f1f5f9' : '#0f172a',
          border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
          borderRadius: '12px',
          fontSize: '13px',
          fontWeight: 500,
          boxShadow: '0 8px 24px -4px rgba(15, 23, 42, 0.12)',
        },
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: '#ffffff',
          },
        },
        error: {
          iconTheme: {
            primary: '#ef4444',
            secondary: '#ffffff',
          },
        },
      }}
    />
  );
}
