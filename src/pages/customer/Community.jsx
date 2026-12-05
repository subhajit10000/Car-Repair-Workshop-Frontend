import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Wrench } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import ChatThread from "../../components/common/ChatThread.jsx";
import communityService from "../../services/communityService.js";
import { getCurrentUser } from "../../utils/storage.js";

// Customer chat: one conversation per repair, with the workshop's service
// advisor / mechanic. Text and photos only; the customer can reply.
export default function Community() {
  const user = getCurrentUser();
  const myId = user?._id || user?.id;
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await communityService.getMyConversations();
        const data = r?.data || [];
        setMessages(data);
        const first = data[0]?.appointment?._id || data[0]?.appointment;
        if (first) setActiveId(first);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const threads = useMemo(() => {
    const grouped = new Map();
    for (const m of messages) {
      const id = m.appointment?._id || m.appointment;
      if (!id) continue;
      if (!grouped.has(id)) grouped.set(id, { id, appointment: m.appointment, workshop: m.workshop, items: [] });
      grouped.get(id).items.push(m);
    }
    // messages arrive newest-first; show each thread oldest-first
    return Array.from(grouped.values()).map((t) => ({ ...t, items: [...t.items].reverse() }));
  }, [messages]);

  const activeThread = threads.find((t) => t.id === activeId) || threads[0] || null;

  const send = async ({ text, image }) => {
    const r = await communityService.sendMessage(activeThread.id, { text, image });
    // newest-first storage; include populated appointment/workshop for grouping
    setMessages((cur) => [{ ...r.data, appointment: activeThread.appointment, workshop: activeThread.workshop }, ...cur]);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black">Chat</h1>
            <p className="text-zinc-500 mt-1">Chat with your service advisor or mechanic — text and photos.</p>
          </div>
          <MessageCircle className="text-yellow-500" />
        </div>

        {error && <p className="mt-4 text-red-400">{error}</p>}
        {loading && <p className="mt-6 text-zinc-500">Loading conversations...</p>}

        {!loading && threads.length === 0 && !error && (
          <div className="mt-8 bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center text-zinc-500">
            No conversations yet. When your service advisor or mechanic messages you, the chat will appear here.
          </div>
        )}

        {threads.length > 0 && (
          <div className="grid lg:grid-cols-[1fr_1.8fr] gap-6 mt-8">
            <div className="space-y-3">
              {threads.map((thread) => {
                const last = thread.items[thread.items.length - 1];
                return (
                  <button
                    key={thread.id}
                    onClick={() => setActiveId(thread.id)}
                    className={`w-full text-left p-5 rounded-2xl border ${
                      activeThread?.id === thread.id ? "border-yellow-500 bg-yellow-500/10" : "border-zinc-800 bg-zinc-900"
                    }`}
                  >
                    <p className="font-bold flex items-center gap-2">
                      <Wrench size={14} className="text-yellow-500" /> {thread.workshop?.name || "Workshop"}
                    </p>
                    <p className="text-sm text-zinc-500 mt-1">
                      {thread.appointment?.vehicle?.make} {thread.appointment?.vehicle?.model} · {thread.appointment?.vehicle?.regNumber}
                    </p>
                    <p className="text-xs text-zinc-600 mt-2 truncate">{last?.text || (last?.image?.url ? "📷 Photo" : "")}</p>
                  </button>
                );
              })}
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              {activeThread && (
                <>
                  <h2 className="text-xl font-bold">{activeThread.workshop?.name || "Workshop"}</h2>
                  <p className="text-sm text-zinc-500 mt-1">
                    {activeThread.appointment?.vehicle?.make} {activeThread.appointment?.vehicle?.model} · {activeThread.appointment?.vehicle?.regNumber}
                  </p>
                  <ChatThread messages={activeThread.items} currentUserId={myId} onSend={send} />
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
