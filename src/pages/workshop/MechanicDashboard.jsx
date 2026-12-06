import { useCallback, useEffect, useState } from "react";
import { Wrench, Camera, LoaderCircle } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import communityService from "../../services/communityService.js";
import axiosInstance from "../../api/axiosInstance.js";

const STAGES = [
  ["MID_REPAIR", "During repair"],
  ["AFTER_REPAIR", "After repair"],
];

// Mechanics are not part of the customer chat (that is advisor <-> customer
// only). Their job here: see the repairs assigned to them and share progress
// photos, which are emailed to the customer by the backend.
function RepairCard({ appointment, onUploaded }) {
  const [file, setFile] = useState(null);
  const [stage, setStage] = useState("MID_REPAIR");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const upload = async () => {
    if (!file) return;
    try {
      setBusy(true);
      setMsg({ type: "", text: "" });
      const body = new FormData();
      body.append("image", file);
      body.append("stage", stage);
      if (caption.trim()) body.append("caption", caption.trim());
      await axiosInstance.post(`/stakeholder/appointments/${appointment._id}/repair-photo`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFile(null);
      setCaption("");
      setMsg({ type: "ok", text: "Photo uploaded and emailed to the customer." });
      onUploaded();
    } catch (e) {
      setMsg({ type: "err", text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold truncate">{appointment.user?.firstName} {appointment.user?.lastName}</p>
          <p className="text-sm text-zinc-500 mt-1">
            {appointment.vehicle?.make} {appointment.vehicle?.model} · {appointment.vehicle?.regNumber}
          </p>
        </div>
        <span className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300">{appointment.status}</span>
      </div>

      {appointment.repairPhotos?.length > 0 && (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {appointment.repairPhotos.map((p) => (
            <img key={p._id || p.url} src={p.url} alt={p.stage} className="h-16 w-16 rounded-lg object-cover shrink-0" />
          ))}
        </div>
      )}

      <div className="mt-4 grid sm:grid-cols-2 gap-3">
        <select value={stage} onChange={(e) => setStage(e.target.value)} className="input-dark">
          {STAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption (optional)" className="input-dark" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-700 text-sm cursor-pointer hover:border-yellow-500 min-w-0">
          <Camera size={16} className="text-yellow-500 shrink-0" />
          <span className="truncate max-w-[12rem]">{file ? file.name : "Choose photo"}</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </label>
        <button
          onClick={upload}
          disabled={!file || busy}
          className="px-4 py-2.5 rounded-xl bg-yellow-500 text-zinc-950 text-sm font-bold disabled:opacity-40 inline-flex items-center gap-2"
        >
          {busy && <LoaderCircle size={14} className="animate-spin" />} Upload &amp; notify customer
        </button>
      </div>
      {msg.text && <p className={`mt-3 text-sm ${msg.type === "ok" ? "text-green-400" : "text-red-400"}`}>{msg.text}</p>}
    </div>
  );
}

export default function MechanicDashboard() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const r = await communityService.getAppointments();
      setItems(r?.data || []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const active = items.filter((a) => a.status !== "CANCELLED");

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-black">My Repairs</h1>
            <p className="text-zinc-500 mt-1">Repairs assigned to you — share progress photos with the customer.</p>
          </div>
          <Wrench className="text-yellow-500 shrink-0" />
        </div>
        {error && <p className="mt-4 text-red-400 text-sm">{error}</p>}
        {loading && <p className="mt-6 text-zinc-500">Loading...</p>}
        {!loading && active.length === 0 && !error && (
          <p className="mt-8 text-zinc-600 text-sm">No repairs are assigned to you yet.</p>
        )}
        <div className="mt-8 grid gap-4">
          {active.map((a) => <RepairCard key={a._id} appointment={a} onUploaded={load} />)}
        </div>
      </div>
    </DashboardLayout>
  );
}
