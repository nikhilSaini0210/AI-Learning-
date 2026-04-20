import type {
  AssessmentModes,
  InstructionSet,
  NameSelectionType,
  SelectionType,
} from "../types";

export const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const se = s % 60;
  return `${m.toString().padStart(2, "0")}:${se.toString().padStart(2, "0")}`;
};

export const getIdByTitle = (
  title: string,
  titleArray: NameSelectionType[],
) => {
  const examList = titleArray.flatMap((group) => Object.values(group).flat());

  const exam = examList.find(
    (item) => item.title.toLowerCase().trim() === title.toLowerCase().trim(),
  );

  return exam ? exam.id : "";
};

export const getSelectionByKey = (
  name: string,
  nameArray: NameSelectionType[],
): SelectionType[] => {
  const found = nameArray.find((item) => item[name]);
  return found ? found[name] : [];
};

export const getAssessmentByKey = (
  examType: keyof AssessmentModes,
  assessmentArray: AssessmentModes[],
): InstructionSet | null => {
  const found = assessmentArray.find((item) => item[examType]);
  return found ? found[examType] : null;
};

export const getExamsByCourse = (
  exams: NameSelectionType[],
  course?: string,
): SelectionType[] => {
  if (!course) return [];

  const match = exams.find((group) => group[course]);
  return match?.[course] ?? [];
};

export const formatSecToMin = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
};

export const formatDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  }).format(date);
};

export const formatSubjectsString = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .join(", ");

export const toDateTimeLocal = (iso?: string) => {
  if (!iso) return "";

  const date = new Date(iso);

  const pad = (n: number) => String(n).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
