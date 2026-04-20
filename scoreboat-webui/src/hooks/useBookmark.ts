import { useContext } from "react";
import BookmarkContext from "../context/BookmarkContext";

export const useBookmark = () => {
  const context = useContext(BookmarkContext);
  if (!context) {
    throw new Error("useBookmark must be used within BookmarkProvider");
  }
  return context;
};
