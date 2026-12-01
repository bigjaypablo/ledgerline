import { useEffect, useState } from "react";

export function ShareLinks({ title, url }: { title: string; url: string }) {
  const [href, setHref] = useState(url);
  const [host, setHost] = useState("");
  const [note, setNote] = useState("");
  const [native, setNative] = useState(false);

  useEffect(() => {
    setHref(url || window.location.href.split("#")[0]);
    setHost(window.location.hostname);
    setNative(typeof navigator.share === "function");
  }, [url]);

  const t = encodeURIComponent(title);
  const u = encodeURIComponent(href);
  const links: [string, string, string][] = [
    ["𝕏", "https://x.com/intent/post?text=" + t + "&url=" + u, "Share on X"],
    ["WhatsApp", "https://wa.me/?text=" + t + "%20" + u, "Share on WhatsApp"],
    ["Telegram", "https://t.me/share/url?url=" + u + "&text=" + t, "Share on Telegram"],
    ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + u, "Share on Facebook"],
    ["Threads", "https://www.threads.net/intent/post?text=" + t + "%20" + u, "Share on Threads"],
  ];

  return (
    <>
      {host ? (
        <a
          href={"https://google.com/preferences/source?q=" + encodeURIComponent(host)}
          target="_blank"
          rel="noopener noreferrer"
          className="act-btn act-pref"
        >
          ★ Make us preferred
        </a>
      ) : null}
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
      {links.map(([label, link, name]) => (
        <a key={name} href={link} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} className="act-btn">
          {label}
        </a>
      ))}
      <button
        type="button"
        className="act-btn"
        onClick={() => {
          void navigator.clipboard
            .writeText(href)
            .then(() => setNote("Copied"))
            .catch(() => setNote("Could not copy"));
        }}
      >
        {note || "Copy link"}
      </button>
    </>
  );
}
