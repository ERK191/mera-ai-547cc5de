import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "What Mera keeps",
    body: "Your email and sign-in, your display name, the birth date you confirm, a parent or guardian’s email for accounts under 13, and how many messages you have sent this week.",
  },
  {
    title: "Your conversations",
    body: "Messages you send are passed to Mera’s AI provider to write a reply. In this app the conversation is saved on this phone only, under your account, and you can clear it in Settings.",
  },
  {
    title: "Age and safety",
    body: "Your birth date decides whether chat runs in safe mode. Birth dates and parent or guardian permission are what you tell Mera; they are not independently verified.",
  },
  {
    title: "Deleting your data",
    body: "Settings has Delete account, which removes your account and the details above from Mera.",
  },
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 32 }}
    >
      {SECTIONS.map((section, index) => (
        <Text key={section.title} className={`text-[17px] leading-[24px] ${index > 0 ? "mt-group" : ""}`}>
          <Text className="text-[17px] font-semibold leading-[24px]">{section.title}{"\n"}</Text>
          <Text className="text-[17px] leading-[24px] text-muted-foreground">{section.body}</Text>
        </Text>
      ))}
    </ScrollView>
  );
}
