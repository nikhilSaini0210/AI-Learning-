import { type FC } from "react";
import type { LeaderboardResult } from "../../types";
import { formatDate, formatSecToMin } from "../../utils/formatedValues";

interface Props {
  leaderBoards: LeaderboardResult | null;
}

const LeaderboardTable: FC<Props> = ({ leaderBoards }) => {
  const visibleRows =
    leaderBoards && leaderBoards.totalParticipants > 3
      ? leaderBoards.topTen.slice(3, leaderBoards.totalParticipants)
      : leaderBoards?.topTen ?? [];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
        Full Leaderboard
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        Ranked by score (descending), then time (ascending)
      </p>
      <div className="overflow-x-auto -mx-4 sm:-mx-6 px-4 sm:px-6 scrollbar-hide md:scrollbar-default">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="pb-3 text-left font-semibold text-gray-900 dark:text-white">
                Rank
              </th>
              <th className="pb-3 text-left font-semibold text-gray-900 dark:text-white">
                User
              </th>
              <th className="pb-3 text-left font-semibold text-gray-900 dark:text-white">
                Topic
              </th>
              <th className="pb-3 text-left font-semibold text-gray-900 dark:text-white">
                Score
              </th>
              <th className="pb-3 text-left font-semibold text-gray-900 dark:text-white">
                Questions
              </th>
              <th className="pb-3 text-left font-semibold text-gray-900 dark:text-white">
                Time
              </th>
              <th className="pb-3 text-left font-semibold text-gray-900 dark:text-white">
                Date
              </th>
            </tr>
          </thead>
          {visibleRows && visibleRows.length > 0 ? (
            <tbody>
              {visibleRows.map((r) => {
                return (
                  <tr
                    key={r._id}
                    className="border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="py-4 text-gray-900 dark:text-white">
                      {r.rank}
                    </td>
                    <td className="py-4 font-medium text-gray-900 dark:text-white">
                      {r.user.username}
                    </td>
                    <td className="py-4">
                      <span className="inline-block px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-xs text-gray-900 dark:text-white font-medium whitespace-nowrap">
                        {r.exam}
                        {" - "}
                        {r.subject}
                      </span>
                    </td>
                    <td className="py-4 text-gray-900 dark:text-white">
                      {r.scorePercentage}%
                    </td>
                    <td className="py-4 text-gray-900 dark:text-white">
                      {r.correct}/{r.totalQuestions}
                    </td>
                    <td className="py-4 text-gray-900 dark:text-white">
                      {formatSecToMin(r.timeTaken)}
                    </td>
                    <td className="py-4 text-gray-900 dark:text-white">
                      {formatDate(r.examDate)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          ) : (
            <tbody>
              <tr>
                <td
                  colSpan={7}
                  className="py-10 text-center text-gray-500 dark:text-gray-400"
                >
                  🏆 No leaderboard data available yet
                  <div className="text-xs mt-1">
                    Be the first to complete this exam!
                  </div>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
};

export default LeaderboardTable;
