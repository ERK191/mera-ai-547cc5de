import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { UserRound } from "lucide-react";

export function AccountProfile({ userId }: { userId: string }) {
  const cache = useQueryClient();
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const profile = useQuery({ queryKey: ["profile", userId], queryFn: async () => {
    const { data, error } = await supabase.from("profiles").select("display_name").eq("id", userId).single();
    if (error) throw error;
    return data;
  } });
  useEffect(() => { setName(profile.data?.display_name ?? ""); }, [profile.data]);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant="ghost" size="sm"><UserRound />{profile.data?.display_name || "Profile"}</Button></DialogTrigger>
    <DialogContent className="max-w-sm"><DialogHeader><DialogTitle>Your profile</DialogTitle></DialogHeader>
      <form className="space-y-4" onSubmit={async e => {
        e.preventDefault(); setSaving(true); setError("");
        try {
          const { data, error } = await supabase.from("profiles").update({ display_name: name.trim() }).eq("id", userId).select("display_name").single();
          if (error || !data) throw new Error("Couldn't save your name. Please try again.");
          await cache.invalidateQueries({ queryKey: ["profile", userId] }); setOpen(false);
        } catch (failure) { setError(failure instanceof Error ? failure.message : "Couldn't save your profile."); }
        finally { setSaving(false); }
      }}>
        <div><label htmlFor="display-name" className="text-sm">Display name</label><input id="display-name" maxLength={80} value={name} onChange={e => setName(e.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-muted px-3" /></div>
        {(error || profile.error) && <p role="alert" className="text-sm text-destructive">{error || "Couldn't load your profile. Try refreshing."}</p>}
        <Button type="submit" disabled={saving || !!profile.error} className="w-full">{saving ? "Saving…" : "Save name"}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}