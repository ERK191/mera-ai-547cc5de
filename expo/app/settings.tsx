import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { useAccount } from "@/lib/account";
import { clearHistory, loadHistory, saveHistory } from "@/lib/chat-store";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/session";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const SAFETY: Record<string, string> = {
  adult: "Adult account, 18 or older",
  safe: "Safe chat, ages 13 to 17",
  parent_required: "Parent or guardian setup required",
  unconfirmed: "Age not confirmed",
};

function Row({ label, onPress, destructive }: { label: string; onPress: () => void; destructive?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[52px] flex-row items-center justify-between active:opacity-60">
      <Text className={`flex-1 text-[17px] leading-[22px] ${destructive ? "text-destructive" : ""}`}>{label}</Text>
      {destructive ? null : <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />}
    </Pressable>
  );
}

function Heading({ children }: { children: string }) {
  return <Text className="mb-item mt-group text-[13px] font-semibold text-muted-foreground">{children}</Text>;
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const { session, account, mode, setMode } = useAccount();
  const userId = session?.user.id;
  const line = { borderTopWidth: 0.5, borderTopColor: c.border };

  async function clearConversation() {
    if (!userId) return;
    const kept = await loadHistory(userId);
    await clearHistory(userId);
    router.dismissTo("/");
    toast.show({
      message: "Conversation cleared",
      action: { label: "Undo", onPress: () => void saveHistory(userId, kept).then(() => router.replace("/")) },
    });
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingBottom: insets.bottom + 32 }}
    >
      <Heading>How Mera talks</Heading>
      <SegmentedControl
        options={[
          { label: "Assistant", value: "assistant" },
          { label: "Roleplay", value: "roleplay" },
        ]}
        value={mode}
        onChange={setMode}
      />

      <Heading>This week</Heading>
      <View className="flex-row items-baseline gap-stack">
        <Text className="text-[34px] font-semibold leading-[41px]" style={{ fontVariant: ["tabular-nums"] }}>
          {account ? String(account.remaining) : "–"}
        </Text>
        <Text className="flex-1 text-[17px] leading-[22px] text-muted-foreground">
          of {account?.weeklyLimit ?? 300} messages left
        </Text>
      </View>
      <Text className="mt-inline text-[15px] leading-[20px] text-muted-foreground">Resets Monday at 00:00 UTC.</Text>

      <Heading>Safety</Heading>
      <Text className="text-[17px] leading-[22px]">{account ? (SAFETY[account.status] ?? "Other") : "Loading"}</Text>
      {account?.admin ? <Text className="mt-inline text-[15px] leading-[20px] text-primary">Administrator account</Text> : null}
      <Text className="mt-inline text-[15px] leading-[20px] text-muted-foreground">
        Explicit sexual content and harmful instructions stay blocked for every account.
      </Text>

      <Heading>Account</Heading>
      {session?.user.email ? <Text className="pb-item text-[17px] leading-[22px]">{session.user.email}</Text> : null}
      <View style={line}>
        <Row label="Privacy" onPress={() => router.push("/privacy")} />
      </View>
      <View style={line}>
        <Row label="Clear conversation on this phone" onPress={() => void clearConversation()} />
      </View>
      <View style={line}>
        <Row label="Sign out" onPress={() => void signOut().then(() => router.dismissTo("/"))} />
      </View>
      <View style={line} className="mt-group">
        <Row label="Delete account" destructive onPress={() => router.push("/delete-account")} />
      </View>
    </ScrollView>
  );
}
