import { useCallback, useEffect, useState } from "react";
import { MessageCircle, Wrench, ArrowLeft } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import ChatThread from "../../components/common/ChatThread.jsx";
import communityService from "../../services/communityService.js";
import { getCurrentUser } from "../../utils/storage.js";

const POLL_MS = 8000;

// Customer chat: one conversation per repair with the workshop's service
// advisor. Text and photos only. The customer can start the conversation and
// reply at any time while the appointment isn't cancelled.
export default function Community() {
  const user = getCurrentUser();
  const myId = user?._id || user?.id;
  const [rows, setRows] = useState([]); // [{ appointment, lastMessage, unreadCount }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [thread, setThread] = useState([]);
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false);

  const loadList = useCallback(async () => {
    try {
      const r = await communityService.getMyConversations();
      setRows(r?.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadList(); }, [loadList]);

  // Auto-select the most recent conversation on wide screens.
  useEffect(() => {
    if (!activeId && rows.length && window.matchMedia("(min-width: 1024px)").matches) {
      setActiveId(rows[0].appointment._id);
    }
  }, [rows, activeId]);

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

  useEffect(() => {
    if (!activeId) return undefined;
    setThread([]);
    loadThread(activeId);
    const t = setInterval(() => { loadThread(activeId); loadList(); }, POLL_MS);
    return () => clearInterval(t);
  }, [activeId, loadThread, loadList]);

  const active = rows.find((r) => r.appointment._id === activeId) || null;
  const closed = active?.appointment?.status === "CANCELLED";

  const send = async ({ text, image }) => {
    const r = await communityService.sendMessage(activeId, { text, image });
    setThread((cur) => [...cur, r.data]);
    loadList();
  };

  const select = (id) => {
    setActiveId(id);
    setMobileThreadOpen(true);
    // opening a thread marks it read; clear the badge right away
    setRows((cur) => cur.map((r) => (r.appointment._id === id ? { ...r, unreadCount: 0 } : r)));
  };

  const vehicleLine = (a) => `${a?.vehicle?.make || ""} ${a?.vehicle?.model || ""} · ${a?.vehicle?.regNumber || ""}`;

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-black">Chat</h1>
            <p className="text-zinc-500 mt-1">Chat with your service advisor — text and photos.</p>
          </div>
          <MessageCircle className="text-yellow-500 shrink-0" />
        </div>

        {error && <p className="mt-4 text-red-400 text-sm">{error}</p>}
        {loading && <p className="mt-6 text-zinc-500">Loading conversations...</p>}

        {!loading && rows.length === 0 && !error && (
          <div className="mt-8 bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-zinc-500">
            No conversations yet. Book a service and you can chat with the workshop's service advisor here.
          </div>
        )}

        {rows.length > 0 && (
          <div className="grid lg:grid-cols-[1fr_1.8fr] gap-6 mt-8">
            <div className={`space-y-3 ${mobileThreadOpen ? "hidden lg:block" : ""}`}>
              {rows.map(({ appointment, lastMessage, unreadCount }) => (
                <button
                  key={appointment._id}
                  onClick={() => select(appointment._id)}
                  className={`w-full text-left p-5 rounded-2xl border ${
                    activeId === appointment._id ? "border-yellow-500 bg-yellow-500/10" : "border-zinc-800 bg-zinc-900"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold flex items-center gap-2 min-w-0">
                      <Wrench size={14} className="text-yellow-500 shrink-0" />
                      <span className="truncate">{appointment.workshop?.name || "Workshop"}</span>
                    </p>
                    {unreadCount > 0 && (
                      <span className="shrink-0 min-w-5 h-5 px-1.5 grid place-items-center rounded-full bg-yellow-500 text-zinc-950 text-[11px] font-bold">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-500 mt-1 truncate">{vehicleLine(appointment)}</p>
                  <p className="text-xs text-zinc-600 mt-2 truncate">
                    {lastMessage ? lastMessage.text || (lastMessage.image?.url ? "📷 Photo" : "") : "No messages yet — say hello"}
                  </p>
                </button>
              ))}
            </div>

            <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-6 min-w-0 ${mobileThreadOpen ? "" : "hidden lg:block"}`}>
              {active ? (
                <>
                  <button
                    type="button"
                    onClick={() => setMobileThreadOpen(false)}
                    className="lg:hidden mb-3 inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
                  >
                    <ArrowLeft size={16} /> All chats
                  </button>
                  <h2 className="text-xl font-bold">{active.appointment.workshop?.name || "Workshop"}</h2>
                  <p className="text-sm text-zinc-500 mt-1">{vehicleLine(active.appointment)}</p>
                  <ChatThread messages={thread} currentUserId={myId} onSend={send} disabled={closed} />
                  {closed && <p className="text-xs text-zinc-500 mt-2">This appointment was cancelled, so the chat is read-only.</p>}
                </>
              ) : (
                <p className="text-zinc-500">Select a conversation.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
