import Sidebar from '../components/Sidebar'

export default function AdminPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">
      <Sidebar />
      <main className="flex-1">
        <h1 className="text-2xl font-semibold mb-2">Admin Panel</h1>
        <div className="bg-white border rounded p-4">
          <div className="font-semibold">Admin Features (Scaffold)</div>
          <div className="text-sm text-gray-600 mt-1">Create subscription plans, manage users, configure reminders/payment.</div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="border rounded p-3">Subscription Plan Create</div>
            <div className="border rounded p-3">Billing Settings</div>
            <div className="border rounded p-3">Reminder Templates</div>
            <div className="border rounded p-3">Admin Users</div>
          </div>
        </div>
      </main>
    </div>
  )
}

