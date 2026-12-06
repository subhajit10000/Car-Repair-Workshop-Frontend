import { useCallback, useEffect, useState } from "react";
import { MessageCircle, CalendarDays, ArrowLeft } from "lucide-react";
import DashboardLayout from "../layout/DashboardLayout.jsx";
import ChatThread from "./ChatThread.jsx";
import communityService from "../../services/communityService.js";
import { getCurrentUser } from "../../utils/storage.js";

const POLL_MS = 8000;

// Service-advisor chat: pick a repair on the left, chat with that repair's
// customer on the right. (Chat is advisor <-> customer only.)
export default function StaffChat({ title, subtitle }) {
  const user = getCurrentUser();
  const myId = user?._id || user?.id;
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [thread, setThread] = useState([]);
  const [error, setError] = useState("");
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false);

  const loadList = useCallback(async () => {
    try {
      const r = await communityService.getAppointments();
      setItems(r?.data || []);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => { loadList(); }, [loadList]);

  const loadThread = useCallback(async (id) => {
    try {
      const r = await communityService.getConversation(id);
      setThread((cur) => {
        const next = r?.data || [];
        const same = next.length === cur.length && next[next.length - 1]?._id === cur[cur.length - 1]?._id;
        return same ? cur : next;
      });
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);

  // Poll the open thread and the list (for unread badges) so customer
  // messages show up without a refresh.
  useEffect(() => {
    if (!selectedId) {
      const t = setInterval(loadList, POLL_MS);
      return () => clearInterval(t);
    }
    setThread([]);
    loadThread(selectedId);
    const t = setInterval(() => { loadThread(selectedId); loadList(); }, POLL_MS);
    return () => clearInterval(t);
  }, [selectedId, loadThread, loadList]);

  const selected = items.find((a) => a._id === selectedId) || null;
  const closed = selected?.status === "CANCELLED";

  const open = (a) => {
    setSelectedId(a._id);
    setMobileThreadOpen(true);
    setItems((cur) => cur.map((x) => (x._id === a._id ? { ...x, chat: { ...x.chat, unreadCount: 0 } } : x)));
  };

  const send = async ({ text, image }) => {
    const r = await communityService.sendMessage(selectedId, { text, image });
    setThread((cur) => [...cur, r.data]);
    loadList();
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-black">{title}</h1>
            <p className="text-zinc-500 mt-1">{subtitle}</p>
          </div>
          <MessageCircle className="text-yellow-500 shrink-0" />
        </div>
        {error && <p className="mt-4 text-red-400 text-sm">{error}</p>}

        <div className="grid lg:grid-cols-[1fr_1.8fr] gap-6 mt-8">
          <div className={`space-y-3 ${mobileThreadOpen ? "hidden lg:block" : ""}`}>
            {items.length === 0 && <p className="text-zinc-600 text-sm">No repairs to show.</p>}
            {items.map((a) => (
              <button
                key={a._id}
                onClick={() => open(a)}
                className={`w-full text-left p-5 rounded-2xl border ${
                  selectedId === a._id ? "border-yellow-500 bg-yellow-500/10" : "border-zinc-800 bg-zinc-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold truncate">{a.user?.firstName} {a.user?.lastName}</p>
                  {a.chat?.unreadCount > 0 && (
                    <span className="shrink-0 min-w-5 h-5 px-1.5 grid place-items-center rounded-full bg-yellow-500 text-zinc-950 text-[11px] font-bold">
                      {a.chat.unreadCount}
                    </span>
                  )}
                </div>
                <p className="text-sm text-zinc-500 mt-1 truncate">{a.vehicle?.make} {a.vehicle?.model} · {a.vehicle?.regNumber}</p>
                <p className="text-xs text-zinc-600 mt-2 truncate">
                  <CalendarDays size={13} className="inline mr-1" />{a.status}
                  {a.chat?.lastMessage && <span> · {a.chat.lastMessage.text || "📷 Photo"}</span>}
                </p>
              </button>
            ))}
          </div>

          <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-6 min-w-0 ${mobileThreadOpen ? "" : "hidden lg:block"}`}>
            {selected ? (
              <>
                <button
                  type="button"
                  onClick={() => setMobileThreadOpen(false)}
                  className="lg:hidden mb-3 inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
                >
                  <ArrowLeft size={16} /> All repairs
                </button>
                <h2 className="text-xl font-bold">{selected.user?.firstName} {selected.user?.lastName}</h2>
                <p className="text-sm text-zinc-500 mt-1">{selected.vehicle?.make} {selected.vehicle?.model} · {selected.vehicle?.regNumber}</p>
                <ChatThread messages={thread} currentUserId={myId} onSend={send} disabled={closed} />
                {closed && <p className="text-xs text-zinc-500 mt-2">This appointment was cancelled, so the chat is read-only.</p>}
              </>
            ) : (
              <p className="text-zinc-500">Select a repair to chat with the customer.</p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
