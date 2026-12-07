import { useEffect, useState } from "react";
import { getReactions, reactToArticle } from "@/lib/editorial/public";

function voterId(): string {
  try {
    let id = window.localStorage.getItem("ledgerline:voter");
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem("ledgerline:voter", id);
    }
    return id;
  } catch {
    return "";
  }
}

export function ReactionButtons({ articleId }: { articleId: string }) {
  const [state, setState] = useState({ likes: 0, dislikes: 0, mine: 0 });
  const [note, setNote] = useState("");

  useEffect(() => {
    let live = true;
    getReactions({ data: { articleId, voterId: voterId() } })
      .then((result) => {
        if (live) setState(result);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [articleId]);

  function vote(value: 1 | -1) {
    setNote("");
    const next = state.mine === value ? 0 : value;
    void reactToArticle({ data: { articleId, voterId: voterId(), value: next } })
      .then(setState)
      .catch((err: unknown) => setNote(err instanceof Error ? err.message : "Could not record your vote."));
  }

  const base = "inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-semibold";
  return (
    <div className="mx-auto mt-8 max-w-3xl border-t border-line pt-4">
      <p className="text-sm font-semibold">Was this article useful?</p>
      <div className="mt-2 flex gap-2">
        <button type="button" aria-pressed={state.mine === 1} aria-label="Like" onClick={() => vote(1)} className={`${base} ${state.mine === 1 ? "border-ink bg-ink text-inverse-fg" : "border-line bg-card"}`}>
          <span aria-hidden>👍</span> {state.likes}
        </button>
        <button type="button" aria-pressed={state.mine === -1} aria-label="Dislike" onClick={() => vote(-1)} className={`${base} ${state.mine === -1 ? "border-ink bg-ink text-inverse-fg" : "border-line bg-card"}`}>
          <span aria-hidden>👎</span> {state.dislikes}
        </button>
      </div>
      {note ? <p className="mt-2 text-sm text-accent">{note}</p> : null}
    </div>
  );
}
