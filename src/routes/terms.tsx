import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Mera" },
      { name: "description", content: "The rules for using Mera, including accounts, AI content, screen sharing and weekly message limits." },
      { property: "og:title", content: "Terms of Service — Mera" },
      { property: "og:description", content: "Read the terms that apply when you use Mera's AI companion service." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <LegalSection title="1. About these terms">
        <p><strong>Operator:</strong> [FULL LEGAL NAME OF INDIVIDUAL OR REGISTERED ENTITY OPERATING MERA]</p>
        <p><strong>Contact email:</strong> [SUPPORT AND LEGAL CONTACT EMAIL]</p>
        <p>These Terms of Service are an agreement between you and Mera's operator. They govern your use of Mera's website, account, AI chat, voice, file and screen-sharing features.</p>
        <p>By creating an account or using Mera, you agree to these terms and our Privacy Policy. If you do not agree, do not use the service.</p>
      </LegalSection>

      <LegalSection title="2. Who may use Mera">
        <p>If you are under 13, a parent or legal guardian must give permission and complete Mera's parental-control setup before you can use the platform. Without that setup, under-13 accounts cannot access chat or creations. Higher minimum-age rules where you live still apply.</p>
        <p>All under-18 accounts use safe, age-appropriate chat. Mature, non-explicit topics are restricted to adults, and explicit sexual content is prohibited for everyone.</p>
        <p>You must provide accurate account information, keep your sign-in details secure and tell us if someone accesses your account without permission. You are responsible for activity through your account.</p>
      </LegalSection>

      <LegalSection title="3. Mera is an AI service">
        <p>Mera uses artificial intelligence to generate text, commentary and speech. AI can make mistakes, misunderstand context or produce inappropriate or inaccurate answers. Check important information before relying on it.</p>
        <p>Mera is not a doctor, lawyer, financial adviser, therapist or emergency service. Do not use Mera as a substitute for qualified professional help. If you or someone else is in immediate danger, contact local emergency services.</p>
        <p>You are responsible for decisions and actions based on Mera's output. Similar output may also be generated for other users.</p>
      </LegalSection>

      <LegalSection title="4. Messages, files and screen sharing">
        <p>You keep the rights you have in the messages, files, images and other material you submit. You give Mera's operator and the service providers who run Mera permission to process that material only as needed to provide, secure and improve the service.</p>
        <p>Only submit material you have the right to use. Do not upload another person's private or sensitive information without a lawful reason and any permission you need.</p>
        <p>Screen sharing is optional and starts only after you agree and choose a screen, window or tab. While active, Mera sends screenshots to the AI service about every 15 seconds so it can comment. You can stop sharing at any time. Do not share passwords, financial details, private messages or other sensitive content.</p>
      </LegalSection>

      <LegalSection title="5. Acceptable use">
        <p>You must not:</p>
        <ul>
          <li>Break the law, infringe someone's rights, harass people or promote violence or exploitation.</li>
          <li>Use Mera to create or distribute malware, fraud, spam or deceptive content.</li>
          <li>Attempt to access another account, bypass security or message limits, disrupt the service or probe it without permission.</li>
          <li>Upload unlawful content or content you do not have permission to share.</li>
          <li>Misrepresent AI output as human work where disclosure is required, or use Mera to make high-impact decisions about people without appropriate human review.</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Weekly limits and paid extras">
        <p>Each account may send 300 messages per week. The week starts on Monday at 00:00 UTC. Unused messages do not roll over.</p>
        <p>We may offer additional messages or features for payment. If we do, we will show the price and any additional terms before you buy. Until then, paid extra messages are not available.</p>
      </LegalSection>

      <LegalSection title="7. Availability and changes">
        <p>Mera may change, be interrupted or become unavailable. We do not promise uninterrupted operation or that every feature will work on every device or browser. Voice recognition may rely on your browser provider.</p>
        <p>We may add, change or remove features. We may suspend or end access when reasonably necessary, including for a serious breach of these terms, security risks, unlawful use or harm to the service or others.</p>
        <p>You may stop using Mera at any time. Clearing your browser's chat history does not delete your account.</p>
      </LegalSection>

      <LegalSection title="8. Ownership">
        <p>Mera's software, branding and original service content belong to Mera's operator or their licensors. These terms give you a limited, personal, non-transferable right to use the service while you follow them. They do not transfer ownership of Mera to you.</p>
      </LegalSection>

      <LegalSection title="9. Disclaimers and limits of liability">
        <p>To the extent allowed by law, Mera is provided on an “as is” and “as available” basis, without warranties that are not expressly stated in these terms.</p>
        <p>To the extent allowed by law, Mera's operator will not be liable for indirect, incidental, special or consequential losses, or for loss of profits, data or goodwill, arising from or related to your use of Mera.</p>
        <p>Nothing in these terms excludes or limits liability that cannot legally be excluded or limited, or removes consumer rights you have under mandatory law.</p>
      </LegalSection>

      <LegalSection title="10. Changes and contact">
        <p>We may update these terms as Mera changes or when the law requires it. The date at the top shows the latest version. If a change is significant, we may provide additional notice. Continuing to use Mera after updated terms take effect means you accept them.</p>
        <p>For questions about these terms, your account or a deletion request, contact [FULL LEGAL OPERATOR NAME] at [SUPPORT AND LEGAL CONTACT EMAIL].</p>
      </LegalSection>

      <LegalSection title="11. Governing law">
        <p><strong>Proposed governing-law location:</strong> [COUNTRY AND STATE / PROVINCE, IF APPLICABLE — CONFIRM WITH A QUALIFIED LEGAL ADVISER]</p>
        <p>The governing-law clause is incomplete until the operator supplies and reviews this location. Any completed clause must preserve mandatory consumer protections and other rights that apply where users live.</p>
      </LegalSection>
    </LegalPage>
  );
}
