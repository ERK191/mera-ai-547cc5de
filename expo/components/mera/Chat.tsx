import { useHeaderHeight } from "expo-router/react-navigation";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  View,
  type FlatListInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { describeProblem, useAccount } from "@/lib/account";
import { sendMessage } from "@/lib/api.gen";
import {
  loadHistory,
  messageId,
  saveHistory,
  turnsFor,
  type ChatMessage,
} from "@/lib/chat-store";
import { success, tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const STARTERS: Record<"assistant" | "roleplay", string[]> = {
  assistant: ["Help me plan my week", "Explain something I’m studying", "Draft a message for me"],
  roleplay: ["Tell me about your day", "Let’s start an adventure story", "Cheer me up"],
};

export function Chat({ userId }: { userId: string }) {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const c = useThemeColors();
  const { account, mode, setRemaining } = useAccount();
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const list = useRef<FlatListInstance>(null);

  useEffect(() => {
    let current = true;
    void loadHistory(userId).then((saved) => current && setMessages(saved));
    return () => {
      current = false;
    };
  }, [userId]);

  const store = useCallback(
    (next: ChatMessage[]) => {
      setMessages(next);
      void saveHistory(userId, next);
    },
    [userId],
  );

  const ask = useCallback(
    async (history: ChatMessage[], asked: ChatMessage) => {
      setWaiting(true);
      try {
        const result = await sendMessage({ messages: turnsFor([...history, { ...asked, failed: undefined }]), mode });
        setRemaining(result.remaining);
        success();
        store([...history, { id: asked.id, role: "user", text: asked.text }, { id: messageId(), role: "assistant", text: result.reply }]);
      } catch (error) {
        store([...history, { ...asked, failed: describeProblem(error, "Mera couldn’t answer. Check your connection and try again.") }]);
      } finally {
        setWaiting(false);
      }
    },
    [mode, setRemaining, store],
  );

  const send = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean || waiting || !messages) return;
      tick();
      setDraft("");
      const asked: ChatMessage = { id: messageId(), role: "user", text: clean };
      const history = messages.filter((message) => !message.failed);
      setMessages([...history, asked]);
      void ask(history, asked);
    },
    [ask, messages, waiting],
  );

  const retry = useCallback(
    (failed: ChatMessage) => {
      if (waiting || !messages) return;
      const history = messages.filter((message) => message.id !== failed.id && !message.failed);
      const asked: ChatMessage = { id: failed.id, role: "user", text: failed.text };
      setMessages([...history, asked]);
      void ask(history, asked);
    },
    [ask, messages, waiting],
  );

  const shown = messages ?? [];
  const empty = messages !== null && shown.length === 0;
  const out = account ? account.remaining <= 0 : false;
  const canSend = draft.trim().length > 0 && !waiting && !out;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? headerHeight : 0}
      className="bg-background"
    >
      <FlatList
        ref={list}
        data={shown}
        keyExtractor={(message) => message.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 }}
        ListEmptyComponent={
          empty ? (
            <View className="flex-1 justify-end pb-group">
              <Text accessibilityRole="header" className="text-[34px] font-semibold leading-[41px] tracking-tight">
                {account?.displayName ? `Hello, ${account.displayName}.` : "Hello."}
              </Text>
              <Text className="mt-stack text-[17px] leading-[22px] text-muted-foreground">
                {mode === "roleplay" ? "Mera is in character and ready to talk." : "Ask Mera anything, or start with one of these."}
              </Text>
              <View className="mt-group">
                {STARTERS[mode].map((starter, index) => (
                  <Pressable
                    key={starter}
                    accessibilityRole="button"
                    onPress={() => send(starter)}
                    className="min-h-[52px] flex-row items-center justify-between active:opacity-60"
                    style={index > 0 ? { borderTopWidth: 0.5, borderTopColor: c.border } : undefined}
                  >
                    <Text className="flex-1 text-[17px] leading-[22px]">{starter}</Text>
                    <SymbolView {...symbolProps("arrow.up")} size={18} tintColor={c.primary} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : undefined
        }
        ListFooterComponent={
          waiting ? (
            <View accessibilityLabel="Mera is thinking" accessibilityRole="progressbar" className="mt-inset gap-stack">
              <View className="h-[14px] w-4/5 rounded-full bg-muted" />
              <View className="h-[14px] w-3/5 rounded-full bg-muted" />
              <Text className="text-[13px] text-muted-foreground">Mera is thinking…</Text>
            </View>
          ) : undefined
        }
        renderItem={({ item, index }) =>
          item.role === "user" ? (
            <View className={`items-end ${index > 0 ? "mt-inset" : ""}`}>
              <View className="max-w-[84%] rounded-card bg-primary px-inset py-item">
                <Text selectable className="text-[17px] leading-[22px] text-primary-foreground">
                  {item.text}
                </Text>
              </View>
              {item.failed ? (
                <View className="mt-stack max-w-[84%] items-end">
                  <Text accessibilityRole="alert" className="text-right text-[15px] leading-[20px] text-destructive">
                    {item.failed}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => retry(item)}
                    className="mt-inline min-h-[44px] justify-center active:opacity-60"
                  >
                    <Text className="text-[17px] font-semibold text-primary">Try again</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ) : (
            <View className={index > 0 ? "mt-inset" : ""}>
              <Text className="text-[13px] font-semibold text-primary">Mera</Text>
              <Text selectable className="mt-inline text-[17px] leading-[24px]">
                {item.text}
              </Text>
            </View>
          )
        }
      />

      <View
        className="bg-background px-inset pt-stack"
        style={{ paddingBottom: Math.max(insets.bottom, 12), borderTopWidth: 0.5, borderTopColor: c.border }}
      >
        {out ? (
          <Text className="pb-stack text-[15px] leading-[20px] text-muted-foreground">
            You’ve used this week’s 300 messages. They reset Monday at 00:00 UTC.
          </Text>
        ) : null}
        <View className="flex-row items-end gap-stack">
          <TextInput
            accessibilityLabel="Message Mera"
            placeholder="Message Mera"
            placeholderTextColor={c.mutedForeground}
            value={draft}
            onChangeText={setDraft}
            editable={!out}
            multiline
            maxLength={6000}
            className="max-h-[132px] min-h-[44px] flex-1 rounded-card bg-input px-inset py-[11px] text-[17px] leading-[22px] text-foreground"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            accessibilityState={{ disabled: !canSend }}
            disabled={!canSend}
            onPress={() => send(draft)}
            className={`h-[44px] w-[44px] items-center justify-center rounded-full bg-primary active:opacity-80 ${canSend ? "" : "opacity-40"}`}
          >
            <SymbolView {...symbolProps("arrow.up")} size={20} tintColor={c.primaryForeground} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
