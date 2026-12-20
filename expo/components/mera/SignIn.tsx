import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { signIn, signInReady, signUp } from "@/lib/session";
import { useThemeColors } from "@/lib/theme";

type Step = "signin" | "create";

export function SignIn() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const [step, setStep] = useState<Step>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [notice, setNotice] = useState("");
  const ready = email.trim().length > 3 && password.length >= 6 && !busy;

  async function submit() {
    if (!ready) return;
    setBusy(true);
    setProblem("");
    setNotice("");
    try {
      if (step === "create") {
        await signUp(email.trim(), password);
        setNotice("If Mera asks you to confirm your email, open the link we sent, then sign in.");
      } else {
        await signIn(email.trim(), password);
      }
    } catch {
      setProblem(
        step === "create"
          ? "Couldn’t create that account. Check the email, or sign in if you already have one."
          : "That email and password don’t match a Mera account.",
      );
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
          paddingTop: insets.top + 96,
          paddingBottom: insets.bottom + 32,
          paddingHorizontal: 20,
        }}
      >
        <Text accessibilityRole="header" className="text-[56px] font-semibold leading-[66px] tracking-tight text-primary">
          Mera
        </Text>
        <Text className="mt-stack text-[17px] leading-[22px] text-muted-foreground">
          Your AI companion, with the same account and weekly messages as on the website.
        </Text>

        {signInReady ? (
          <View className="mt-pause gap-item">
            <SegmentedControl
              options={[
                { label: "Sign in", value: "signin" },
                { label: "Create account", value: "create" },
              ]}
              value={step}
              onChange={(next) => {
                setStep(next);
                setProblem("");
                setNotice("");
              }}
            />
            <Input
              accessibilityLabel="Email"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
              className="mt-stack"
            />
            <Input
              accessibilityLabel="Password"
              placeholder={step === "create" ? "Password, 6 characters or more" : "Password"}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType={step === "create" ? "newPassword" : "password"}
              autoComplete={step === "create" ? "new-password" : "current-password"}
              onSubmitEditing={() => void submit()}
              returnKeyType="go"
            />
            {problem ? (
              <Text accessibilityRole="alert" className="text-[15px] leading-[20px] text-destructive">
                {problem}
              </Text>
            ) : null}
            {notice ? <Text className="text-[15px] leading-[20px] text-primary">{notice}</Text> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !ready, busy }}
              disabled={!ready}
              onPress={() => void submit()}
              className={`mt-stack min-h-[52px] items-center justify-center rounded-control bg-primary active:opacity-80 ${ready ? "" : "opacity-50"}`}
            >
              {busy ? (
                <ActivityIndicator color={c.primaryForeground} />
              ) : (
                <Text className="text-[17px] font-semibold text-primary-foreground">
                  {step === "create" ? "Create account" : "Sign in"}
                </Text>
              )}
            </Pressable>
            <Text className="mt-stack text-[13px] leading-[18px] text-muted-foreground">
              300 messages each week, shared between this app and the website. You’ll confirm your birth date next.
            </Text>
          </View>
        ) : (
          <View className="mt-pause rounded-card bg-card p-inset">
            <Text className="text-[17px] font-semibold leading-[22px]">Sign-in isn’t switched on in this app yet</Text>
            <Text className="mt-stack text-[15px] leading-[20px] text-muted-foreground">
              Your Mera account still works on the website. Signing in here arrives with the next update.
            </Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
