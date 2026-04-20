import { type FC } from "react";
import { FileText } from "lucide-react";
import Footer from "../../components/LegalDoc/Footer";
import Header from "../../components/LegalDoc/Header";
import ContentBlock from "../../components/LegalDoc/ContentBlock";
import TermsContent from "../../components/LegalDoc/TermsContent";

const TermsAndConditionsPage: FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center -mt-25 py-8">
      <div className="max-w-5xl mx-auto py-20">
        <Header icon={FileText} title="Terms & Conditions" />

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Terms and Conditions
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Last Updated: 28 December 2025
            </p>
          </div>

          <div className="prose dark:prose-invert max-w-none">
            <ContentBlock>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                These Terms and Conditions ("Terms") govern the access to and
                use of the ScoreBoat web application and related services
                (collectively, the "Service"). By accessing or using the
                Service, you agree to be bound by these Terms. If you do not
                agree, you must not use the Service.
              </p>
            </ContentBlock>
            <TermsContent />
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default TermsAndConditionsPage;
