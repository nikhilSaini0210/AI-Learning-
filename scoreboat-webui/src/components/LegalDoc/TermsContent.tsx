import { type FC } from "react";
import ContentBlock from "./ContentBlock";
import Section from "./Section";
import ContactInfo from "./ContactInfo";
import List from "./List";

const TermsContent: FC = () => {
  return (
    <div className="space-y-4">
      <Section title="1. About ScoreBoat" defaultOpen={true}>
        <ContentBlock>
          <p>
            ScoreBoat is operated by ScoreBoat LLP, an entity registered in
            India. The Service provides AI-assisted exam preparation tools,
            including generation of practice questions for competitive
            examinations such as UPSC and other similar exams.
          </p>
          <p className="mt-3">
            For any queries, you may contact us at: <ContactInfo />
          </p>
        </ContentBlock>
      </Section>

      <Section title="2. Eligibility">
        <ContentBlock>
          <List
            items={[
              "The Service is intended for users who are 18 years of age or older.",
              "By using the Service, you represent and warrant that you are legally competent to enter into a binding contract under Indian law.",
              "The Service may be used by individuals, students, and institutions, subject to compliance with these Terms.",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="3. Nature of Service & Disclaimer">
        <ContentBlock>
          <p>
            ScoreBoat provides AI-generated practice questions intended solely
            for exam preparation and self-assessment purposes.
          </p>
          <p className="mt-3 font-semibold text-amber-600 dark:text-amber-400">
            Important Disclaimers:
          </p>
          <List
            items={[
              "The content generated on the platform is not official, not authoritative, and not guaranteed to reflect actual examination questions or patterns.",
              "ScoreBoat is not affiliated with, endorsed by, or connected to UPSC, State Public Service Commissions, or any government body.",
              "While reasonable efforts are made to provide useful content, the Service relies on automated systems and third-party technologies.",
              "Errors, inaccuracies, or omissions may occur, and ScoreBoat does not guarantee the correctness, completeness, or suitability of the generated content.",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="4. AI-Generated Content">
        <ContentBlock>
          <p>
            All questions, evaluations, and related outputs generated through
            the Service are created using automated systems.
          </p>
          <p className="mt-3 font-semibold">Users acknowledge that:</p>
          <List
            items={[
              "The content is generated algorithmically",
              "The content may contain factual, conceptual, or contextual inaccuracies",
              "Such content should not be treated as definitive academic or examination material",
              "Users are granted a limited, non-transferable, non-exclusive license to access and use the generated content only within the Service",
              "Users do not acquire ownership rights over any generated content",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="5. Restrictions on Use">
        <ContentBlock>
          <p className="font-semibold text-red-600 dark:text-red-400">
            Users agree that they shall not:
          </p>
          <List
            items={[
              "Download, copy, reproduce, scrape, or store generated questions or evaluations",
              "Share, resell, sublicense, publish, or commercially exploit any content from the Service",
              "Use bots, scripts, automation tools, or bulk extraction methods to access the Service",
              "Circumvent or attempt to bypass technical or security measures of the platform",
              "Use the Service in any manner that is unlawful or harmful to ScoreBoat or its users",
            ]}
          />
          <p className="mt-3">
            ScoreBoat reserves the right to monitor usage to ensure compliance.
          </p>
        </ContentBlock>
      </Section>

      <Section title="6. User Accounts">
        <ContentBlock>
          <List
            items={[
              "Users may be required to create an account to access certain features.",
              "You are responsible for maintaining the confidentiality of your login credentials.",
              "All activities performed through your account are your responsibility.",
              "ScoreBoat reserves the right to suspend or terminate accounts at its sole discretion, with or without notice, in case of violation of these Terms.",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="7. Payments, Subscriptions & Refunds">
        <ContentBlock>
          <p>
            The Service operates on a paid subscription model, with monthly
            and/or yearly plans.
          </p>
          <p className="mt-3">
            Payments are processed through third-party payment gateways,
            including UPI, debit cards, net banking, and other online payment
            methods. ScoreBoat does not store sensitive payment information.
          </p>
          <p className="mt-3 font-semibold">Refund Policy:</p>
          <List
            items={[
              "Refunds may be requested within 7 days of purchase or before attempting more than 2 tests, whichever occurs first.",
              "Refunds, if approved, will be processed to the original payment method.",
              "No refunds will be issued beyond this period or usage threshold.",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="8. User Data & Privacy">
        <ContentBlock>
          <p className="font-semibold">ScoreBoat may collect and process:</p>
          <List
            items={[
              "Profile details provided by users",
              "Uploaded text, syllabus, or study-related inputs",
              "Usage and interaction data",
            ]}
          />
          <p className="mt-3">
            User inputs may be stored to improve service performance and user
            experience. User data is handled in accordance with applicable
            Indian laws, including the Information Technology Act, 2000 and the
            Digital Personal Data Protection Act, 2023.
          </p>
          <p className="mt-3">
            User inputs are not intentionally shared with external AI providers
            for independent processing beyond what is required to deliver the
            Service.
          </p>
        </ContentBlock>
      </Section>

      <Section title="9. Intellectual Property">
        <ContentBlock>
          <p>
            All rights, title, and interest in the Service, including software,
            design, text, and generated outputs, belong to ScoreBoat LLP or its
            licensors. No rights are granted except as expressly stated in these
            Terms.
          </p>
        </ContentBlock>
      </Section>

      <Section title="10. Limitation of Liability">
        <ContentBlock>
          <p className="font-semibold">
            To the maximum extent permitted under applicable law:
          </p>
          <List
            items={[
              "ScoreBoat shall not be liable for any indirect, incidental, special, consequential, or punitive damages",
              "ScoreBoat makes no warranties regarding exam outcomes, performance improvements, or success",
              "Use of the Service is at the user's sole risk",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="11. Indemnification">
        <ContentBlock>
          <p>
            You agree to indemnify and hold harmless ScoreBoat LLP, its
            partners, employees, and affiliates from any claims, damages,
            losses, or expenses arising from:
          </p>
          <List
            items={[
              "Your use of the Service",
              "Violation of these Terms",
              "Violation of any applicable law or third-party rights",
            ]}
          />
        </ContentBlock>
      </Section>

      <Section title="12. Termination">
        <ContentBlock>
          <p>
            ScoreBoat may suspend or terminate access to the Service at any
            time, without prior notice, for conduct that it reasonably believes
            violates these Terms or is harmful to the platform or other users.
          </p>
        </ContentBlock>
      </Section>

      <Section title="13. Governing Law & Dispute Resolution">
        <ContentBlock>
          <p>
            These Terms shall be governed by and construed in accordance with
            the laws of India. Any disputes shall be subject to the exclusive
            jurisdiction of courts in Delhi, India.
          </p>
          <p className="mt-3">
            Disputes shall first be attempted to be resolved through
            arbitration, in accordance with the Arbitration and Conciliation
            Act, 1996. The seat of arbitration shall be Delhi, and proceedings
            shall be conducted in English.
          </p>
        </ContentBlock>
      </Section>

      <Section title="14. Modifications to Terms">
        <ContentBlock>
          <p>
            ScoreBoat reserves the right to modify these Terms at any time.
            Continued use of the Service after changes constitutes acceptance of
            the updated Terms.
          </p>
        </ContentBlock>
      </Section>

      <Section title="15. Contact">
        <ContentBlock>
          <p>
            For any questions or concerns regarding these Terms, please contact:
          </p>
          <div className="mt-2">
            <ContactInfo />
          </div>
        </ContentBlock>
      </Section>
    </div>
  );
};

export default TermsContent;
