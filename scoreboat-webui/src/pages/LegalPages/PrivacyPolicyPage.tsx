import { type FC } from "react";
import { Shield } from "lucide-react";
import Header from "../../components/LegalDoc/Header";
import Footer from "../../components/LegalDoc/Footer";
import ContentBlock from "../../components/LegalDoc/ContentBlock";
import PrivacyContent from "../../components/LegalDoc/PrivacyContent";

const PrivacyPolicyPage: FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center -mt-25 py-8">
      <div className="max-w-5xl mx-auto py-20">
        <Header icon={Shield} title="Privacy Policy" />

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Privacy Policy
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Last Updated: 28 December 2025
            </p>
          </div>

          <div className="prose dark:prose-invert max-w-none">
            <ContentBlock>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                ScoreBoat LLP ("Scoreboat", "ScoreBoat", "we", "our", or "us")
                respects your privacy and is committed to protecting your
                personal data. This Privacy Policy explains how we collect, use,
                store, and protect information when you access or use the Score
                Boat web application and related services (the "Service"). By
                using the Service, you agree to the practices described in this
                Privacy Policy.
              </p>
            </ContentBlock>
            <PrivacyContent />
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
