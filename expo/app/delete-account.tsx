import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { describeProblem, useAccount } from "@/lib/account";
import { deleteAccount } from "@/lib/api.gen";
import { clearHistory } from "@/lib/chat-store";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/session";
import { useThemeColors } from "@/lib/theme";

export default function DeleteAccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { session } = useAccount();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function remove() {
    if (busy || !session) return;
    setBusy(true);
    setProblem("");
    try {
      await deleteAccount();
      await clearHistory(session.user.id);
      await signOut();
      router.dismissTo("/");
    } catch (error) {
      setProblem(describeProblem(error, "Couldn’t delete your account. Try again."));
      setBusy(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 32 }}
    >
      <Text className="text-[17px] leading-[22px]">
        This permanently removes your Mera account, on this app and on the website: your sign-in, name, birth date,
        any parent or guardian details and your weekly message count.
      </Text>
      <Text className="mt-item text-[17px] leading-[22px] text-muted-foreground">
        The conversation saved on this phone is erased too. This can’t be undone.
      </Text>
      {problem ? (
        <Text accessibilityRole="alert" className="mt-item text-[15px] leading-[20px] text-destructive">
          {problem}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy }}
        disabled={busy}
        onPress={() => void remove()}
        className="mt-pause min-h-[52px] items-center justify-center rounded-control bg-destructive active:opacity-80"
      >
        {busy ? (
          <ActivityIndicator color={c.destructiveForeground} />
        ) : (
          <Text className="text-[17px] font-semibold text-destructive-foreground">Delete my account</Text>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        className="mt-item min-h-[44px] items-center justify-center rounded-control active:bg-secondary"
      >
        <Text className="text-[17px] text-primary">Keep my account</Text>
      </Pressable>
    </ScrollView>
  );
}
