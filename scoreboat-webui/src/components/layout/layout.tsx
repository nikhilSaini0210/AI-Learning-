import { useMemo, useState, type FC } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Button from "../ui/Button";
import ThemeToggle from "../ui/ThemeToggle";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Layout: FC = () => {
  const { userInfo, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const user = userInfo?.user;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setMobileMenuOpen(false);
      navigate("/", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const navItems = useMemo(
    () => [
      { path: "/dashboard", label: "Dashboard", enabled: user?.isVerified },
      {
        path: "/subject-selection",
        label: "Start Test",
        enabled: user?.isVerified,
      },
      { path: "/leaderboard", label: "Leaderboard", enabled: user?.isVerified },
      { path: "/profile", label: user?.username ?? "Profile", enabled: true },
    ],
    [user?.isVerified, user?.username],
  );

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <div className="h-screen flex flex-col bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-blue-950 dark:to-gray-900 transition-colors duration-200 overflow-hidden">
      <nav className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700 duration-200 shrink-0 h-16">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 h-full"
        >
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <Link
                  to="/profile"
                  className="flex items-center gap-2 sm:gap-3"
                  replace
                >
                  <img
                    src="/scoreboat.png"
                    alt="ScoreBoat"
                    className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
                  />
                  <h1
                    className="
                    text-xl sm:text-2xl font-bold tracking-tight
                    bg-clip-text text-transparent
                    bg-linear-to-r from-indigo-600 via-purple-500 to-pink-500
                  "
                  >
                    ScoreBoat
                  </h1>
                </Link>
              </motion.div>
            </div>

            <div className="hidden md:flex items-center gap-2 lg:gap-4">
              <motion.div
                className="flex items-center gap-2 lg:gap-4"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: {
                    transition: {
                      staggerChildren: 0.07,
                    },
                  },
                }}
              >
                {navItems.map((item) => {
                  return (
                    <motion.div
                      key={item.path}
                      className="relative group"
                      variants={{
                        hidden: { opacity: 0, y: -8 },
                        show: { opacity: 1, y: 0 },
                      }}
                      transition={{ duration: 0.25 }}
                    >
                      <Link
                        key={item.path}
                        to={item.path}
                        replace
                        className={`px-3 py-2 rounded-md text-sm lg:text-base font-medium transition-all
                              hover:scale-[1.03] hover:-translate-y-px
                              active:scale-[0.98]
                              ${
                                isActive(item.path)
                                  ? `bg-linear-to-r from-indigo-100 via-purple-100 to-pink-100
                                    dark:from-indigo-500/20 dark:via-purple-500/10 dark:to-pink-500/20
                                    border border-indigo-100 dark:border-white/10 shadow-sm`
                                  : "hover:bg-gray-100 dark:hover:bg-gray-700"
                              }`}
                      >
                        <span
                          className={`inline-block transition-colors ${
                            isActive(item.path)
                              ? "bg-clip-text text-transparent bg-linear-to-r from-indigo-600 via-purple-500 to-pink-500 font-semibold"
                              : "text-gray-900 dark:text-white hover:bg-clip-text hover:text-transparent hover:bg-linear-to-r hover:from-indigo-600 hover:via-purple-500 hover:to-pink-500"
                          }`}
                        >
                          {item.label}
                        </span>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
              <motion.div
                className="flex items-center gap-2 lg:gap-6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25, duration: 0.4 }}
              >
                <ThemeToggle />
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  loading={isLoggingOut}
                >
                  Sign Out
                </Button>
              </motion.div>
            </div>

            <div className="flex md:hidden items-center gap-2 lg:gap-4">
              <ThemeToggle />
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="Toggle menu"
              >
                <motion.div
                  animate={{ rotate: mobileMenuOpen ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {mobileMenuOpen ? (
                    <X className="w-6 h-6" />
                  ) : (
                    <Menu className="w-6 h-6" />
                  )}
                </motion.div>
              </button>
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                className="fixed inset-0 dark:bg-black/30 bg-white/10 backdrop-blur-sm z-30 md:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
              />
              <motion.div
                initial={{ y: -40, opacity: 0, scale: 0.98 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -30, opacity: 0, scale: 0.98 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 22,
                }}
                className="
                  md:hidden
                  fixed left-0 right-0 top-16
                  bg-white dark:bg-gray-900
                  border-b border-gray-200 dark:border-gray-700
                  z-40 shadow-xl
                "
              >
                <div className="px-4 py-4">
                  <div className="flex flex-col space-y-1">
                    {navItems.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        replace
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block w-full px-3 py-2 rounded-md text-sm font-medium transition-all ${
                          isActive(item.path)
                            ? `
                                bg-linear-to-r
                                from-indigo-100 via-purple-100 to-pink-100
                                dark:from-indigo-500/20 dark:via-purple-500/10 dark:to-pink-500/20
                                border border-indigo-100 dark:border-white/10
                              `
                            : "hover:bg-gray-100 dark:hover:bg-gray-700"
                        }`}
                      >
                        <span
                          className={`inline-block transition-colors ${
                            isActive(item.path)
                              ? "bg-clip-text text-transparent bg-linear-to-r from-indigo-600 via-purple-500 to-pink-500 font-semibold"
                              : "text-gray-900 dark:text-white"
                          }`}
                        >
                          {item.label}
                        </span>
                      </Link>
                    ))}

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLogout();
                        }}
                        variant="outline"
                        fullWidth
                        loading={isLoggingOut}
                      >
                        Sign Out
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>

      <main className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide md:scrollbar-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
