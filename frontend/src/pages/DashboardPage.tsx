import Sidebar from '../components/Sidebar'

export default function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">
      <Sidebar />
      <main className="flex-1">
        <h1 className="text-2xl font-semibold mb-2">Dashboard</h1>
        <p className="text-gray-600 mb-6">This is the starting UI scaffold for the micro-SaaS.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-white border rounded">
            <div className="font-semibold">Billing</div>
            <div className="text-sm text-gray-600">Invoice generation, QR payment, GST option, reminders.</div>
          </div>
          <div className="p-4 bg-white border rounded">
            <div className="font-semibold">Inventory</div>
            <div className="text-sm text-gray-600">Stock management and product updates.</div>
          </div>
          <div className="p-4 bg-white border rounded">
            <div className="font-semibold">Reports</div>
            <div className="text-sm text-gray-600">Daily sale + profit/loss summaries.</div>
          </div>
        </div>
      </main>
    </div>
  )
}

