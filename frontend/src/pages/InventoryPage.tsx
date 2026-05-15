import Sidebar from '../components/Sidebar'

export default function InventoryPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">
      <Sidebar />
      <main className="flex-1">
        <h1 className="text-2xl font-semibold mb-2">Stock / Inventory</h1>
        <div className="bg-white border rounded p-4">
          <div className="font-semibold">Inventory Manager (Scaffold)</div>
          <div className="text-sm text-gray-600 mt-1">
            Add product list, stock in/out, low-stock alerts.
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="border rounded p-3 text-sm">Add/Edit Products</div>
            <div className="border rounded p-3 text-sm">Stock History</div>
            <div className="border rounded p-3 text-sm">Low Stock Alerts</div>
            <div className="border rounded p-3 text-sm">Bulk Import (Later)</div>
          </div>
        </div>
      </main>
    </div>
  )
}

