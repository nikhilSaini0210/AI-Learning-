import {
  BookOpen,
  FileText,
  GraduationCap,
  LayoutDashboard,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState, type FC } from "react";
import Card from "../../components/ui/Card";
import { useAdmin } from "../../hooks/useAdmin";
import { useNavigate } from "react-router-dom";
import QuictActions from "./QuictActions";
import type { ModalStatus, ModalType } from "../../types";
import Loader from "../../components/ui/Loader";
import { motion } from "framer-motion";
import DateRangePicker from "../../components/dashboard/DateRangePicker";
import UsersSection from "../../components/dashboard/UsersSection";
import ExamsSection from "../../components/dashboard/ExamsSection";
import PaymentsSection from "../../components/dashboard/PaymentsSection";
import SubscriptionsSection from "../../components/dashboard/SubscriptionsSection";
import EmptyState from "../../components/ui/EmptyState";
import { getLast30DaysRange } from "../../utils/dateUtils";
import { formatDateUTC } from "../../utils/formatted";

const AdminDashboardPage: FC = () => {
  const {
    getDashboardStats,
    dashboardStats,
    getCouseFilters,
    getExamFilters,
    loading,
  } = useAdmin();
  const navigate = useNavigate();
  const [modalType, setModalType] = useState({
    isOpen: false,
    type: "",
  });

  const [statusModal, setStatusModal] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });

  const { startDate: sd, endDate: ed } = getLast30DaysRange();
  const [startDate, setStartDate] = useState(sd);
  const [endDate, setEndDate] = useState(ed);

  const quickActions = async (type: string) => {
    switch (type) {
      case "user":
        navigate("/admin/users");
        break;
      case "course":
        setModalType({
          isOpen: true,
          type,
        });
        break;
      case "exam":
        setModalType({
          isOpen: true,
          type,
        });
        await getCouseFilters();
        break;
      case "subject":
        setModalType({
          isOpen: true,
          type,
        });
        await getExamFilters();
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    getDashboardStats({ loader: true });
  }, [getDashboardStats]);

  return (
    <>
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl bg-linear-to-br from-blue-600 to-indigo-700 shadow-lg">
                <LayoutDashboard className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-1">
                  Admin Dashboard
                </h1>
                <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Real-time analytics and insights
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mb-8">
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>
        {loading ? (
          <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
            <Loader size="lg" text="Please wait..." />
          </div>
        ) : (
          <>
            {dashboardStats && dashboardStats.overview ? (
              <>
                <div className="space-y-12">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    <UsersSection data={dashboardStats.overview} />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <ExamsSection data={dashboardStats.overview} />
                  </motion.div>

                  <Card title="Quick Actions" subtitle="Common tasks">
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: "Manage Users", icon: Users, type: "user" },
                        {
                          label: "Add Course",
                          icon: GraduationCap,
                          type: "course",
                        },
                        { label: "Add Exam", icon: FileText, type: "exam" },
                        {
                          label: "Add Subject",
                          icon: BookOpen,
                          type: "subject",
                        },
                      ].map((action, idx) => (
                        <button
                          key={idx}
                          onClick={() => quickActions(action.type)}
                          className="p-4 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 group"
                        >
                          <action.icon className="w-8 h-8 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 mx-auto mb-2 transition-colors" />
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {action.label}
                          </p>
                        </button>
                      ))}
                    </div>
                  </Card>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <PaymentsSection data={dashboardStats.overview} />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <SubscriptionsSection data={dashboardStats.overview} />
                  </motion.div>
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className="mt-12 text-center text-sm text-gray-600 dark:text-gray-400"
                >
                  <p>
                    Dashboard last updated:{" "}
                    {formatDateUTC(new Date().toISOString())}
                  </p>
                </motion.div>
              </>
            ) : (
              <EmptyState
                icon={LayoutDashboard}
                title="No Data Available"
                description="There is no dashboard data to display at the moment. Please check back later."
                iconColor="text-gray-400 dark:text-gray-600"
              />
            )}
          </>
        )}
      </div>
      <QuictActions
        modalTyped={modalType.type}
        isModalOpen={modalType.isOpen}
        onModalClose={() =>
          setModalType({
            isOpen: false,
            type: "",
          })
        }
        statusModal={statusModal}
        onStatusModal={(type: ModalType) =>
          setStatusModal({
            isOpen: true,
            type,
          })
        }
        onCloseStatusModal={() =>
          setStatusModal({
            isOpen: false,
            type: null,
          })
        }
      />
    </>
  );

  // return (
  //   <>
  //     <div className="space-y-6 animate-fade-in">
  //       <div>
  //         <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
  //           Dashboard
  //         </h1>
  //         <p className="text-gray-600 dark:text-gray-400 mt-2">
  //           Welcome back! Here's what's happening today.
  //         </p>
  //       </div>

  //       {dashboardStats && (
  //         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  //           <UserStats dashboardStats={dashboardStats} />
  //         </div>
  //       )}

  //       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  //         <Card
  //           title="Recent Activity"
  //           subtitle="Latest updates from your system"
  //         >
  //           {dashboardStats && dashboardStats?.recentUsers.length > 0 ? (
  //             <div className="space-y-4">
  //               {dashboardStats.recentUsers.map((user, idx) => (
  //                 <div
  //                   key={idx}
  //                   className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
  //                 >
  //                   <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
  //                     {user.username?.[0]?.toUpperCase() ?? "U"}
  //                   </div>
  //                   <div className="flex-1">
  //                     <p className="text-sm font-medium text-gray-900 dark:text-white">
  //                       {user.username}
  //                     </p>
  //                     <p className="text-xs text-gray-600 dark:text-gray-400">
  //                       registered •{" "}
  //                       {new Date(user.createdAt!).toLocaleString()}
  //                     </p>
  //                   </div>
  //                 </div>
  //               ))}
  //             </div>
  //           ) : (
  //             <p className="text-sm text-gray-500 dark:text-gray-400">
  //               No recent activity
  //             </p>
  //           )}
  //         </Card>

  //         <Card title="Quick Actions" subtitle="Common tasks">
  //           <div className="grid grid-cols-2 gap-4">
  //             {[
  //               { label: "Manage Users", icon: Users, type: "user" },
  //               { label: "Add Course", icon: GraduationCap, type: "course" },
  //               { label: "Add Exam", icon: FileText, type: "exam" },
  //               { label: "Add Subject", icon: BookOpen, type: "subject" },
  //             ].map((action, idx) => (
  //               <button
  //                 key={idx}
  //                 onClick={() => quickActions(action.type)}
  //                 className="p-4 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 group"
  //               >
  //                 <action.icon className="w-8 h-8 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 mx-auto mb-2 transition-colors" />
  //                 <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
  //                   {action.label}
  //                 </p>
  //               </button>
  //             ))}
  //           </div>
  //         </Card>
  //       </div>
  //     </div>
  //     <QuictActions
  //       modalTyped={modalType.type}
  //       isModalOpen={modalType.isOpen}
  //       onModalClose={() =>
  //         setModalType({
  //           isOpen: false,
  //           type: "",
  //         })
  //       }
  //       statusModal={statusModal}
  //       onStatusModal={(type: ModalType) =>
  //         setStatusModal({
  //           isOpen: true,
  //           type,
  //         })
  //       }
  //       onCloseStatusModal={() =>
  //         setStatusModal({
  //           isOpen: false,
  //           type: null,
  //         })
  //       }
  //     />
  //   </>
  // );
};

export default AdminDashboardPage;
