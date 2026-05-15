import Sidebar from '../components/Sidebar'

export default function BillingPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">
      <Sidebar />
      <main className="flex-1">
        <h1 className="text-2xl font-semibold mb-2">Billing / Invoice</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border rounded p-4">
            <div className="font-semibold mb-2">Invoice Builder (Scaffold)</div>
            <div className="text-sm text-gray-600 mb-3">
              Add fields for customer, items, totals.
            </div>
            <div className="space-y-2 text-sm">
              <div className="border rounded p-3">Customer Data Save</div>
              <div className="border rounded p-3">QR Payment Support</div>
              <div className="border rounded p-3">GST Bill Option</div>
              <div className="border rounded p-3">Reminder SMS / WhatsApp</div>
            </div>
          </div>

          <div className="bg-white border rounded p-4">
            <div className="font-semibold mb-2">Invoice Preview (Scaffold)</div>
            <div className="text-sm text-gray-600 mb-3">Preview & export placeholder.</div>
            <div className="h-64 border rounded bg-gray-50 flex items-center justify-center text-gray-400 text-sm">
              Invoice Preview Area
            </div>
            <div className="mt-3 flex gap-2">
              <button className="px-3 py-2 rounded border hover:bg-gray-50 text-sm">Generate</button>
              <button className="px-3 py-2 rounded border hover:bg-gray-50 text-sm">Download</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

