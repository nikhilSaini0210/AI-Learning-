import { useCallback, useEffect, useState, type FC } from "react";
import Header from "../../components/ui/Header";
import FilterSelect from "../../components/ui/FilterSelect";
import PodiumCard from "../../components/Cards/PodiumCard";
import Button from "../../components/ui/Button";
import LeaderboardTable from "../../components/Leaderboard/LeaderboardTable";
import { useNavigate } from "react-router-dom";
import { useExam } from "../../hooks/useExam";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../../components/Loader/Loader";
import Alert from "../../components/ui/Alert";
import { ApiError } from "../../utils/ApiError";

const LeaderboardPage: FC = () => {
  const { userInfo } = useAuth();
  const { leaderBoards, getLeaderBoard } = useExam();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const user = userInfo?.user;

  const filterDays = user?.exams?.length
    ? user.exams.map((exam) => ({
        label: exam.title,
        value: exam.title,
      }))
    : user?.exam
      ? [{ label: user.exam.title, value: user.exam.title }]
      : [];

  const defaultExam = user?.exam.title || user?.exams?.[0].title || "Exam";

  const [filter, setFilter] = useState<string>(defaultExam);
  const podium = leaderBoards?.topTen.slice(0, 3);

  const onFetchLeaderboard = useCallback(
    async (exam: string) => {
      setError("");
      setIsLoading(true);
      try {
        await getLeaderBoard(exam);
      } catch (err: unknown) {
        if (err instanceof ApiError) {
          setError(err.message || "Failed to get leaderboard");
        } else {
          setError("Failed to get leaderboard");
        }
      } finally {
        setIsLoading(false);
      }
    },
    [getLeaderBoard],
  );

  const handleBackToDashboard = () => {
    navigate("/dashboard", { replace: true });
  };

  useEffect(() => {
    if (filter && filter !== "Exam") {
      onFetchLeaderboard(filter);
    }
  }, [filter, onFetchLeaderboard]);

  return (
    <div className="min-h-[calc(100vh-8rem)]">
      <Header
        title="Leaderboard"
        subtitle="Top performers ranked by score and time"
      />

      {isLoading ? (
        <Loader />
      ) : (
        <>
          <div className="mt-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div
                className="
                w-full
                sm:w-auto
                sm:min-w-[320px]
                sm:max-w-[360px]
              "
              >
                <FilterSelect
                  value={filter}
                  onChange={setFilter}
                  options={filterDays}
                  label="Filter by Exam"
                />
              </div>
            </div>
          </div>

          {error ? (
            <div className="mt-10">
              <Alert
                type="error"
                message={error}
                onClose={() => setError("")}
              />
            </div>
          ) : (
            <>
              {leaderBoards && leaderBoards.totalParticipants > 3 && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                  {podium &&
                    podium.length > 0 &&
                    podium.map((p) => (
                      <PodiumCard key={p._id} place={p.rank} user={p} />
                    ))}
                </div>
              )}

              <div className="mt-8 lg:mt-12">
                <LeaderboardTable leaderBoards={leaderBoards} />
              </div>
            </>
          )}

          <div className="mt-8 flex justify-center pb-8">
            <Button onClick={handleBackToDashboard} variant="outline">
              Back to Dashboard
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default LeaderboardPage;
