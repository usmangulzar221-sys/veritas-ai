import { useAuthStore } from '../store/authStore';

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Account Settings</h2>
        <p className="text-gray-600">Manage your account preferences and settings.</p>
      </div>
    </div>
  );
}
