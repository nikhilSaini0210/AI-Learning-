import { type FC, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  Menu,
  LayoutDashboard,
  BookOpen,
  BookMarked,
  FileText,
  Users,
  LogOut,
  Loader2,
  GraduationCap,
  BringToFront,
  X,
  Landmark,
  TicketCheck,
  Tag,
  Activity,
  Mail,
  Smartphone,
  Ticket,
} from "lucide-react";
import ThemeToggle from "../../../components/ui/ThemeToggle";
import { useAuth } from "../../../hooks/useAuth";
import EditProfileModal from "./EditProfileModal";
import NavItem from "./NavItem";

const AdminLayout: FC = () => {
  const { logout, userInfo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const user = userInfo?.user;

  const navigation = [
    { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/users", label: "Users", icon: Users },
    { path: "/admin/courses", label: "Courses", icon: GraduationCap },
    { path: "/admin/exams", label: "Exams", icon: FileText },
    { path: "/admin/subjects", label: "Subjects", icon: BookOpen },
    { path: "/admin/modes", label: "Modes", icon: BringToFront },
    { path: "/admin/plans", label: "Plans", icon: Tag },
    // { path: "/admin/campaigns", label: "Campaigns", icon: TicketCheck },
    { path: "/admin/email-campaigns", label: "Email Campaigns", icon: Mail },
    {
      path: "/admin/mobile-campaigns",
      label: "Mobile Campaigns",
      icon: Smartphone,
    },
    { path: "/admin/payments", label: "Payments", icon: Landmark },
    { path: "/admin/subscriptions", label: "Subscriptions", icon: TicketCheck },
    { path: "/admin/coupons", label: "Coupons", icon: Ticket },
    { path: "/admin/ai-usage", label: "AI Usage", icon: Activity },
    { path: "/admin/question-bank", label: "Question Bank", icon: BookMarked },
  ];

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate("/", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-50
            bg-white dark:bg-gray-800
            border-r border-gray-200 dark:border-gray-700
            transition-all duration-300 shrink-0
            ${
              sidebarOpen
                ? "translate-x-0 w-64"
                : "-translate-x-full lg:translate-x-0 w-20"
            }
          `}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              {sidebarOpen && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-linear-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                    <span className="text-white font-bold text-xl">A</span>
                  </div>
                  <span className="text-xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Admin Panel
                  </span>
                </div>
              )}
              <button
                onClick={() => setSidebarOpen((prev) => !prev)}
                className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 ml-auto"
                aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              >
                {sidebarOpen ? (
                  <X className="text-gray-900 dark:text-white" />
                ) : (
                  <Menu className="text-gray-900 dark:text-white" />
                )}
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-hide">
              {navigation.map((item) => (
                <NavItem
                  key={item.path}
                  path={item.path}
                  label={item.label}
                  icon={item.icon}
                  isActive={location.pathname === item.path}
                  sidebarOpen={sidebarOpen}
                  onClick={() => navigate(item.path)}
                />
              ))}
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              {sidebarOpen ? (
                <div
                  onClick={() => setIsEditOpen(true)}
                  className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 mb-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold shrink-0">
                    {user?.username?.[0]?.toUpperCase() ?? "A"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {user?.username ?? "Admin User"}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {user?.email ?? "admin@example.com"}
                    </p>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditOpen(true)}
                  aria-label="Edit profile"
                  className="w-10 h-10 mb-3 rounded-full bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold mx-auto hover:opacity-90 transition-opacity"
                >
                  {user?.username?.[0]?.toUpperCase() ?? "A"}
                </button>
              )}

              <button
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-60 transition-colors"
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {sidebarOpen && <span>Logging out…</span>}
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4" />
                    {sidebarOpen && <span>Logout</span>}
                  </>
                )}
              </button>
            </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSidebarOpen((prev) => !prev)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="Toggle sidebar"
              >
                <Menu className="w-6 h-6 dark:text-white text-gray-800" />
              </button>
              <div className="ml-auto">
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto scrollbar-hide p-6">
            <Outlet />
          </main>
        </div>

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 lg:hidden z-40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </div>

      <EditProfileModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        initialUsername={user?.username ?? ""}
      />
    </>
  );
};

export default AdminLayout;
