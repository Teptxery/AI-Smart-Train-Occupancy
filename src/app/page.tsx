"use client";

import { useMemo, useRef, useState } from "react";
import {
  Activity,
  Bell,
  BrainCircuit,
  Boxes,
  ChartBar,
  CircleDot,
  Clock3,
  FileVideo,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  Train,
  Upload,
  Users,
  Video,
  Wifi,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type PageName =
  | "Overview"
  | "Train Monitoring"
  | "AI Detection"
  | "AI Occupancy Analysis"
  | "AI Forecast"
  | "Carriage Analytics"
  | "3D Train View"
  | "Settings";
  const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8001";

const menu = [
  { name: "Overview" as const, icon: LayoutDashboard },
  { name: "Train Monitoring" as const, icon: Train },
  { name: "AI Detection" as const, icon: Video },
  { name: "AI Occupancy Analysis" as const, icon: ChartBar },
  { name: "AI Forecast" as const, icon: BrainCircuit },
  { name: "Carriage Analytics" as const, icon: ChartBar },
  { name: "3D Train View" as const, icon: Boxes },
];

const trafficData = [
  { time: "06:00", passengers: 420 },
  { time: "07:00", passengers: 680 },
  { time: "08:00", passengers: 1250 },
  { time: "09:00", passengers: 980 },
  { time: "10:00", passengers: 650 },
  { time: "11:00", passengers: 720 },
  { time: "12:00", passengers: 890 },
  { time: "13:00", passengers: 760 },
];

const initialCarriages = [
  { id: "C01", people: 42, percent: 35 },
  { id: "C02", people: 78, percent: 65 },
  { id: "C03", people: 105, percent: 88 },
  { id: "C04", people: 91, percent: 76 },
  { id: "C05", people: 63, percent: 53 },
  { id: "C06", people: 38, percent: 32 },
];

const trains = ["Train 001", "Train 002", "Train 003"];

function Panel({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-white/10 bg-[#101b2d] p-5 ${className}`}>
      <div className="mb-5">
        <h3 className="font-semibold text-slate-100">{title}</h3>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function StatusPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-300">
      <CircleDot size={10} />
      {children}
    </span>
  );
}

export default function Home() {
  const [activePage, setActivePage] = useState<PageName>("Overview");
  const [system, setSystem] = useState("BTS");
  const [selectedTrain, setSelectedTrain] = useState("Train 001");
  const [selectedCarriage, setSelectedCarriage] = useState("C03");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [noticeRead, setNoticeRead] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [showDemoLabels, setShowDemoLabels] = useState(true);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [detectionMessage, setDetectionMessage] = useState("");
  const [forecastMessage, setForecastMessage] = useState("");
  const [isDetecting, setIsDetecting] = useState(false);

type DetectionResult = {
  status: string;
  analysis_id?: string;
  filename: string;
  frames_processed: number;
  total_detections: number;
  average_persons_per_frame: number;
  max_persons_in_frame: number;
  min_persons_in_frame?: number | null;
  average_area_ratio?: number;
  average_crowd_estimated_count?: number | null;
  crowd_analysis_frames?: number;
  detection_timeline?: {
    timestamp_seconds: number;
    persons: number;
    area_ratio: number;
    crowd_estimated_count: number | null;
    crowd_density_mean: number | null;
  }[];
  video_url: string;
};

const [detectionResult, setDetectionResult] =
  useState<DetectionResult | null>(null);
  const [carriages] = useState(initialCarriages);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const searchResults = useMemo(() => {
    const options: PageName[] = [...menu.map((item) => item.name), "Settings"];
    if (!searchText.trim()) return [];
    return options.filter((item) =>
      item.toLowerCase().includes(searchText.toLowerCase()),
    );
  }, [searchText]);

  const navigate = (page: PageName) => {
    setActivePage(page);
    setMobileMenu(false);
    setSearchOpen(false);
    setSearchText("");
    setNotificationsOpen(false);
  };
  const analyzeVideo = async () => {
  if (!videoFile) {
    setDetectionMessage("กรุณาเลือกไฟล์วิดีโอก่อน");
    return;
  }

  setIsDetecting(true);
  setDetectionMessage("");
  setDetectionResult(null);

  try {
    const formData = new FormData();
    formData.append("file", videoFile);

    const response = await fetch(
  `${API_BASE_URL}/api/detect`,
  {
    method: "POST",
    body: formData,
  }
);

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error);
    }

    const result: DetectionResult = await response.json();

    setDetectionResult(result);
    setDetectionMessage("ตรวจจับผู้โดยสารสำเร็จ");
  } catch (error) {
    console.error("Detection error:", error);

    setDetectionMessage(
      error instanceof Error
        ? `เกิดข้อผิดพลาด: ${error.message}`
        : "ไม่สามารถเชื่อมต่อ AI API ได้"
    );
  } finally {
    setIsDetecting(false);
  }
};

  const pageDescription: Record<PageName, string> = {
    Overview: "Passenger density monitoring and AI prediction",
    "Train Monitoring": "Monitor simulated train and carriage status",
    "AI Detection": "Upload a video to run YOLO11 person detection",
    "AI Occupancy Analysis": "Analyze person detections across sampled video frames",
    "AI Forecast": "Review the forecasting workflow and model status",
    "Carriage Analytics": "Explore passenger distribution by carriage",
    "3D Train View": "3D train visualization workspace",
    Settings: "Configure the local prototype interface",
  };

  const renderOverview = () => (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Total Passengers", value: "1,248", note: "Simulated passenger count", icon: Users, color: "text-cyan-400" },
          { title: "Average Occupancy", value: "64.8%", note: "Across 6 carriages", icon: Activity, color: "text-emerald-400" },
          { title: "Active Trains", value: "12", note: "Simulated train status", icon: Train, color: "text-violet-400" },
          { title: "AI Prediction", value: "78.2%", note: "Example forecast output", icon: BrainCircuit, color: "text-amber-400" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl border border-white/10 bg-[#101b2d] p-5 transition hover:border-cyan-500/30">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">{card.title}</p>
                <Icon size={20} className={card.color} />
              </div>
              <h3 className="mt-4 text-3xl font-bold tracking-tight">{card.value}</h3>
              <p className="mt-2 text-[11px] text-slate-500">{card.note}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Panel title="Passenger Traffic Analysis" subtitle="Hourly passenger volume · Simulated data" className="xl:col-span-2">
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="passengerGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#263449" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#101b2d", border: "1px solid #334155", borderRadius: 10, color: "#fff" }} />
                <Area type="monotone" dataKey="passengers" stroke="#22d3ee" strokeWidth={3} fill="url(#passengerGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="System Status" subtitle="Prototype components">
          <div className="space-y-5">
            {[
              ["Web Dashboard", "Online", "text-emerald-400"],
              ["YOLO11 Detection API", "Integrated", "text-emerald-400"],
              ["AI Forecast", "Demo Data", "text-amber-400"],
              ["3D Visualization", "In Development", "text-amber-400"],
            ].map(([name, status, color]) => (
              <div key={name} className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">{name}</span>
                <span className={`text-[10px] ${color}`}>{status}</span>
              </div>
            ))}
          </div>
          <div className="mt-7 rounded-xl bg-white/5 p-4">
            <div className="flex items-center gap-2 text-xs text-cyan-400"><Clock3 size={15} />Development Status</div>
            <p className="mt-2 text-sm font-semibold">Phase 1 / Dashboard</p>
            <p className="mt-1 text-xs text-slate-500">Video detection integrated · Analysis in progress</p>
          </div>
        </Panel>
      </div>
      {renderCarriagePanel()}
    </>
  );

  const renderCarriagePanel = () => (
    <Panel title="Carriage Occupancy" subtitle="Passenger distribution by carriage · Simulated">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-400">Select a carriage to view its details.</p>
        <select value={selectedTrain} onChange={(e) => setSelectedTrain(e.target.value)} className="rounded-lg border border-white/10 bg-[#0b1424] px-3 py-2 text-xs text-slate-200 outline-none">
          {trains.map((train) => <option key={train} value={train}>{train}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {carriages.map((car) => (
          <button key={car.id} onClick={() => { setSelectedCarriage(car.id); setActivePage("Carriage Analytics"); }} className={`rounded-xl border p-4 text-left transition ${selectedCarriage === car.id ? "border-cyan-400/60 bg-cyan-500/10" : "border-white/10 bg-[#0b1424] hover:border-cyan-500/40"}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">{car.id}</span>
              <span className={`h-2 w-2 rounded-full ${car.percent >= 80 ? "bg-rose-400" : car.percent >= 60 ? "bg-amber-400" : "bg-emerald-400"}`} />
            </div>
            <p className="mt-4 text-2xl font-bold">{car.people}</p>
            <p className="text-[10px] text-slate-500">Passengers</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full ${car.percent >= 80 ? "bg-rose-400" : car.percent >= 60 ? "bg-amber-400" : "bg-emerald-400"}`} style={{ width: `${car.percent}%` }} />
            </div>
            <p className="mt-2 text-[10px] text-slate-400">{car.percent}% occupancy</p>
          </button>
        ))}
      </div>
    </Panel>
  );

  const renderTrainMonitoring = () => (
    <div className="space-y-5">
      <Panel title="Train Monitoring" subtitle="Train and carriage status in the demonstration environment">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <label className="text-xs text-slate-400" htmlFor="monitor-train">Select train</label>
          <select id="monitor-train" value={selectedTrain} onChange={(e) => setSelectedTrain(e.target.value)} className="rounded-lg border border-white/10 bg-[#0b1424] px-3 py-2 text-sm outline-none">
            {trains.map((train) => <option key={train} value={train}>{train}</option>)}
          </select>
          <StatusPill>Simulation mode</StatusPill>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#0b1424] p-4"><p className="text-xs text-slate-500">Selected train</p><p className="mt-2 text-xl font-bold">{selectedTrain}</p></div>
          <div className="rounded-xl bg-[#0b1424] p-4"><p className="text-xs text-slate-500">Carriages</p><p className="mt-2 text-xl font-bold">6</p></div>
          <div className="rounded-xl bg-[#0b1424] p-4"><p className="text-xs text-slate-500">Monitoring source</p><p className="mt-2 text-xl font-bold">Demo data</p></div>
        </div>
      </Panel>
      {renderCarriagePanel()}
    </div>
  );

  const renderDetection = () => (
  <div className="space-y-5">
    <Panel
      title="AI Passenger Detection"
      subtitle="YOLO11 Person Detection — Python API"
    >
      <div className="rounded-xl border border-dashed border-cyan-500/30 bg-cyan-500/5 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-300">
          <FileVideo size={28} />
        </div>

        <h4 className="mt-4 font-semibold">
          Upload a test video
        </h4>

        <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-slate-400">
          เลือกวิดีโอเพื่อให้ YOLO11 ตรวจจับบุคคลและวิเคราะห์จำนวนผู้โดยสาร
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => {
            setVideoFile(e.target.files?.[0] ?? null);
            setDetectionMessage("");
            setDetectionResult(null);
          }}
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isDetecting}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
        >
          <Upload size={17} />
          Choose video
        </button>

        {videoFile && (
          <div className="mx-auto mt-4 max-w-md rounded-lg border border-white/10 bg-[#0b1424] p-3 text-left text-xs">
            <p className="font-medium text-slate-200">
              {videoFile.name}
            </p>
            <p className="mt-1 text-slate-500">
              {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        )}

        <button
          onClick={analyzeVideo}
          disabled={!videoFile || isDetecting}
          className="mt-4 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isDetecting ? "AI is analyzing..." : "Analyze Video"}
        </button>

        {isDetecting && (
          <p className="mt-4 text-xs text-cyan-300">
            YOLO กำลังตรวจจับบุคคลในวิดีโอ กรุณารอสักครู่
          </p>
        )}

        {detectionMessage && (
          <p role="status" className="mt-4 text-xs text-cyan-300">
            {detectionMessage}
          </p>
        )}
      </div>
    </Panel>

    {detectionResult && (
      <>
        <Panel
          title="AI Detection Results"
          subtitle="ผลการตรวจจับจากวิดีโอที่อัปโหลด"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Frames Processed",
                value: detectionResult.frames_processed,
              },
              {
                label: "Total Detections",
                value: detectionResult.total_detections,
              },
              {
                label: "Average Persons / Frame",
                value: detectionResult.average_persons_per_frame,
              },
              {
                label: "Maximum Persons / Frame",
                value: detectionResult.max_persons_in_frame,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-[#0b1424] p-4"
              >
                <p className="text-xs text-slate-400">
                  {item.label}
                </p>
                <p className="mt-3 text-2xl font-bold text-cyan-400">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Processed Detection Video"
          subtitle="วิดีโอผลลัพธ์ที่ผ่านการตรวจจับด้วย YOLO11"
        >
          <video
            key={detectionResult.video_url}
            controls
            playsInline
            className="w-full rounded-xl bg-black"
            src={`${API_BASE_URL}${detectionResult.video_url}`}
          />

          <p className="mt-3 text-xs text-slate-400">
            {detectionResult.filename}
          </p>
        </Panel>
      </>
    )}

    <Panel
      title="Detection Pipeline"
      subtitle="AI processing stages"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          "Video Input",
          "YOLO11 Person Detection",
          "Passenger Count Output",
        ].map((step, index) => (
          <div
            key={step}
            className="rounded-xl bg-[#0b1424] p-4"
          >
            <p className="text-xs text-cyan-400">
              STEP 0{index + 1}
            </p>
            <p className="mt-2 text-sm font-medium">{step}</p>
            <p className="mt-2 text-[10px] text-emerald-400">
              {detectionResult ? "Completed" : "Waiting"}
            </p>
          </div>
        ))}
      </div>
    </Panel>
  </div>
);

  const renderOccupancyAnalysis = () => {
    const timeline = detectionResult?.detection_timeline ?? [];
    const hasTimeline = timeline.length > 0;

    // Prototype assumption: 20 people in the camera-visible area.
    const simulatedCapacity = 20;
    const estimatedAverage = detectionResult?.average_crowd_estimated_count;
    const occupancyPercent =
      estimatedAverage !== null && estimatedAverage !== undefined
        ? (estimatedAverage / simulatedCapacity) * 100
        : null;

    const densityLevel =
      occupancyPercent === null
        ? null
        : occupancyPercent < 30
          ? "LOW"
          : occupancyPercent < 70
            ? "MEDIUM"
            : "HIGH";

    const densityLabel =
      densityLevel === "LOW"
        ? "ความหนาแน่นน้อย"
        : densityLevel === "MEDIUM"
          ? "ความหนาแน่นปานกลาง"
          : densityLevel === "HIGH"
            ? "ความหนาแน่นสูง"
            : "ยังไม่มีข้อมูลความหนาแน่น";

    const densityColor =
      densityLevel === "LOW"
        ? "text-emerald-400"
        : densityLevel === "MEDIUM"
          ? "text-amber-400"
          : densityLevel === "HIGH"
            ? "text-rose-400"
            : "text-slate-400";

    const densityBarColor =
      densityLevel === "LOW"
        ? "bg-emerald-400"
        : densityLevel === "MEDIUM"
          ? "bg-amber-400"
          : densityLevel === "HIGH"
            ? "bg-rose-400"
            : "bg-slate-500";

    return (
      <div className="space-y-5">
        <Panel
          title="AI Occupancy Analysis"
          subtitle="Hybrid AI analysis from the most recently processed video"
        >
          {!detectionResult ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0b1424] p-8 text-center">
              <ChartBar size={34} className="mx-auto text-cyan-400" />

              <p className="mt-3 text-sm font-semibold">
                ยังไม่มีผลการวิเคราะห์
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-400">
                ไปที่หน้า AI Detection เพื่ออัปโหลดวิดีโอและประมวลผลด้วย Hybrid AI ก่อน
              </p>

              <button
                onClick={() => navigate("AI Detection")}
                className="mt-4 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Open AI Detection
              </button>
            </div>
          ) : (
            <>
              <div className="mb-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-300">
                YOLO แสดงจำนวนบุคคลที่ตรวจพบในแต่ละเฟรม ส่วน DM-Count แสดงจำนวนบุคคลโดยประมาณจากการวิเคราะห์ความหนาแน่น การคำนวณระดับด้านล่างใช้ความจุจำลอง 20 คนในพื้นที่กล้องที่มองเห็น ไม่ใช่ความจุจริงหรือมาตรฐานทางการของ BTS/MRT
              </div>

              <div className="mb-4 rounded-xl border border-white/10 bg-[#0b1424] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">
                      ระดับความหนาแน่นเฉลี่ยของวิดีโอ
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      คำนวณจากค่าเฉลี่ย DM-Count เทียบกับความจุจำลอง {simulatedCapacity} คน
                    </p>
                  </div>

                  <span className={`rounded-lg border border-white/10 px-3 py-2 text-sm font-bold ${densityColor}`}>
                    {densityLabel}
                  </span>
                </div>

                {occupancyPercent !== null ? (
                  <>
                    <div className="mt-5 flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <p className="text-xs text-slate-400">Estimated people</p>
                        <p className="mt-1 text-3xl font-bold text-cyan-400">
                          {estimatedAverage != null ? estimatedAverage.toFixed(2) : "—"}
                          <span className="ml-2 text-sm font-medium text-slate-400">
                            / {simulatedCapacity} คน
                          </span>
                        </p>
                      </div>

                      <p className={`text-2xl font-bold ${densityColor}`}>
                        {occupancyPercent.toFixed(1)}%
                      </p>
                    </div>

                    <div
                      className="mt-3 h-3 overflow-hidden rounded-full bg-slate-700/70"
                      role="progressbar"
                      aria-label="เปอร์เซ็นต์ความหนาแน่นจำลอง"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.min(occupancyPercent, 100)}
                    >
                      <div
                        className={`h-full rounded-full transition-all ${densityBarColor}`}
                        style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
                      />
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className={`rounded-lg p-2 ${densityLevel === "LOW" ? "bg-emerald-400/10 text-emerald-300" : "bg-white/5 text-slate-500"}`}>
                        LOW<br />น้อย · ต่ำกว่า 30%
                      </div>
                      <div className={`rounded-lg p-2 ${densityLevel === "MEDIUM" ? "bg-amber-400/10 text-amber-300" : "bg-white/5 text-slate-500"}`}>
                        MEDIUM<br />ปานกลาง · 30–69%
                      </div>
                      <div className={`rounded-lg p-2 ${densityLevel === "HIGH" ? "bg-rose-400/10 text-rose-300" : "bg-white/5 text-slate-500"}`}>
                        HIGH<br />สูง · ตั้งแต่ 70%
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-sm text-slate-400">
                    ยังไม่มีค่า DM-Count สำหรับคำนวณระดับความหนาแน่น
                  </p>
                )}

                <p className="mt-3 text-[11px] leading-5 text-slate-500">
                  หมายเหตุ: เปอร์เซ็นต์นี้เป็นค่าจำลองเพื่อสาธิตระบบ โดยใช้ค่าเฉลี่ยของวิดีโอ ไม่ใช่ค่าความจุจริงหรือข้อมูลเรียลไทม์ของตู้โดยสาร
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  {
                    label: "Frames Analyzed",
                    value: detectionResult.frames_processed,
                  },
                  {
                    label: "YOLO Average / Frame",
                    value: detectionResult.average_persons_per_frame.toFixed(2),
                  },
                  {
                    label: "YOLO Maximum / Frame",
                    value: detectionResult.max_persons_in_frame,
                  },
                  {
                    label: "YOLO Minimum / Frame",
                    value: detectionResult.min_persons_in_frame ?? "—",
                  },
                  {
                    label: "DM-Count Estimated Average",
                    value:
                      detectionResult.average_crowd_estimated_count?.toFixed(2) ?? "—",
                  },
                  {
                    label: "DM-Count Analysis Frames",
                    value: detectionResult.crowd_analysis_frames ?? "—",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-[#0b1424] p-4"
                  >
                    <p className="text-xs text-slate-400">{item.label}</p>
                    <p className="mt-3 text-2xl font-bold text-cyan-400">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>

        {detectionResult && (
          <Panel
            title="Hybrid AI Detection Trend"
            subtitle="YOLO detections and sampled DM-Count estimates over video time"
          >
            {hasTimeline ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timeline}>
                    <defs>
                      <linearGradient
                        id="yoloDetectionGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="#263449"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="timestamp_seconds"
                      type="number"
                      domain={["dataMin", "dataMax"]}
                      tick={{ fontSize: 11 }}
                      stroke="#64748b"
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `${value}s`}
                    />

                    <YAxis
                      stroke="#64748b"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      labelFormatter={(value) => `เวลา ${value}s`}
                      contentStyle={{
                        backgroundColor: "#101b2d",
                        border: "1px solid #334155",
                        borderRadius: 10,
                        color: "#fff",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="persons"
                      name="YOLO detections"
                      stroke="#22d3ee"
                      strokeWidth={2}
                      fill="url(#yoloDetectionGradient)"
                      connectNulls={true}
                    />

                    <Area
                      type="monotone"
                      dataKey="crowd_estimated_count"
                      name="DM-Count estimate"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="none"
                      connectNulls={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/10 bg-[#0b1424] p-6 text-center">
                <p className="text-sm font-medium text-slate-200">
                  Backend ยังไม่ได้ส่งข้อมูล Detection Timeline
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  ผลการตรวจจับยังแสดงได้ตามปกติ แต่ยังไม่สามารถแสดงกราฟตามเวลาได้
                </p>
              </div>
            )}

            <p className="mt-3 text-xs leading-5 text-slate-500">
              หมายเหตุ: DM-Count วิเคราะห์เฉพาะบางเฟรมตามรอบการสุ่ม จึงมีช่วงเวลาที่ไม่มีค่า
              และไม่ควรนำค่าของสองโมเดลมาเทียบเป็นความแม่นยำโดยตรง
            </p>
          </Panel>
        )}
      </div>
    );
  };

  const renderForecast = () => (
    <div className="space-y-5">
      <Panel title="AI Occupancy Forecast" subtitle="Forecasting interface — Random Forest model is not connected yet">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="text-xs text-slate-400">Transport system
            <select value={system} onChange={(e) => setSystem(e.target.value)} className="mt-2 block w-full rounded-lg border border-white/10 bg-[#0b1424] px-3 py-3 text-sm text-slate-100 outline-none">
              <option value="BTS">BTS</option><option value="MRT">MRT</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">Forecast horizon
            <select className="mt-2 block w-full rounded-lg border border-white/10 bg-[#0b1424] px-3 py-3 text-sm text-slate-100 outline-none">
              <option>Next 30 minutes</option><option>Next 60 minutes</option><option>Next 120 minutes</option>
            </select>
          </label>
        </div>
        <button onClick={() => setForecastMessage("ยังไม่สามารถคำนวณผลพยากรณ์ได้ เนื่องจากยังไม่ได้เชื่อมต่อโมเดล Random Forest และชุดข้อมูลฝึก")} className="mt-5 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">Check forecast readiness</button>
        {forecastMessage && <p role="status" className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-300">{forecastMessage}</p>}
      </Panel>
      <Panel title="Forecast model status" subtitle="Transparent model status">
        <div className="flex items-center gap-3 rounded-xl bg-[#0b1424] p-4">
          <BrainCircuit className="text-amber-400" size={25} />
          <div><p className="text-sm font-semibold">Random Forest</p><p className="mt-1 text-xs text-amber-300">Not connected — no prediction is being generated</p></div>
        </div>
      </Panel>
    </div>
  );

  const renderAnalytics = () => {
    const car = carriages.find((item) => item.id === selectedCarriage) ?? carriages[0];
    return (
      <div className="space-y-5">
        <Panel title="Carriage Analytics" subtitle="Select a carriage to inspect simulated occupancy">
          <div className="mb-5 flex flex-wrap gap-2">
            {carriages.map((item) => <button key={item.id} onClick={() => setSelectedCarriage(item.id)} className={`rounded-lg px-4 py-2 text-xs transition ${selectedCarriage === item.id ? "bg-cyan-500 text-slate-950" : "border border-white/10 bg-[#0b1424] text-slate-300 hover:border-cyan-500/40"}`}>{item.id}</button>)}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#0b1424] p-4"><p className="text-xs text-slate-500">Carriage</p><p className="mt-2 text-2xl font-bold">{car.id}</p></div>
            <div className="rounded-xl bg-[#0b1424] p-4"><p className="text-xs text-slate-500">Passengers</p><p className="mt-2 text-2xl font-bold">{car.people}</p></div>
            <div className="rounded-xl bg-[#0b1424] p-4"><p className="text-xs text-slate-500">Occupancy</p><p className="mt-2 text-2xl font-bold">{car.percent}%</p></div>
          </div>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-cyan-400" style={{ width: `${car.percent}%` }} /></div>
          <p className="mt-2 text-xs text-slate-500">Current values are demonstration data, not measured passenger counts.</p>
        </Panel>
        {renderCarriagePanel()}
      </div>
    );
  };

  const render3D = () => (
    <Panel title="3D Train View" subtitle="3D model workspace">
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#0b1424] p-8 text-center">
        <Boxes size={48} className="text-cyan-400" />
        <h4 className="mt-4 text-lg font-semibold">3D train visualization is not installed yet</h4>
        <p className="mt-2 max-w-lg text-xs leading-6 text-slate-400">หน้านี้เตรียมไว้สำหรับโมเดลรถไฟ 3 มิติและการเลือกดูตู้โดยสาร ขั้นตอนถัดไปจะติดตั้ง Three.js และสร้างโมเดลแบบโต้ตอบ</p>
        <button onClick={() => setSelectedCarriage("C01")} className="mt-5 rounded-lg border border-white/10 px-4 py-2 text-xs text-slate-300 hover:bg-white/5">Reset selected carriage</button>
      </div>
    </Panel>
  );

  const renderSettings = () => (
    <div className="space-y-5">
      <Panel title="Interface Settings" subtitle="These settings are stored for this open browser session only">
        <div className="space-y-5">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span><span className="block text-sm font-medium">Compact dashboard spacing</span><span className="mt-1 block text-xs text-slate-500">Reduce visual spacing in dashboard cards</span></span>
            <input type="checkbox" checked={compactMode} onChange={(e) => setCompactMode(e.target.checked)} className="h-4 w-4 accent-cyan-400" />
          </label>
          <div className="h-px bg-white/10" />
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span><span className="block text-sm font-medium">Show demo data labels</span><span className="mt-1 block text-xs text-slate-500">Keep simulated-data warnings visible</span></span>
            <input type="checkbox" checked={showDemoLabels} onChange={(e) => setShowDemoLabels(e.target.checked)} className="h-4 w-4 accent-cyan-400" />
          </label>
        </div>
        <div className="mt-6 rounded-xl bg-[#0b1424] p-4 text-xs leading-6 text-slate-400">
          Prototype mode: no live connection to BTS/MRT. YOLO11 video detection is available through the local Python API; forecasting is not connected. Settings are not saved to a server.
        </div>
      </Panel>
      <Panel title="System information">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><p className="text-xs text-slate-500">Application</p><p className="mt-1 text-sm">AI Smart Train Occupancy</p></div>
          <div><p className="text-xs text-slate-500">Version</p><p className="mt-1 text-sm">Prototype 1.1</p></div>
          <div><p className="text-xs text-slate-500">Data source</p><p className="mt-1 text-sm">Simulated data</p></div>
          <div><p className="text-xs text-slate-500">AI connection</p><p className="mt-1 text-sm text-emerald-300">YOLO11 Detection API integrated</p></div>
        </div>
      </Panel>
    </div>
  );

  const pageContent: Record<PageName, () => React.ReactNode> = {
    Overview: renderOverview,
    "Train Monitoring": renderTrainMonitoring,
    "AI Detection": renderDetection,
    "AI Occupancy Analysis": renderOccupancyAnalysis,
    "AI Forecast": renderForecast,
    "Carriage Analytics": renderAnalytics,
    "3D Train View": render3D,
    Settings: renderSettings,
  };

  return (
    <main className={`min-h-screen bg-[#080f1c] text-slate-100 ${compactMode ? "[&_section]:!p-3" : ""}`}>
      <div className="flex min-h-screen">
        {mobileMenu && <button aria-label="Close menu overlay" onClick={() => setMobileMenu(false)} className="fixed inset-0 z-40 bg-black/60 md:hidden" />}
        <aside className={`${mobileMenu ? "flex" : "hidden"} md:flex fixed md:sticky top-0 z-50 h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-[#0b1424] p-5`}>
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400"><Train size={25} /></div>
            <div><h1 className="text-sm font-bold tracking-wide">SMART TRAIN</h1><p className="text-[10px] tracking-[3px] text-cyan-400">OCCUPANCY AI</p></div>
          </div>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[2px] text-slate-500">Main Menu</p>
          <nav className="space-y-2">
            {menu.map((item) => {
              const Icon = item.icon;
              const selected = activePage === item.name;
              return <button key={item.name} onClick={() => navigate(item.name)} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${selected ? "bg-cyan-500/15 text-cyan-400" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}><Icon size={19} />{item.name}{selected && <span className="ml-auto h-2 w-2 rounded-full bg-cyan-400" />}</button>;
            })}
          </nav>
          <div className="mt-auto border-t border-white/10 pt-5">
            <button onClick={() => navigate("Settings")} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${activePage === "Settings" ? "bg-cyan-500/15 text-cyan-400" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}><Settings size={19} />Settings</button>
            <div className="mt-5 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3">
              <div className="flex items-center gap-2 text-xs text-cyan-400"><Wifi size={15} />Prototype System</div>
              <p className="mt-2 text-[10px] leading-5 text-slate-500">AI Smart Train Occupancy<br />Development Version 1.1</p>
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/10 bg-[#0b1424]/95 px-5 backdrop-blur-xl md:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileMenu(!mobileMenu)} className="rounded-lg p-2 text-slate-300 hover:bg-white/10 md:hidden" aria-label="Toggle menu"><Menu size={22} /></button>
              <div><p className="text-xs text-slate-500">AI Transportation System</p><h2 className="text-sm font-semibold md:text-base">{activePage}</h2></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-400"><Search size={15} /><input value={searchText} onFocus={() => setSearchOpen(true)} onChange={(e) => { setSearchText(e.target.value); setSearchOpen(true); }} onKeyDown={(e) => { if (e.key === "Escape") setSearchOpen(false); if (e.key === "Enter" && searchResults[0]) navigate(searchResults[0]); }} placeholder="Search pages..." className="w-28 bg-transparent outline-none placeholder:text-slate-500" /></div>
                {searchOpen && searchText && <div className="absolute right-0 top-12 z-50 w-60 rounded-xl border border-white/10 bg-[#101b2d] p-2 shadow-xl">{searchResults.length ? searchResults.map((result) => <button key={result} onClick={() => navigate(result)} className="block w-full rounded-lg px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/5">{result}</button>) : <p className="px-3 py-2 text-xs text-slate-500">No matching pages</p>}</div>}
              </div>
              <div className="relative">
                <button onClick={() => { setNotificationsOpen(!notificationsOpen); setNoticeRead(true); }} aria-label="Notifications" className="relative rounded-lg border border-white/10 p-2 text-slate-400 hover:bg-white/5"><Bell size={18} />{!noticeRead && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400" />}</button>
                {notificationsOpen && <div className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-white/10 bg-[#101b2d] p-4 shadow-xl"><div className="flex items-center justify-between"><p className="text-sm font-semibold">Notifications</p><button onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><X size={15} /></button></div><p className="mt-3 text-xs leading-5 text-slate-400">Prototype is running in demo mode. YOLO11 video detection is available through the local API; BTS/MRT live data is not connected.</p><p className="mt-3 text-[10px] text-amber-300">System information · Demo</p></div>}
              </div>
              <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-cyan-500/20 text-xs font-bold text-cyan-300 sm:flex">AI</div>
            </div>
          </header>

          <div className="space-y-7 p-5 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><p className="mb-2 text-xs font-medium uppercase tracking-[2px] text-cyan-400">Intelligent Railway Analytics</p><h1 className="text-2xl font-bold md:text-3xl">{activePage === "Overview" ? "System Overview" : activePage}</h1><p className="mt-2 text-sm text-slate-400">{pageDescription[activePage]}</p></div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#111d30] px-3 py-2"><Train size={16} className="text-cyan-400" /><select value={system} onChange={(e) => setSystem(e.target.value)} className="bg-transparent text-sm outline-none"><option className="bg-[#111d30]" value="BTS">BTS System</option><option className="bg-[#111d30]" value="MRT">MRT System</option></select></div>
                <StatusPill>Demo Mode</StatusPill>
              </div>
            </div>

            {showDemoLabels && <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-amber-300">DEMONSTRATION DATA — ตัวเลขที่แสดงเป็นข้อมูลจำลองเพื่อทดสอบ Prototype ไม่ใช่ข้อมูลผู้โดยสารจริงจาก {system}</div>}

            {pageContent[activePage]()}
            <footer className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-5 text-[10px] text-slate-500"><span>AI Smart Train Occupancy · Prototype v1.1</span><span>Simulation Environment · Not Connected to BTS/MRT</span></footer>
          </div>
        </section>
      </div>
    </main>
  );
}