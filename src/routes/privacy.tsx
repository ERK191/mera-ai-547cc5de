import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Mera" },
      { name: "description", content: "How Mera handles account details, chats, files, voice, screen sharing, browser storage and visitor analytics." },
      { property: "og:title", content: "Privacy Policy — Mera" },
      { property: "og:description", content: "Learn what information Mera processes, who receives it and the choices you have." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <LegalSection title="1. Who this policy covers">
        <p><strong>Operator responsible for information:</strong> [FULL LEGAL NAME OF INDIVIDUAL OR REGISTERED ENTITY OPERATING MERA]</p>
        <p><strong>Privacy contact email:</strong> [EMAIL FOR PRIVACY AND ACCOUNT-DELETION REQUESTS]</p>
        <p><strong>Operator location:</strong> [COUNTRY AND STATE / PROVINCE, IF APPLICABLE — ALIGN WITH THE REVIEWED TERMS]</p>
        <p>This policy explains how Mera's operator handles information when you visit Mera, create an account or use chat, voice, files and screen sharing.</p>
        <p>Mera uses service providers to operate. We do not sell your personal information or use it for third-party advertising.</p>
      </LegalSection>

      <LegalSection title="2. Information you provide">
        <ul>
          <li><strong>Account information:</strong> your email address, display name, account identifier and authentication details. Passwords are handled by the authentication service and are not stored by Mera as readable text.</li>
          <li><strong>Chat content:</strong> messages you send, Mera's replies, your assistant or roleplay choice and the names and contents of files or images you attach.</li>
          <li><strong>Voice input:</strong> when you choose the microphone, your browser's speech-recognition feature turns speech into text. That transcript becomes a chat message when submitted. Your browser provider may process the audio under its own privacy terms.</li>
          <li><strong>Screen sharing:</strong> only after you agree and choose what to share, Mera captures a screenshot about every 15 seconds and sends it to the AI service for commentary.</li>
          <li><strong>Age and parental setup:</strong> your self-declared birth date. For an under-13 account, Mera also stores the parent or guardian's email and whether parental controls are enabled. Mera does not independently verify the birth date, identity or permission.</li>
          <li><strong>Usage information:</strong> the number of messages associated with your account for the current weekly allowance.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. How Mera uses information">
        <p>Mera uses this information to sign you in, display your profile, apply age and parental-access requirements, generate text and spoken replies, read attachments you choose to send, comment on shared screens, enforce the 300-message weekly limit, keep the service secure and fix errors.</p>
        <p>Where data protection law requires a legal basis, Mera relies on performing the service you request, your consent for optional features such as screen sharing, legitimate interests in operating and securing the service, and compliance with legal obligations.</p>
      </LegalSection>

      <LegalSection title="4. Chats, files and screenshots">
        <p>Your visible chat history and assistant/roleplay preference are stored in your browser's local storage, separated by account ID. Mera does not save that visible conversation history in its account database. Clearing the chat in Mera removes it from that browser's history; you can also clear it through your browser settings.</p>
        <p>When you send a message, its contents and any selected attachments are transmitted through Mera's hosting and AI providers to produce a reply. Screen screenshots are removed from Mera's saved browser chat history, but they are still transmitted to the AI service while sharing is active. Operational or security logs kept by service providers may include request information under their own retention policies.</p>
        <p>Speech generation sends Mera's reply text to the speech provider and returns generated audio to your browser. Mera does not add that audio to your saved chat history.</p>
      </LegalSection>

      <LegalSection title="5. Service providers who receive data">
        <ul>
          <li><strong>Lovable Cloud and hosting:</strong> provides accounts, the database, application hosting and request processing. It receives account, usage and request information needed to run Mera.</li>
          <li><strong>Lovable AI Gateway and AI providers:</strong> chat messages, attached document text and images are processed through Lovable's AI Gateway using OpenAI. Reply text sent for speech generation is processed through the gateway using Google. See <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">Lovable's privacy policy</a>, <a href="https://openai.com/policies/privacy-policy/" target="_blank" rel="noreferrer">OpenAI's privacy policy</a> and <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google's privacy policy</a>.</li>
          <li><strong>Google or Lovable sign-in:</strong> if you choose a social sign-in option, that provider processes your sign-in and shares the account information needed to authenticate you.</li>
          <li><strong>Google Fonts:</strong> Mera loads fonts from Google. Your browser connects to Google, which receives technical request information such as your IP address and browser details.</li>
          <li><strong>Your browser's speech provider:</strong> if your browser uses an online speech-recognition service, that provider processes microphone audio when you choose voice input.</li>
        </ul>
        <p>We may also disclose information when required by law, to protect rights and safety, or as part of a transfer of the service, subject to applicable law.</p>
      </LegalSection>

      <LegalSection title="6. Lovable visitor analytics">
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal.</p>
        <p>We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
        <p>Lovable's analytics uses no cookies, stores nothing on the visitor's device, doesn't keep IP addresses and doesn't identify visitors.</p>
        <p>Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">Lovable's privacy policy</a> explains how it handles it.</p>
        <p>On this site, it records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and which buttons and links they click.</p>
        <p>Detailed analytics data is kept for 90 days. Daily summaries are kept for a year.</p>
      </LegalSection>

      <LegalSection title="7. Cookies and browser storage">
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
        <p>Mera also uses browser local storage for your sign-in session, visible chat history and assistant/roleplay preference. This storage stays in your browser until you clear it, sign out where supported, or your browser removes it. Browser storage is not the same as a cookie, but it can remain on your device.</p>
      </LegalSection>

      <LegalSection title="8. Retention and deletion">
        <p>The operator must complete the following retention details using actual practices and verified provider settings. No duration below is a confirmed retention or deletion promise until completed and reviewed.</p>
        <ul>
          <li><strong>Account, profile, age and parental-setup records:</strong> [HOW LONG THESE RECORDS ARE KEPT WHILE ACTIVE AND AFTER ACCOUNT CLOSURE, AND WHY]</li>
          <li><strong>Weekly message-usage records:</strong> [RETENTION PERIOD AND WHEN OLD WEEKLY RECORDS ARE DELETED]</li>
          <li><strong>Operational and security logs:</strong> [WHAT IS LOGGED, WHO KEEPS IT, RETENTION PERIODS AND SECURITY / LEGAL REASONS]</li>
          <li><strong>AI requests, attachments and voice processing:</strong> [VERIFIED PROVIDER RETENTION PERIODS, SETTINGS AND RELEVANT POLICY LINKS]</li>
          <li><strong>Deletion requests:</strong> [EXPECTED TIME TO PROCESS REQUESTS, BACKUP DELETION TIMING AND ANY LEGAL RETENTION EXCEPTIONS]</li>
        </ul>
        <p>Browser chat history remains until you clear it or your browser removes it. Screen screenshots are excluded from saved browser history, but are sent to the AI service. Confirm upstream retention separately; removing browser history does not delete provider logs. Lovable visitor analytics has the separate retention periods described above.</p>
        <p>You can ask Mera's operator to delete your account and associated server-side information. Some information may need to be kept where the law requires it. Deleting your account does not automatically erase chat history already stored in a browser, so clear that history as well, especially on a shared device.</p>
      </LegalSection>

      <LegalSection title="9. Your rights and choices">
        <p>Depending on where you live, you may have rights to access, correct, delete or receive a copy of your personal information, object to or restrict some processing, withdraw consent and complain to a data protection authority.</p>
        <p>You can use Mera without microphone or screen sharing. You can turn voice replies off, remove attachments before sending, stop screen sharing, clear your chat and sign out. A Global Privacy Control signal stops Lovable's recording of clicks and other actions.</p>
        <p>To make a privacy or account-deletion request, email [EMAIL FOR PRIVACY AND ACCOUNT-DELETION REQUESTS]. We may need to verify that the request concerns your account.</p>
      </LegalSection>

      <LegalSection title="10. Security, international processing and children">
        <p>We and our providers use reasonable safeguards, but no online service can guarantee absolute security. Avoid sending passwords, financial credentials or highly sensitive information through chat or screen sharing.</p>
        <p>Mera's providers may process information in countries other than yours. Their policies explain their transfer safeguards.</p>
        <p>Under-13 accounts cannot use Mera unless a parent or legal guardian completes the parental-control setup. These accounts remain in safe mode. Age and parental permission are self-declared and are not independently verified. If you believe a child provided information without the required permission, contact Mera's operator.</p>
      </LegalSection>

      <LegalSection title="11. Changes and contact">
        <p>We may update this policy when Mera, its providers or legal requirements change. The date at the top shows the latest version. Significant changes may receive additional notice.</p>
        <p>For privacy questions or requests, contact [FULL LEGAL OPERATOR NAME] at [EMAIL FOR PRIVACY AND ACCOUNT-DELETION REQUESTS].</p>
      </LegalSection>
    </LegalPage>
  );
}
