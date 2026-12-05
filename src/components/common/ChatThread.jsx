import { useEffect, useRef, useState } from "react";
import { Send, Image as ImageIcon, X } from "lucide-react";

const formatTime = (d) =>
  new Date(d).toLocaleString([], { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

const ROLE_LABEL = {
  SERVICE_ADVISOR: "Service Advisor",
  MECHANIC: "Mechanic",
  WORKSHOP_MANAGER: "Manager",
  ADMIN: "Admin",
};

// WhatsApp-style chat: bubbles (mine on the right), text and photos only.
// onSend({ text, image }) must return a promise; the parent appends the
// saved message to `messages`.
export default function ChatThread({ messages, currentUserId, onSend, disabled = false }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [lightbox, setLightbox] = useState("");
  const endRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  useEffect(() => {
    if (!image) return setPreview("");
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const submit = async () => {
    if (busy || (!text.trim() && !image)) return;
    try {
      setBusy(true);
      setError("");
      await onSend({ text: text.trim(), image });
      setText("");
      setImage(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Could not send message");
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="flex flex-col h-full min-h-[420px]">
      <div className="flex-1 overflow-y-auto space-y-2 py-4 px-1 max-h-[55vh] min-h-[280px]">
        {messages.length === 0 && (
          <p className="text-zinc-600 text-sm text-center mt-10">No messages yet — say hello below.</p>
        )}
        {messages.map((m) => {
          const mine = (m.sender?._id || m.sender) === currentUserId;
          const role = m.sender?.role || m.senderRole;
          return (
            <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[78%] rounded-2xl px-3.5 py-2 ${
                  mine
                    ? "bg-yellow-500 text-zinc-950 rounded-br-sm"
                    : "bg-zinc-800 text-zinc-100 rounded-bl-sm"
                }`}
              >
                {!mine && (
                  <p className="text-[11px] font-bold text-yellow-500 mb-0.5">
                    {m.sender?.firstName} {m.sender?.lastName}
                    {ROLE_LABEL[role] && <span className="text-zinc-500 font-normal"> · {ROLE_LABEL[role]}</span>}
                  </p>
                )}
                {m.image?.url && (
                  <img
                    src={m.image.url}
                    alt="Shared"
                    onClick={() => setLightbox(m.image.url)}
                    className="rounded-xl mb-1 max-h-64 cursor-zoom-in object-cover"
                  />
                )}
                {m.text && <p className="text-sm whitespace-pre-wrap break-words">{m.text}</p>}
                <p className={`text-[10px] mt-1 text-right ${mine ? "text-zinc-800/70" : "text-zinc-500"}`}>
                  {formatTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {error && <p className="text-red-400 text-xs mb-2">{error}</p>}

      {preview && (
        <div className="relative inline-block mb-2 self-start">
          <img src={preview} alt="To send" className="h-20 rounded-xl border border-zinc-700" />
          <button
            type="button"
            onClick={() => { setImage(null); if (fileRef.current) fileRef.current.value = ""; }}
            className="absolute -top-2 -right-2 bg-zinc-950 border border-zinc-700 rounded-full p-1 text-zinc-300 hover:text-red-400"
          >
            <X size={12} />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2 border-t border-zinc-800 pt-3">
        <label className="p-2.5 rounded-xl border border-zinc-700 cursor-pointer hover:border-yellow-500 shrink-0">
          <ImageIcon size={18} className="text-yellow-500" />
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
          />
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          disabled={disabled}
          placeholder="Type a message"
          className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm resize-none max-h-28 focus:outline-none focus:border-yellow-500"
        />
        <button
          type="button"
          onClick={submit}
          disabled={disabled || busy || (!text.trim() && !image)}
          className="p-2.5 rounded-xl bg-yellow-500 text-zinc-950 disabled:opacity-40 shrink-0"
          aria-label="Send"
        >
          <Send size={18} />
        </button>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6"
          onClick={() => setLightbox("")}
        >
          <img src={lightbox} alt="Full size" className="max-h-full max-w-full rounded-xl" />
        </div>
      )}
    </div>
  );
}
