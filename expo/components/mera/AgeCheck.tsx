import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DateField, Toggle } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { describeProblem, useAccount } from "@/lib/account";
import { confirmBirthDate, setParentalControls } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/session";
import { useThemeColors } from "@/lib/theme";

const two = (value: number) => String(value).padStart(2, "0");
const dayKey = (date: Date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

/** The birth-date check every account passes once, and the parent step for under-13 accounts. */
export function AgeCheck({ parent }: { parent: boolean }) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { setStatus } = useAccount();
  const [today] = useState(() => new Date());
  const [birth, setBirth] = useState(today);
  const [parentEmail, setParentEmail] = useState("");
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const ready = parent
    ? /^\S+@\S+\.\S+$/.test(parentEmail.trim()) && approved && !busy
    : dayKey(birth) < dayKey(today) && !busy;

  async function submit() {
    if (!ready) return;
    setBusy(true);
    setProblem("");
    try {
      const result = parent
        ? await setParentalControls({ parentEmail: parentEmail.trim(), parentApproved: true })
        : await confirmBirthDate({ birthDate: dayKey(birth) });
      setStatus(result.status);
    } catch (error) {
      setProblem(describeProblem(error, "Couldn’t save that. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          flexGrow: 1,
          paddingTop: insets.top + 48,
          paddingBottom: insets.bottom + 32,
          paddingHorizontal: 20,
        }}
      >
        <Text accessibilityRole="header" className="text-[28px] font-semibold leading-[34px]">
          {parent ? "A parent or guardian needs to help" : "When were you born?"}
        </Text>
        <Text className="mt-stack text-[17px] leading-[22px] text-muted-foreground">
          {parent
            ? "Accounts under 13 can use Mera only after a parent or guardian sets this up. Chat then stays in safe mode."
            : "Mera uses your age to keep chat appropriate. Under 18 uses safe chat, and under 13 needs a parent or guardian."}
        </Text>

        <View className="mt-group rounded-card bg-card px-inset py-item">
          {parent ? (
            <View className="gap-item">
              <Input
                accessibilityLabel="Parent or guardian email"
                placeholder="Parent or guardian email"
                value={parentEmail}
                onChangeText={setParentEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
              />
              <Toggle
                label="I’m the parent or guardian"
                detail="I allow this account to use Mera in safe mode."
                value={approved}
                onChange={setApproved}
              />
            </View>
          ) : (
            <DateField label="Birth date" value={birth} onChange={setBirth} />
          )}
        </View>

        <Text className="mt-item text-[13px] leading-[18px] text-muted-foreground">
          {parent
            ? "Mera records this permission but can’t independently verify who gave it."
            : "Your birth date is saved once and can’t be changed afterwards."}
        </Text>
        {problem ? (
          <Text accessibilityRole="alert" className="mt-item text-[15px] leading-[20px] text-destructive">
            {problem}
          </Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !ready, busy }}
          disabled={!ready}
          onPress={() => void submit()}
          className={`mt-group min-h-[52px] items-center justify-center rounded-control bg-primary active:opacity-80 ${ready ? "" : "opacity-50"}`}
        >
          {busy ? (
            <ActivityIndicator color={c.primaryForeground} />
          ) : (
            <Text className="text-[17px] font-semibold text-primary-foreground">
              {parent ? "Set up parental controls" : "Continue"}
            </Text>
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => void signOut()}
          className="mt-item min-h-[44px] items-center justify-center rounded-control active:bg-secondary"
        >
          <Text className="text-[17px] text-primary">Sign out</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
