import { useEffect, useState } from "react";

export function ShareLinks({ title, url }: { title: string; url: string }) {
  const [href, setHref] = useState(url);
  const [note, setNote] = useState("");
  const [native, setNative] = useState(false);

  useEffect(() => {
    setHref(url || window.location.href.split("#")[0]);
    setNative(typeof navigator.share === "function");
  }, [url]);

  const t = encodeURIComponent(title);
  const u = encodeURIComponent(href);
  const links: [string, string][] = [
    ["X", "https://x.com/intent/post?text=" + t + "&url=" + u],
    ["WhatsApp", "https://wa.me/?text=" + t + "%20" + u],
    ["Telegram", "https://t.me/share/url?url=" + u + "&text=" + t],
    ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + u],
    ["Threads", "https://www.threads.net/intent/post?text=" + t + "%20" + u],
  ];

  return (
    <>
      {native ? (
        <button
          type="button"
          className="act-btn"
          onClick={() => {
            void navigator.share({ title, url: href }).catch(() => {});
          }}
        >
          Share
        </button>
      ) : null}
      {links.map(([name, link]) => (
        <a key={name} href={link} target="_blank" rel="noopener noreferrer" className="act-btn">
          {name}
        </a>
      ))}
      <button
        type="button"
        className="act-btn"
        onClick={() => {
          void navigator.clipboard
            .writeText(href)
            .then(() => setNote("Link copied"))
            .catch(() => setNote("Could not copy"));
        }}
      >
        Copy link
      </button>
      {note ? <span className="text-xs font-normal text-muted">{note}</span> : null}
    </>
  );
}
