"use client"

import { useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { CheckSquare, ClipboardList, Database, ChevronDown, ChevronRight, Zap, Video, Calendar, KeyRound, LogOut, Menu, Sun, Moon } from 'lucide-react'
import { motion, AnimatePresence } from "framer-motion"
import sbhLogo from '../../assets/logo.png'

export default function AdminLayout({ children, darkMode, toggleDarkMode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isDataSubmenuOpen, setIsDataSubmenuOpen] = useState(false)
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false)
  const [username, setUsername] = useState("")
  const [userRole, setUserRole] = useState("")
  const [userEmail, setUserEmail] = useState("")


  // Check authentication on component mount
  useEffect(() => {
    const storedUsername = sessionStorage.getItem('username')
    const storedRole = sessionStorage.getItem('role')
    const storedEmail = sessionStorage.getItem('email')

    if (!storedUsername) {
      // Redirect to login if not authenticated
      navigate("/login")
      return
    }

    setUsername(storedUsername)
    setUserRole(storedRole || "user")
    setUserEmail(storedEmail || "")
  }, [navigate])



  // Handle logout
  const handleLogout = () => {
    // Clear session storage
    sessionStorage.removeItem('username')
    sessionStorage.removeItem('role')
    sessionStorage.removeItem('department')
    sessionStorage.removeItem('email')
    sessionStorage.removeItem('browserSessionActive')

    // Clear localStorage credentials to disable auto-login
    localStorage.removeItem('savedUsername')
    localStorage.removeItem('savedPassword')

    navigate("/login")
  }


  // Filter dataCategories based on user role
  const dataCategories = [
    //{ id: "main", name: "PURAB", link: "/dashboard/data/main" },
    { id: "sales", name: "Checklist", link: "/dashboard/data/sales" },
    // { id: "service", name: "Service", link: "/dashboard/data/service" },
    //{ id: "account", name: "RKL", link: "/dashboard/data/account" },
    //{ id: "warehouse", name: "REFRASYNTH", link: "/dashboard/data/warehouse" },
    //{ id: "delegation", name: "Delegation", link: "/dashboard/data/delegation" },
    //{ id: "purchase", name: "Slag Crusher", link: "/dashboard/data/purchase" },
    //{ id: "director", name: "Hr", link: "/dashboard/data/director" },
    //{ id: "managing-director", name: "PURAB", link: "/dashboard/data/managing-director" },
    // { id: "coo", name: "COO", link: "/dashboard/data/coo" },
    // { id: "jockey", name: "Jockey", link: "/dashboard/data/jockey" },
  ]

  // Update the routes array based on user role
  const routes = [
    {
      href: "/dashboard/admin",
      label: "Dashboard",
      icon: Database,
      active: location.pathname === "/dashboard/admin",
      showFor: ["admin", "user"] // Show for both roles
    },
    {
      href: "/dashboard/assign-task",
      label: "Assign Task",
      icon: CheckSquare,
      active: location.pathname === "/dashboard/assign-task",
      showFor: ["admin"] // Only show for admin
    },
    {
      href: "/dashboard/delegation",
      label: "Delegation",
      icon: ClipboardList,
      active: location.pathname === "/dashboard/delegation",
      showFor: ["admin", "user"] // Only show for admin
    },
    {
      href: "/dashboard/data/sales",
      label: "Checklist",
      icon: Database,
      active: location.pathname === "/dashboard/data/sales",
      showFor: ["admin", "user"] // Show for both roles
    },
    {
      href: "/dashboard/quick-task",
      label: "Unique Task",
      icon: Zap,
      active: location.pathname === "/dashboard/quick-task",
      showFor: ["admin", "user"] // Only show for admin
    },
    {
      href: "/dashboard/calendar",
      label: "Calendar",
      icon: Calendar,
      active: location.pathname === "/dashboard/calendar",
      showFor: ["admin", "user"] // Show for both roles
    },
    {
      href: "/dashboard/license",
      label: "License",
      icon: KeyRound,
      active: location.pathname === "/dashboard/license",
      showFor: ["admin", "user"] // show both
    },
    {
      href: "/dashboard/traning-video",
      label: "Training Video",
      icon: Video,
      active: location.pathname === "/dashboard/traning-video",
      showFor: ["admin", "user"] //  show both
    },
  ]

  const getAccessibleDepartments = () => {
    const userRole = sessionStorage.getItem('role') || 'user'
    return dataCategories.filter(cat =>
      !cat.showFor || cat.showFor.includes(userRole)
    )
  }

  // Filter routes based on user role
  const getAccessibleRoutes = () => {
    const userRole = sessionStorage.getItem('role') || 'user'
    return routes.filter(route =>
      route.showFor.includes(userRole)
    )
  }

  // Check if the current path is a data category page
  const isDataPage = location.pathname.includes("/dashboard/data/")

  // If it's a data page, expand the submenu by default
  useEffect(() => {
    if (isDataPage && !isDataSubmenuOpen) {
      setIsDataSubmenuOpen(true)
    }
  }, [isDataPage, isDataSubmenuOpen])

  // Get accessible routes and departments
  const accessibleRoutes = getAccessibleRoutes()
  const accessibleDepartments = getAccessibleDepartments()

  // Sidebar Content Component
  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex h-20 items-center justify-center border-b border-slate-200 p-4">
        <Link to="/dashboard/admin" className="flex items-center gap-2 transition-transform hover:scale-105">
          <img src={sbhLogo} alt="Checklist & Delegation" className="h-16 w-auto object-contain drop-shadow-sm" />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
        {accessibleRoutes.map((route) => (
          <div key={route.label}>
            {route.submenu ? (
              <div className="space-y-1">
                <button
                  onClick={() => setIsDataSubmenuOpen(!isDataSubmenuOpen)}
                  className={`group flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200 ${route.active
                    ? "bg-white text-slate-900 shadow-md border border-slate-200"
                    : "text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm hover:translate-x-1"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <route.icon className={`h-5 w-5 ${route.active ? "text-purple-600" : "text-slate-500 group-hover:text-purple-600"}`} />
                    {route.label}
                  </div>
                  {isDataSubmenuOpen ? (
                    <ChevronDown className={`h-4 w-4 ${route.active ? "text-purple-600" : "text-slate-400 group-hover:text-purple-600"}`} />
                  ) : (
                    <ChevronRight className={`h-4 w-4 ${route.active ? "text-purple-600" : "text-slate-400 group-hover:text-purple-600"}`} />
                  )}
                </button>
                <AnimatePresence>
                  {isDataSubmenuOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <ul className="ml-4 mt-1 space-y-1 border-l-2 border-slate-200 pl-2">
                        {accessibleDepartments.map((category) => (
                          <li key={category.id}>
                            <Link
                              to={category.link || `/dashboard/data/${category.id}`}
                              className={`block rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${location.pathname === (category.link || `/dashboard/data/${category.id}`)
                                ? "text-purple-700 bg-white shadow-sm"
                                : "text-slate-500 hover:text-purple-700 hover:translate-x-1"
                                }`}
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              {category.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to={route.href}
                className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200 ${route.active
                  ? "bg-white text-slate-900 shadow-md border border-slate-200"
                  : "text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm hover:translate-x-1"
                  }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <route.icon className={`h-5 w-5 ${route.active ? "text-purple-600" : "text-slate-500 group-hover:text-purple-600"}`} />
                {route.label}
              </Link>
            )}
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4 bg-slate-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-200 text-purple-700 font-bold">
              {username ? username.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="overflow-hidden">
              <p className="truncate text-sm font-bold text-slate-800">
                {username || "User"}
              </p>
              <p className="truncate text-xs text-slate-500 font-medium">
                {userRole === "admin" ? "Administrator" : "Team Member"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {toggleDarkMode && (
              <button
                onClick={toggleDarkMode}
                className="p-2 text-slate-400 hover:text-purple-600 hover:bg-white rounded-full transition-colors"
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-white rounded-full transition-colors"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900">
      {/* Background Decoration */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden w-72 flex-shrink-0 md:flex flex-col m-4 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 shadow-xl">
        <SidebarContent />
      </aside>

      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between p-4 glass bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <Menu className="h-6 w-6" />
          </button>
          <img src={sbhLogo} alt="Logo" className="h-8 w-auto" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
            {username ? username.charAt(0).toUpperCase() : "U"}
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-slate-50 text-slate-900 shadow-2xl md:hidden"
            >
              <div className="absolute top-4 right-4 z-50">
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-500 hover:text-slate-900 transition-colors">
                  <ChevronRight className="h-6 w-6 rotate-180" />
                </button>
              </div>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden relative z-10">
        <header className="hidden md:flex h-20 items-center justify-between px-8 bg-white/50 backdrop-blur-sm border-b border-purple-100/20">
          <div className="flex flex-col justify-center">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <span className="text-purple-600 dark:text-purple-400">
                {(() => {
                  const hour = new Date().getHours()
                  if (hour < 12) return "Good Morning"
                  if (hour < 18) return "Good Afternoon"
                  return "Good Evening"
                })()}
              </span>
              <span className="text-gray-700 dark:text-gray-200">
                {username ? `, ${username}!` : "!"}
              </span>
              <motion.span
                animate={{ rotate: [0, 14, -8, 14, -4, 10, 0, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1 }}
                className="inline-block origin-[70%_70%]"
              >
                👋
              </motion.span>
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Welcome back to your dashboard
            </p>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-4">
            {/* Add any header actions/notifications here if needed */}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 pt-20 md:pt-4 scroll-smooth">
          {children}

          <footer className="mt-12 py-6 text-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-800">
            <p>© {new Date().getFullYear()} All Rights Reserved.</p>
            <p className="mt-1">
              Powered by <a href="https://www.botivate.in/" target="_blank" rel="noopener noreferrer" className="font-semibold text-purple-600 hover:text-purple-700">Botivate</a>
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
