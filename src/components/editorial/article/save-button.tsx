import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { saveState, toggleSave } from "@/lib/editorial/public";

export function SaveButton({ articleId }: { articleId: string }) {
  const { user, isPending } = useCurrentUserState();
  const [saved, setSaved] = useState<boolean | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    let live = true;
    saveState({ data: { articleId } })
      .then((result) => {
        if (live) setSaved(result.saved);
      })
      .catch(() => {
        if (live) setSaved(false);
      });
    return () => {
      live = false;
    };
  }, [user?.id, articleId]);

  if (isPending) return null;
  if (!user) {
    return (
      <Link to="/login" className="act-btn">
        Save
      </Link>
    );
  }
  return (
    <button
      type="button"
      className="act-btn"
      onClick={() => {
        setNote("");
        void toggleSave({ data: { articleId } })
          .then((result) => setSaved(result.saved))
          .catch((err: unknown) => setNote(err instanceof Error ? err.message : "Could not save."));
      }}
    >
      {saved ? "Saved" : "Save"}
      {note ? ` · ${note}` : ""}
    </button>
  );
}
