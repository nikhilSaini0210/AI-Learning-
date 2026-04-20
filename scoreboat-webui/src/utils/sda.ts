import {
  Facebook,
  Flame,
  Instagram,
  Linkedin,
  Star,
  Trophy,
  Youtube,
} from "lucide-react";
import type { AssessmentModes, TypeBasedLoadingSteps } from "../types";

export const assessmentConfigPro: AssessmentModes[] = [
  {
    take_exam: {
      id: "e_i",
      instructionType: "Exam Instructions",
      noOfQuestions: [
        { value: "short" as const, label: "Short (25 Qs)", questions: 25 },
        { value: "medium" as const, label: "Medium (40 Qs)", questions: 40 },
        { value: "long" as const, label: "Long (60 Qs)", questions: 60 },
      ],
      instructions: [
        "This is a timed exam. You will have a countdown timer.",
        "Answer all questions carefully. You cannot go back once you move forward.",
        "Your score will be displayed at the end.",
        "Results will be saved to your dashboard.",
      ],
    },
    prep_test: {
      id: "p_t_i",
      instructionType: "Prep Test Instructions",
      noOfQuestions: [
        { value: "short" as const, label: "Short (25 Qs)", questions: 25 },
        { value: "medium" as const, label: "Medium (40 Qs)", questions: 40 },
        { value: "long" as const, label: "Long (60 Qs)", questions: 60 },
      ],
      instructions: [
        "This is a practice test with immediate feedback.",
        "Answers will be revealed after each question.",
        "Keywords and flashcards will be available for each topic.",
        "You can navigate back and forth between questions.",
        "Your progress will be saved.",
      ],
    },
  },
];

export const assessmentConfigTry: AssessmentModes[] = [
  {
    take_exam: {
      id: "e_i",
      instructionType: "Exam Instructions",
      noOfQuestions: [
        { value: "medium" as const, label: "Medium (40 Qs)", questions: 40 },
      ],
      instructions: [
        "This is a timed exam. You will have a countdown timer.",
        "Answer all questions carefully. You cannot go back once you move forward.",
        "Your score will be displayed at the end.",
        "Results will be saved to your dashboard.",
      ],
    },
    prep_test: {
      id: "p_t_i",
      instructionType: "Prep Test Instructions",
      noOfQuestions: [
        { value: "medium" as const, label: "Medium (40 Qs)", questions: 40 },
      ],
      instructions: [
        "This is a practice test with immediate feedback.",
        "Answers will be revealed after each question.",
        "Keywords and flashcards will be available for each topic.",
        "You can navigate back and forth between questions.",
        "Your progress will be saved.",
      ],
    },
  },
];

export const assessmentConfigFree: AssessmentModes[] = [
  {
    take_exam: {
      id: "e_i",
      instructionType: "Exam Instructions",
      noOfQuestions: [
        { value: "short" as const, label: "Short (25 Qs)", questions: 25 },
      ],
      instructions: [
        "This is a timed exam. You will have a countdown timer.",
        "Answer all questions carefully. You cannot go back once you move forward.",
        "Your score will be displayed at the end.",
        "Results will be saved to your dashboard.",
      ],
    },
    prep_test: {
      id: "p_t_i",
      instructionType: "Prep Test Instructions",
      noOfQuestions: [
        { value: "short" as const, label: "Short (25 Qs)", questions: 25 },
      ],
      instructions: [
        "This is a practice test with immediate feedback.",
        "Answers will be revealed after each question.",
        "Keywords and flashcards will be available for each topic.",
        "You can navigate back and forth between questions.",
        "Your progress will be saved.",
      ],
    },
  },
];

export const questionsLoadingSteps: TypeBasedLoadingSteps = {
  title: "Generating Questions with AI...",
  subtitle: "This may take 3-6 seconds",
  loadingSteps: [
    { text: "Analyzing your exam requirements", duration: 1000 },
    { text: "Generating AI-powered questions", duration: 1500 },
    { text: "Optimizing difficulty levels", duration: 1200 },
    { text: "Finalizing your personalized test", duration: 800 },
  ],
};

export const flashcardLoadingSteps: TypeBasedLoadingSteps = {
  title: "Generating Flashcards with AI...",
  subtitle: "This may take 10-15 seconds",
  loadingSteps: [
    { text: "Analyzing your flashcard requirements", duration: 1000 },
    { text: "Generating AI-powered flashcards", duration: 1500 },
    { text: "Optimizing difficulty levels", duration: 1200 },
    { text: "Finalizing your personalized flashcard", duration: 800 },
  ],
};

export const getScoreConfig = (score: number) => {
  if (score < 50) {
    return {
      label: "Poor",
      text: "Keep practicing! You'll improve 📚",
      gradient: "from-red-400 to-red-600",
      textColor: "text-red-500",
      Icon: Flame,
    };
  }

  if (score < 75) {
    return {
      label: "Average",
      text: "Good effort! A little more practice will help 🚀",
      gradient: "from-yellow-400 to-yellow-600",
      textColor: "text-yellow-500",
      Icon: Star,
    };
  }

  return {
    label: "Good",
    text: "Excellent work! Keep it up 🌟",
    gradient: "from-green-400 to-green-600",
    textColor: "text-green-500",
    Icon: Trophy,
  };
};

export const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61587054743169",
    Icon: Facebook,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/score_boat/",
    Icon: Instagram,
  },
  { name: "LinkedIn", href: "#", Icon: Linkedin },
  { name: "YouTube", href: "#", Icon: Youtube },
];

export const resourceLinks = [
  {
    name: "Blog",
    href: "https://scoreboat.blogspot.com/2026/01/a-mock-test-is-powerful-and.html",
  },
  { name: "Study Guides", href: "#" },
  { name: "Success Stories", href: "#" },
  { name: "Webinars", href: "#" },
  { name: "Help Center", href: "#" },
];

export const companyLinks = [
  { name: "About Us", href: "#" },
  { name: "Careers", href: "#" },
  { name: "Contact", href: "#" },
  { name: "Privacy Policy", href: "https://scoreboat.com/privacy-policy" },
  {
    name: "Terms of Service",
    href: "https://scoreboat.com/terms-and-conditions",
  },
];

export const examLinks = [
  { name: "NEET", href: "/blog/neet" },
  { name: "JEE", href: "/blog/jee" },
  { name: "UPSC", href: "/blog/upsc" },
  { name: "CAT", href: "/blog/cat" },
  { name: "GATE", href: "/blog/gate" },
  { name: "SSC", href: "/blog/ssc" },
];

export const freePlan = {
  maxTrials: 5,
  trialsUsed: 0,
  examFormats: [25],
  trialsRemaining: 5,
};
