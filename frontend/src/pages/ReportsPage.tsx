import Sidebar from '../components/Sidebar'

export default function ReportsPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">
      <Sidebar />
      <main className="flex-1">
        <h1 className="text-2xl font-semibold mb-2">Reports</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border rounded p-4">
            <div className="font-semibold mb-2">Daily Sale Report (Scaffold)</div>
            <div className="h-60 border rounded bg-gray-50 flex items-center justify-center text-gray-400 text-sm">
              Daily Sales Chart/Table
            </div>
          </div>
          <div className="bg-white border rounded p-4">
            <div className="font-semibold mb-2">Profit / Loss Report (Scaffold)</div>
            <div className="h-60 border rounded bg-gray-50 flex items-center justify-center text-gray-400 text-sm">
              P/L Summary
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

