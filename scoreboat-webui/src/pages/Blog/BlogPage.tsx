import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Rocket } from "lucide-react";

type BlogContent = {
  title: string;
  summary: string; // short relatable intro (SEO + preview)
  keywords: string[]; // SEO keywords
  body: string;
};

const BLOG_CONTENT: Record<string, BlogContent> = {
  neet: {
    title: "NEET: How ScoreBoat Transforms Your Medical Entrance Preparation",

    summary:
      "Prepare smarter for NEET with AI-powered mock tests, personalized analytics, and adaptive practice designed to improve accuracy, speed, and rank prediction.",

    keywords: [
      "NEET mock test",
      "NEET preparation online",
      "NEET practice questions",
      "AI mock test for NEET",
      "NEET exam preparation India",
      "medical entrance mock test",
      "NEET test series",
      "adaptive learning NEET",
      "ScoreBoat NEET practice",
      "NEET rank improvement strategy",
    ],
    body: `The road to medical school is competitive. Many platforms offer question banks, but they rarely mirror the real exam's evolving patterns or give you the personal insights you need to improve.

ScoreBoat approaches NEET preparation differently. We generate high-quality, AI-curated mock tests that simulate the real NEET environment — including timed sections, question mixing by difficulty, and post-test analytics that surface the exact concepts you missed. Instead of one-size-fits-all practice sets, our AI adapts question themes to your performance, prioritizing topics where you lose marks.

What other platforms lack:
- Generic question pools that repeat the same patterns.
- Limited analytics — often only raw scores without actionable next steps.
- No contextual explanations tied to each student's weaknesses.

What ScoreBoat delivers:
- Personalized, difficulty-graded mock exams tailored to your weak topics.
- Detailed, easy-to-follow explanations and topic-wise revision cards.
- Progress dashboards that show trends, predicted score ranges, and recommended study plans.

Why coaches and students partner with ScoreBoat:
Coaching institutes can integrate our mock-test reports into their classroom strategy, using objective data to target student interventions. Students get a study plan that evolves with their performance, saving time and focusing effort where it matters most. If you're a coaching partner interested in collaboration, visit our Contact page to learn about white-label options and integrations.`,
  },
  jee: {
    title: "JEE: Precision Practice That Builds Rank",

    summary:
      "Boost your JEE rank using adaptive mock tests, concept-based analytics, and AI-driven performance insights designed for IIT aspirants.",

    keywords: [
      "JEE mock test online",
      "JEE Main preparation",
      "JEE Advanced practice test",
      "IIT entrance preparation",
      "JEE adaptive mock test",
      "physics chemistry maths mock",
      "JEE rank improvement",
      "engineering entrance practice",
      "AI learning JEE",
      "ScoreBoat JEE test series",
    ],

    body: `Success in JEE demands concept clarity, speed, and smart strategy. Traditional platforms often prioritize volume over targeted practice, leaving students unsure how to translate practice into rank improvement.

ScoreBoat's JEE solution centers on adaptive practice and analytics. Our engine crafts mocks that emphasize conceptual variety, calibrated time pressure, and step-by-step solutions that reinforce learning. We highlight not just which questions you got wrong, but why — connecting mistakes to underlying misconceptions.

What other platforms miss:
- Lack of adaptive progression across sessions.
- Minimal support for conceptual remediation tied to mistakes.
- Poor integration for coaching workflows.

What ScoreBoat provides:
- Adaptive problem selection that adjusts difficulty based on recent performance.
- Concept-level tagging so you can target revision on the exact ideas you struggle with.
- Coach dashboards and exportable reports for batch-level monitoring and targeted interventions.

Our marketing mission is simple: make practice purposeful. Coaches who partner with ScoreBoat gain a data-driven layer for their teaching; students gain clearer, faster routes to rank improvement. Learn about partnership options on our Contact page.`,
  },
  upsc: {
    title: "UPSC: Structured Practice, Current Affairs, and Confidence",

    summary:
      "Prepare for UPSC with structured mock tests, answer-writing analytics, and AI-generated revision insights aligned with the UPSC syllabus.",

    keywords: [
      "UPSC mock test",
      "UPSC prelims practice",
      "UPSC mains answer writing",
      "IAS preparation online",
      "UPSC current affairs test",
      "civil services mock exam",
      "UPSC preparation India",
      "AI UPSC preparation",
      "UPSC test series online",
      "ScoreBoat UPSC practice",
    ],

    body: `UPSC preparation is holistic — it requires breadth, answer-writing practice, and a strong hold on current affairs. Many platforms fragment resources: static articles here, question banks there, with no unified feedback loop.

ScoreBoat solves this by combining structured mock suites with AI-assisted synthesis. Our platform generates section-wise tests, curated mains-style questions, and concise current-affairs briefs tied to the syllabus. After each mock, aspirants receive targeted notes and revision flashcards that summarize what to review.

What competing platforms often lack:
- Integrated test-to-revision workflows.
- Granular feedback for answer-writing improvement.
- Tools that help coaching centers scale high-quality evaluation.

What ScoreBoat fills:
- End-to-end mock cycles: attempt → analyze → revise.
- AI-generated model answers and improvement suggestions for mains practice.
- Collaboration features for coaching partners to standardize evaluation and scale mentorship.

UPSC aspirants and coaching institutes alike choose ScoreBoat for its holistic, actionable approach. To explore collaboration and evaluation services, see our Contact page for partnership details.
`,
  },
  cat: {
    title: "CAT: Speed, Strategy, and Score Optimization",

    summary:
      "Improve CAT percentile with realistic sectional mocks, time-management analytics, and AI-powered strategy recommendations.",

    keywords: [
      "CAT mock test",
      "CAT preparation online",
      "MBA entrance practice",
      "CAT percentile improvement",
      "VARC DILR Quant mock",
      "CAT test series India",
      "MBA entrance exam preparation",
      "CAT sectional mock test",
      "adaptive CAT practice",
      "ScoreBoat CAT mock",
    ],
    body: `CAT success is about more than raw intelligence — it's about strategy, time allocation, and sectional mastery. Generic test banks fail to train students under real CAT-like pressure and rarely provide the strategy signals coaches need to help students improve.

ScoreBoat creates sectional and full-length mocks crafted to mirror CAT's difficulty curves. Our diagnostic reports break down performance across Quant, DILR, and VARC, and provide recommended practice drills to shore up weak sections.

Where other platforms fall short:
- Insufficient emphasis on sectional strategy and time-slices.
- Minimal personalized recommendations based on sectional trends.

ScoreBoat advantages:
- Realistic sectional mocks with time-slice analytics.
- Strategy-focused feedback: when to attempt, when to skip, and how to pace.
- Tools for coaching centers to run mock cycles, compare batch performance, and deliver focused coaching modules.

This is an ideal platform for both individual aspirants and coaching partners who want data-backed preparation routines. Contact us to discuss bulk partnerships and coaching integrations.
`,
  },
  gate: {
    title: "GATE: Concept-Driven Practice for Technical Mastery",

    summary:
      "Strengthen engineering concepts with subject-wise GATE mock tests, detailed solutions, and AI-powered diagnostic analytics.",

    keywords: [
      "GATE mock test",
      "GATE preparation online",
      "engineering entrance practice",
      "GATE subject wise test",
      "mechanical civil cs gate mock",
      "GATE exam preparation India",
      "GATE test series",
      "technical exam mock test",
      "ScoreBoat GATE practice",
      "AI learning GATE",
    ],

    body: `GATE tests deep subject understanding and problem-solving under time constraints. Students need targeted practice that strengthens concepts and exposes them to GATE-style problem templates.

ScoreBoat's approach for GATE is to provide curated, subject-tagged mock tests and explanatory solutions that focus on conceptual clarity. We prioritize clarity in solutions and provide practice paths that align with typical GATE question patterns.

Gaps in other offerings:
- Question banks without clear conceptual mapping.
- Sparse explanations that don't teach problem patterns.

ScoreBoat's offering:
- Subject-wise diagnostic tests that identify core concept gaps.
- Rich, stepwise solutions and revision flashcards.
- Collaboration tools for faculty to assign tests and track student concept mastery.

If you're a coaching faculty member, ScoreBoat helps you scale consistent evaluation and accelerate student readiness for GATE's toughest problems. See our Contact page to learn about academic partnerships.
`,
  },
  ssc: {
    title: "SSC: Master Objective Tests with Strategy and Consistency",

    summary:
      "Prepare for SSC exams with exam-pattern mocks, speed analytics, and targeted revision insights for better accuracy and consistency.",

    keywords: [
      "SSC mock test",
      "SSC CGL preparation",
      "SSC CHSL practice test",
      "government exam preparation",
      "SSC exam mock series",
      "objective exam practice",
      "SSC speed accuracy test",
      "SSC preparation India",
      "ScoreBoat SSC practice",
      "adaptive SSC learning",
    ],

    body: `SSC aspirants compete in a fast-paced objective environment where speed, accuracy, and pattern recognition matter. Many platforms provide large question sets but do not emphasize repeatable strategies or analytics that reveal why mistakes happen.

ScoreBoat focuses on turning practice into measurable improvement. Our mocks simulate exam patterns, provide time-based scoring insights, and deliver topic-wise weaknesses that students can target during limited study hours.

Shortcomings of common platforms:
- Volume without actionable insight.
- Weak support for coaching teams to manage large batches.

ScoreBoat strengths:
- Exam-patterned mocks and topic-prioritized revision cards.
- Batch reporting and performance filters for coaching partners.
- Affordable, adaptive practice that scales across thousands of students.

Coaching centers partner with ScoreBoat to offer standardized mock cycles, objective evaluation, and focused remediation. To partner with us or learn about bulk accounts, visit our Contact page.
`,
  },
};

const BlogPage: React.FC = () => {
  const params = useParams();
  const slug = (params.slug || "").toLowerCase();
  const content = BLOG_CONTENT[slug];

  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (!content) return;

    document.title = content.title;

    const metaKeywords = document.querySelector('meta[name="keywords"]');

    if (metaKeywords) {
      metaKeywords.setAttribute("content", content.keywords.join(", "));
    }
  }, [content]);

  if (!content) {
    return (
      <div className="max-w-3xl mx-auto py-24 px-4 text-center">
        <h1 className="text-2xl font-semibold mb-4">Blog not found</h1>
        <Link to="/" className="text-primary hover:underline">
          Return to home
        </Link>
      </div>
    );
  }

  return (
    <main className="relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
            {content.title}
          </h1>

          <p className="mt-4 text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
            {content.summary}
          </p>

          <div className="mt-6 flex justify-center">
            <CTAButton />
          </div>
        </motion.div>
        <motion.div
          layout
          className="
            bg-white dark:bg-neutral-900
            border border-gray-200 dark:border-neutral-800
            rounded-2xl shadow-sm overflow-hidden
          "
        >
          <button
            onClick={() => setIsOpen((v) => !v)}
            className="
              w-full flex items-center justify-between
              px-6 py-5 text-left
              hover:bg-gray-50 dark:hover:bg-neutral-800
              transition-colors
            "
          >
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Read Full Article
            </h2>

            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.25 }}
            >
              <ChevronDown className="text-gray-500" />
            </motion.div>
          </button>

          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                key="article"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="px-6 pb-6"
              >
                <p className="whitespace-pre-line leading-relaxed text-gray-700 dark:text-gray-300">
                  {content.body}
                </p>

                <div className="mt-8">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">
                    Popular Searches
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {content.keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="text-xs px-3 py-1 rounded-full bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-gray-300"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-10 flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    Ready to practice instead of just reading?
                  </p>

                  <CTAButton small />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </main>
  );
};

const CTAButton = ({ small = false }) => (
  <Link
    to="/login"
    className={`
        group relative inline-flex items-center gap-3
        ${small ? "px-5 py-2.5" : "px-6 py-3"}
        rounded-xl font-semibold
        bg-green-600 dark:bg-green-500 text-white
        shadow-lg shadow-green-500/20
        hover:shadow-green-500/40
        hover:-translate-y-0.5 active:translate-y-0
        transition-all duration-300
      `}
  >
    <span
      className="
          absolute inset-0 rounded-xl
          bg-green-500 opacity-0
          group-hover:opacity-20 blur-xl
          transition duration-300
        "
    />

    <Rocket
      size={20}
      className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5"
    />

    <span className="relative z-10">
      {small ? "Start Practice" : "Start Mock Test"}
    </span>
  </Link>
);

export default BlogPage;
