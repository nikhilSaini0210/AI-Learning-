// import { StrictMode } from 'react'
import { createRoot } from "react-dom/client";
import "./index.css";
import Root from "./Root";

const backupQuestion = sessionStorage.getItem("ai_questions_backup");
const backupFlashcard = sessionStorage.getItem("ai_flashcards_backup");
if (backupQuestion) {
  localStorage.setItem("ai_questions", backupQuestion);
  sessionStorage.removeItem("ai_questions_backup");
}
if (backupFlashcard) {
  localStorage.setItem("ai_flashcards", backupFlashcard);
  sessionStorage.removeItem("ai_flashcards_backup");
}

createRoot(document.getElementById("root")!).render(
  // <StrictMode>
  <Root />,
  // </StrictMode>,
);
