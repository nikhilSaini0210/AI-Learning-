import { type FC } from "react";
import Section from "./Section";
import ContentBlock from "./ContentBlock";
import ContactInfo from "./ContactInfo";
import List from "./List";

const PrivacyContent: FC = () => {
  return (
    <div className="space-y-4">
      <Section title="1. Who We Are" defaultOpen={true}>
        <ContentBlock>
          <p>
            ScoreBoat is operated by ScoreBoat LLP, India. We provide
            AI-assisted tools for exam preparation, including generation of
            practice questions and evaluations.
          </p>
          <div className="mt-3">
            <p>
              Contact Email: <ContactInfo />
            </p>
          </div>
        </ContentBlock>
      </Section>

      <Section
        title="2. Information We Collect"
        subtitle="We may collect the following categories of personal data:"
      >
        <ContentBlock>
          <p className="font-semibold mb-3">2.1 Information You Provide</p>
          <List
            items={[
              "Name, email address, and profile details",
              "Account credentials",
              "Study preferences, subject areas, and syllabus inputs",
              "Text or content uploaded by you for question generation",
              "Communication sent to us via email or support channels",
            ]}
          />

          <p className="font-semibold mb-3 mt-4">
            2.2 Automatically Collected Information
          </p>
          <List
            items={[
              "Device information (browser type, operating system)",
              "IP address and approximate location",
              "Usage data such as pages visited, features used, and timestamps",
              "Log files and diagnostic data",
            ]}
          />

          <p className="font-semibold mb-3 mt-4">2.3 Payment Information</p>
          <List
            items={[
              "Payments are processed by third-party payment gateways (e.g., UPI, debit cards, net banking)",
              "ScoreBoat does not store your card or banking details",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="3. How We Use Your Information">
        <ContentBlock>
          <p>We use your information to:</p>
          <List
            items={[
              "Create and manage user accounts",
              "Provide and improve the Service",
              "Generate personalized practice content",
              "Process subscriptions and payments",
              "Monitor usage and prevent misuse or fraud",
              "Communicate important service-related updates",
              "Comply with legal and regulatory obligations",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="4. AI and Automated Processing">
        <ContentBlock>
          <List
            items={[
              "The Service uses automated systems to generate practice questions and evaluations.",
              "User-provided inputs may be stored and processed to improve accuracy and user experience.",
              "ScoreBoat does not intentionally share personal data with external AI providers for independent processing beyond what is necessary to operate the Service.",
              "AI-generated outputs may contain inaccuracies and should be used only for practice purposes.",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="5. Cookies and Tracking Technologies">
        <ContentBlock>
          <p>
            We may use cookies or similar technologies to enhance functionality,
            analyze usage, and improve performance.
          </p>
          <p className="mt-3">
            You may disable cookies through your browser settings; however, some
            features may not function properly.
          </p>
        </ContentBlock>
      </Section>

      <Section title="6. Data Sharing and Disclosure">
        <ContentBlock>
          <p className="font-semibold">We do not sell your personal data.</p>
          <p className="mt-3">
            We may share information only in the following circumstances:
          </p>
          <List
            items={[
              "With service providers who assist in hosting, analytics, payment processing, or security",
              "To comply with legal obligations or lawful government requests",
              "To protect the rights, safety, or property of ScoreBoat, its users, or the public",
              "In connection with a merger, acquisition, or restructuring, subject to confidentiality safeguards",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="7. Data Retention">
        <ContentBlock>
          <List
            items={[
              "We retain personal data only for as long as necessary to fulfil the purposes outlined in this Policy.",
              "Data may be retained longer where required by law or for legitimate business interests.",
              "You may request deletion of your account and associated data, subject to legal requirements.",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="8. Data Security">
        <ContentBlock>
          <p>
            We implement reasonable administrative, technical, and
            organizational safeguards to protect personal data.
          </p>
          <p className="mt-3 text-amber-600 dark:text-amber-400">
            Despite these measures, no system can guarantee absolute security.
          </p>
        </ContentBlock>
      </Section>

      <Section title="9. Your Rights (India)">
        <ContentBlock>
          <p>
            In accordance with the Digital Personal Data Protection Act, 2023,
            you have the right to:
          </p>
          <List
            items={[
              "Access information about your personal data",
              "Request correction or updating of inaccurate data",
              "Request deletion of personal data, subject to legal obligations",
              "Withdraw consent where processing is based on consent",
            ]}
          />
          <p className="mt-3">
            To exercise your rights, please contact us at <ContactInfo />
          </p>
        </ContentBlock>
      </Section>

      <Section title="10. Children's Privacy">
        <ContentBlock>
          <p>
            The Service is intended only for users 18 years of age or older. We
            do not knowingly collect personal data from minors.
          </p>
        </ContentBlock>
      </Section>

      <Section title="11. Third-Party Links">
        <ContentBlock>
          <p>
            The Service may contain links to third-party websites or services.
            We are not responsible for the privacy practices of such third
            parties.
          </p>
        </ContentBlock>
      </Section>

      <Section title="12. International Users">
        <ContentBlock>
          <p>
            The Service is operated from India. By using the Service, you
            consent to the processing and storage of your data in India.
          </p>
        </ContentBlock>
      </Section>

      <Section title="13. Changes to This Privacy Policy">
        <ContentBlock>
          <p>
            We may update this Privacy Policy from time to time. Changes will be
            posted on this page with an updated date. Continued use of the
            Service constitutes acceptance of the revised Policy.
          </p>
        </ContentBlock>
      </Section>

      <Section title="14. Contact Us">
        <ContentBlock>
          <p>
            If you have any questions or concerns regarding this Privacy Policy,
            please contact:
          </p>
          <div className="mt-2 space-y-1">
            <p>
              Email: <ContactInfo />
            </p>
            <p className="text-gray-700 dark:text-gray-300">
              Operator: ScoreBoat LLP
            </p>
          </div>
        </ContentBlock>
      </Section>
    </div>
  );
};

export default PrivacyContent;
