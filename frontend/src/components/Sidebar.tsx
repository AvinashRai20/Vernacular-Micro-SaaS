import { NavLink } from 'react-router-dom'

const linkBase = "px-3 py-2 rounded hover:bg-gray-100 text-sm"

export default function Sidebar() {
  return (
    <aside className="w-64 hidden md:block bg-white border-r min-h-[calc(100vh-64px)]">
      <nav className="p-4 space-y-1">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => (isActive ? linkBase + ' bg-gray-200' : linkBase)}
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/billing"
          className={({ isActive }) => (isActive ? linkBase + ' bg-gray-200' : linkBase)}
        >
          Billing / Invoice
        </NavLink>
        <NavLink
          to="/inventory"
          className={({ isActive }) => (isActive ? linkBase + ' bg-gray-200' : linkBase)}
        >
          Stock / Inventory
        </NavLink>
        <NavLink
          to="/reports"
          className={({ isActive }) => (isActive ? linkBase + ' bg-gray-200' : linkBase)}
        >
          Reports (Daily + P/L)
        </NavLink>
        <NavLink
          to="/admin"
          className={({ isActive }) => (isActive ? linkBase + ' bg-gray-200' : linkBase)}
        >
          Admin Panel
        </NavLink>
      </nav>
    </aside>
  )
}

