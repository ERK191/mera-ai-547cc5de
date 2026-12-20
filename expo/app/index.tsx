import { Stack, useRouter } from "expo-router";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AgeCheck } from "@/components/mera/AgeCheck";
import { Chat } from "@/components/mera/Chat";
import { SignIn } from "@/components/mera/SignIn";
import { HeaderActions } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useAccount } from "@/lib/account";
import { useThemeColors } from "@/lib/theme";

export default function MeraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { session, sessionLoading, account, problem, reload } = useAccount();
  const chatting = Boolean(session && account && (account.status === "safe" || account.status === "adult"));

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: chatting,
          title: "Mera",
          headerShadowVisible: false,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      {chatting ? <HeaderActions actions={[{ icon: "gearshape", label: "Settings", onPress: () => router.push("/settings") }]} /> : null}
      {sessionLoading ? (
        <View className="flex-1 bg-background" />
      ) : !session ? (
        <SignIn />
      ) : problem ? (
        <View className="flex-1 justify-center bg-background px-margin" style={{ paddingBottom: insets.bottom }}>
          <Text className="text-[22px] font-semibold leading-[28px]">Couldn’t open your account</Text>
          <Text className="mt-stack text-[17px] leading-[22px] text-muted-foreground">{problem}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={reload}
            className="mt-group min-h-[52px] items-center justify-center rounded-control bg-primary active:opacity-80"
          >
            <Text className="text-[17px] font-semibold text-primary-foreground">Try again</Text>
          </Pressable>
        </View>
      ) : !account ? (
        // The shape of the conversation while the account loads.
        <View className="flex-1 gap-item bg-background px-margin" style={{ paddingTop: insets.top + 96 }}>
          <View className="h-[34px] w-2/3 rounded-control bg-muted" />
          <View className="h-[16px] w-4/5 rounded-full bg-muted" />
          <View className="h-[16px] w-3/5 rounded-full bg-muted" />
        </View>
      ) : account.status === "safe" || account.status === "adult" ? (
        <Chat userId={session.user.id} />
      ) : account.status === "unconfirmed" ? (
        <AgeCheck parent={false} />
      ) : account.status === "parent_required" ? (
        <AgeCheck parent />
      ) : (
        <View className="flex-1 justify-center bg-background px-margin">
          <Text className="text-[22px] font-semibold leading-[28px]">Update Mera to continue</Text>
          <Text className="mt-stack text-[17px] leading-[22px] text-muted-foreground">
            Your account needs a newer version of this app.
          </Text>
        </View>
      )}
    </>
  );
}
