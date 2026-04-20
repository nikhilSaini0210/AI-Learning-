import { useContext } from "react";
import PublicContext from "../context/PublicContext";

export const usePublic = () => {
  const context = useContext(PublicContext);
  if (!context) {
    throw new Error("usePublic must be used within PublicProvider");
  }
  return context;
};
