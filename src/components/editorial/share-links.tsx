import { Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function PreferredSource() {
  const [host, setHost] = useState("");
  useEffect(() => setHost(window.location.hostname), []);
  if (!host) return null;
  return (
    <a
      href={"https://google.com/preferences/source?q=" + encodeURIComponent(host)}
      target="_blank"
      rel="noopener noreferrer"
      className="act-pill"
    >
      Add as preferred on Google
    </a>
  );
}

export function ShareButton({ title, url }: { title: string; url: string }) {
  const [href, setHref] = useState(url);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHref(url || window.location.href.split("#")[0]);
  }, [url]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const t = encodeURIComponent(title);
  const u = encodeURIComponent(href);
  const links: [string, string][] = [
    ["X", "https://x.com/intent/post?text=" + t + "&url=" + u],
    ["WhatsApp", "https://wa.me/?text=" + t + "%20" + u],
    ["Telegram", "https://t.me/share/url?url=" + u + "&text=" + t],
    ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + u],
  ];

  function onShare() {
    if (typeof navigator.share === "function") {
      void navigator.share({ title, url: href }).catch(() => {});
      return;
    }
    setOpen((o) => !o);
  }

  return (
    <div className="relative" ref={box}>
      <button type="button" className="act-link" aria-expanded={open} onClick={onShare}>
        <Share2 className="size-4" aria-hidden /> Share
      </button>
      {open ? (
        <div className="act-menu">
          {links.map(([label, link]) => (
            <a key={label} href={link} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard
                .writeText(href)
                .then(() => setNote("Copied"))
                .catch(() => setNote("Could not copy"));
            }}
          >
            {note || "Copy link"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
