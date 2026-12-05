import { useEffect, useState } from "react";
import { MessageCircle, CalendarDays } from "lucide-react";
import DashboardLayout from "../layout/DashboardLayout.jsx";
import ChatThread from "./ChatThread.jsx";
import communityService from "../../services/communityService.js";
import { getCurrentUser } from "../../utils/storage.js";

// Shared by the service advisor and mechanic dashboards: pick a repair on the
// left, chat with that repair's customer on the right.
export default function StaffChat({ title, subtitle, children }) {
  const user = getCurrentUser();
  const myId = user?._id || user?.id;
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [thread, setThread] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    communityService.getAppointments().then((r) => setItems(r?.data || [])).catch((e) => setError(e.message));
  }, []);

  const open = async (appointment) => {
    setSelected(appointment);
    setError("");
    try {
      const r = await communityService.getConversation(appointment._id);
      setThread(r?.data || []);
    } catch (e) {
      setError(e.message);
    }
  };

  // Light polling so customer replies show up without a refresh.
  useEffect(() => {
    if (!selected) return;
    const t = setInterval(async () => {
      try {
        const r = await communityService.getConversation(selected._id);
        setThread((cur) => (r?.data?.length !== cur.length ? r.data : cur));
      } catch { /* ignore */ }
    }, 8000);
    return () => clearInterval(t);
  }, [selected]);

  const send = async ({ text, image }) => {
    const r = await communityService.sendMessage(selected._id, { text, image });
    setThread((cur) => [...cur, r.data]);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black">{title}</h1>
            <p className="text-zinc-500 mt-1">{subtitle}</p>
          </div>
          <MessageCircle className="text-yellow-500" />
        </div>
        {error && <p className="mt-4 text-red-400">{error}</p>}

        <div className="grid lg:grid-cols-[1fr_1.8fr] gap-6 mt-8">
          <div className="space-y-3">
            {items.length === 0 && <p className="text-zinc-600 text-sm">No repairs to show.</p>}
            {items.map((a) => (
              <button
                key={a._id}
                onClick={() => open(a)}
                className={`w-full text-left p-5 rounded-2xl border ${
                  selected?._id === a._id ? "border-yellow-500 bg-yellow-500/10" : "border-zinc-800 bg-zinc-900"
                }`}
              >
                <p className="font-bold">{a.user?.firstName} {a.user?.lastName}</p>
                <p className="text-sm text-zinc-500 mt-1">{a.vehicle?.make} {a.vehicle?.model} · {a.vehicle?.regNumber}</p>
                <p className="text-xs text-zinc-600 mt-2"><CalendarDays size={13} className="inline mr-1" />{a.status}</p>
              </button>
            ))}
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            {selected ? (
              <>
                <h2 className="text-xl font-bold">{selected.user?.firstName} {selected.user?.lastName}</h2>
                <p className="text-sm text-zinc-500 mt-1">{selected.vehicle?.make} {selected.vehicle?.model} · {selected.vehicle?.regNumber}</p>
                <ChatThread messages={thread} currentUserId={myId} onSend={send} />
                {children?.(selected, () => open(selected))}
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
