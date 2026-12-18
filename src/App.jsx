import React, { useState, useEffect, useRef } from 'react';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import {
  FlaskConical, Droplets, Dna, Grid, Camera, Timer,
  FileText, BookOpen, LogIn, LogOut, Plus, Trash2, Play, Pause,
  RotateCcw, Upload, Home, CheckCircle2, Microscope, AlertTriangle,
  LayoutGrid, TrendingUp, Layers, Beaker, HeartPulse, Sprout,
Hash, Ruler, CalendarDays, Scale, Search, Settings, ChevronDown, ArrowLeftRight, Calculator
} from 'lucide-react';




function MiniCalculatorWidget() {
  const [open, setOpen] = useState(false);
  const [expr, setExpr] = useState("");
  const [res, setRes] = useState("0");

  const safeEval = (str) => {
    try {
      const cleaned = str.replace(/×/g, "*").replace(/÷/g, "/").replace(/[^0-9+\-*/().]/g, "");
      if (!cleaned) return "0";
      const val = Function('"use strict";return (' + cleaned + ')')();
      return Number.isFinite(val) ? String(Number(val.toFixed(6))) : "Lỗi";
    } catch {
      return "Lỗi";
    }
  };

  const press = (k) => {
    if (k === "AC") { setExpr(""); setRes("0"); return; }
    if (k === "⌫") { setExpr((p) => p.slice(0, -1)); return; }
    if (k === "=") {
      const out = safeEval(expr);
      setRes(out);
      if (out !== "Lỗi") setExpr(out);
      return;
    }
    setExpr((p) => p + k);
  };

  const keys = [
    "AC", "⌫", "%", "÷",
    "7", "8", "9", "×",
    "4", "5", "6", "-",
    "1", "2", "3", "+",
    "0", "00", ".", "="
  ];

  return (
    <div className="fixed bottom-20 md:bottom-5 right-[84px] z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="w-[240px] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600">Máy tính nhanh</span>
            <button onClick={() => setOpen(false)} className="text-xs text-slate-400 hover:text-slate-700">✕</button>
          </div>
          <div className="mb-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-right font-mono">
            <div className="min-h-[16px] text-[11px] text-slate-500 truncate">{expr || " "}</div>
            <div className="text-lg font-bold text-slate-900 truncate">{res}</div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {keys.map((k) => {
              const isOp = ["÷", "×", "-", "+", "="].includes(k);
              const isTop = ["AC", "⌫", "%"].includes(k);
              return (
                <button
                  key={k}
                  onClick={() => press(k)}
                  className={
                    "rounded-xl py-2 text-xs font-bold transition " +
                    (k === "="
                      ? "bg-teal-600 text-white hover:bg-teal-700"
                      : isOp
                      ? "bg-teal-50 text-teal-700 hover:bg-teal-100"
                      : isTop
                      ? "bg-slate-200 text-slate-700 hover:bg-slate-300"
                      : "bg-slate-100 text-slate-800 hover:bg-slate-200")
                  }
                >
                  {k}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        title="Mở máy tính nhanh"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-600 text-white shadow-lg hover:bg-teal-700 transition font-bold text-base"
      >
        {open ? "×" : "%"}
      </button>
    </div>
  );
}

// ZoLab Cross-Platform Alarm Engine v2 (Radar iPhone mặc định + 5 loại chuông + Nghe thử)
if (typeof window !== 'undefined') {
  window.__ZOLAB_ALARM_SOUNDS = [
    { id: 'radar', name: 'Radar (iPhone - Mặc định)' },
    { id: 'marimba', name: 'Marimba (Êm dịu)' },
    { id: 'lab', name: 'Bíp phòng Lab (Cổ điển)' },
    { id: 'siren', name: 'Siren (Khẩn cấp)' },
    { id: 'ping', name: 'Ping (Tối giản)' }
  ];

  let audioCtx = null;
  let alarmInterval = null;
  let alarmTimeout = null;

  const unlockAudio = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {}
  };
  if (!window.__zolabAlarmUnlocked) {
    window.__zolabAlarmUnlocked = true;
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('click', unlockAudio, { passive: true });
  }

  const tone = (freq, start, dur, vol = 0.3, type = 'sine', slideTo = null) => {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  };

  const playPattern = (soundId) => {
    try {
      unlockAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const id = soundId || localStorage.getItem('zolab_alarm_sound') || 'radar';

      if (id === 'radar') {
        [0, 0.13, 0.26, 0.39, 0.52].forEach((off) => {
          tone(1046.5, now + off, 0.09, 0.28, 'triangle');
          tone(2093, now + off, 0.07, 0.12, 'sine');
        });
        if (navigator.vibrate) navigator.vibrate([120, 60, 120, 60, 120]);
      } else if (id === 'marimba') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          tone(f, now + i * 0.14, 0.22, 0.25, 'sine');
        });
        if (navigator.vibrate) navigator.vibrate([180, 100, 180]);
      } else if (id === 'lab') {
        [0, 0.22, 0.44].forEach((off) => {
          tone(880, now + off, 0.16, 0.35, 'sine');
        });
        if (navigator.vibrate) navigator.vibrate([250, 120, 250]);
      } else if (id === 'siren') {
        tone(680, now, 0.35, 0.28, 'sawtooth', 1180);
        tone(1180, now + 0.38, 0.35, 0.28, 'sawtooth', 680);
        if (navigator.vibrate) navigator.vibrate([350, 100, 350]);
      } else {
        tone(1320, now, 0.35, 0.3, 'sine');
        if (navigator.vibrate) navigator.vibrate(150);
      }
    } catch (e) {}
  };

  window.__zolabStopAlarm = () => {
    if (alarmInterval) { clearInterval(alarmInterval); alarmInterval = null; }
    if (alarmTimeout) { clearTimeout(alarmTimeout); alarmTimeout = null; }
  };

  window.__zolabPreviewAlarm = (soundId) => {
    window.__zolabStopAlarm();
    playPattern(soundId);
  };

  window.__zolabPlayAlarm = (durationMs = 18000, soundId = null) => {
    window.__zolabStopAlarm();
    const id = soundId || localStorage.getItem('zolab_alarm_sound') || 'radar';
    const gap = id === 'siren' ? 950 : id === 'radar' ? 1100 : 1250;
    playPattern(id);
    alarmInterval = setInterval(() => playPattern(id), gap);
    alarmTimeout = setTimeout(window.__zolabStopAlarm, durationMs);
  };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [toolUsage, setToolUsage] = useState(() => {
    try { return JSON.parse(localStorage.getItem('zolab_tool_usage') || '{}'); } catch { return {}; }
  });

  // Ghi nhận lượt dùng mỗi khi mở 1 công cụ
  useEffect(() => {
    if (!activeTab || activeTab === 'home' || activeTab === 'all_tools' || activeTab === 'settings') return;
    setToolUsage((prev) => {
      const next = { ...prev, [activeTab]: (prev[activeTab] || 0) + 1 };
      try { localStorage.setItem('zolab_tool_usage', JSON.stringify(next)); } catch {}
      if (typeof user !== 'undefined' && user?.uid) {
        setDoc(doc(db, 'zolab_users', user.uid), { toolUsage: next }, { merge: true }).catch(() => {});
      }
      return next;
    });
  }, [activeTab]);

  // ZOLAB_SWIPE_BACK
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let active = false;
    let indicator = null;

    const removeIndicator = () => {
      if (indicator && indicator.parentNode) {
        indicator.parentNode.removeChild(indicator);
      }
      indicator = null;
    };

    const isRootTab = () =>
      activeTab === "home" ||
      activeTab === "all_tools" ||
      activeTab === "settings";

    const onTouchStart = (e) => {
      if (isRootTab() || !e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      // Chỉ nhận vuốt khi bắt đầu sát mép trái <= 28px
      if (t.clientX > 28) return;
      const el = e.target;
      if (el && el.closest && el.closest("input[type=range], canvas, [data-no-swipe]")) return;

      startX = t.clientX;
      startY = t.clientY;
      active = true;

      removeIndicator();
      indicator = document.createElement("div");
      indicator.style.cssText =
        "position:fixed;left:0;top:" + (startY - 22) + "px;width:44px;height:44px;border-radius:9999px;" +
        "display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:9999;" +
        "background:rgba(15,23,42,0.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);" +
        "color:var(--zolab-accent,#059669);font-size:22px;font-weight:700;" +
        "transform:translateX(-48px);opacity:0;transition:transform 0.06s linear,opacity 0.1s ease,background 0.15s ease;";
      indicator.textContent = "‹";
      document.body.appendChild(indicator);
    };

    const onTouchMove = (e) => {
      if (!active || !e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);

      if (dy > 45 && dx < 40) {
        active = false;
        removeIndicator();
        return;
      }
      if (dx > 8 && indicator) {
        const clamped = Math.min(dx, 92);
        const ready = dx >= 70;
        indicator.style.transform = "translateX(" + (clamped - 30) + "px)";
        indicator.style.opacity = String(Math.min(dx / 55, 1));
        indicator.style.background = ready ? "var(--zolab-accent,#059669)" : "rgba(15,23,42,0.12)";
        indicator.style.color = ready ? "#ffffff" : "var(--zolab-accent,#059669)";
      }
    };

    const onTouchEnd = (e) => {
      if (!active) return;
      const dx = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX - startX : 0;
      active = false;
      removeIndicator();
      if (dx >= 70) {
        if (navigator.vibrate) navigator.vibrate(15);
        setActiveTab("all_tools");
      }
    };

    
    // Ghi nhớ vị trí cuộn trước khi vào công cụ và khôi phục khi back về
    const restoreScroll = () => {
      const y = parseInt(sessionStorage.getItem("zolab_last_scroll_y") || "0", 10);
      if (y > 0) requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
    };
    window.addEventListener("popstate", restoreScroll);
    const saveScroll = () => {
      try { sessionStorage.setItem("zolab_last_scroll_y", String(window.scrollY || 0)); } catch (e) {}
    };
    window.addEventListener("scroll", saveScroll, { passive: true });

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", () => { active = false; removeIndicator(); }, { passive: true });

    return () => {
      removeIndicator();
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("popstate", restoreScroll);
      window.removeEventListener("scroll", saveScroll);
    };
  }, [activeTab]);

  const [mobileSearch, setMobileSearch] = useState('');
const [mobileToolFilter, setMobileToolFilter] = useState('all');
  const [heroSlide, setHeroSlide] = useState(0);
  const heroScrollRef = useRef(null);
  const [recentProtocols, setRecentProtocols] = useState([]); // 'all' | 'bio' | 'chem' | 'ops'

  const [openGroups, setOpenGroups] = useState({});

  const toggleSidebarGroup = (groupKey) => {
    setOpenGroups(prev => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const toolGroups = [
    { key: 'mol', label: 'Sinh học phân tử', ids: ['nanodrop', 'qpcr', 'plate', 'curve', 'gel'] },
    { key: 'cell', label: 'Tế bào và Hình ảnh', ids: ['blood', 'culture', 'neubauer', 'colony', 'measurer'] },
    { key: 'chem', label: 'Pha chế và Tính toán', ids: ['buffer', 'molarity', 'dilution', 'converter', 'equation'] },
    { key: 'manage', label: 'Đếm, Hẹn giờ và Sổ tay', ids: ['counter', 'timer', 'calendar', 'protocols', 'notes'] },
  ];

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
    return () => unsub();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      alert("Lỗi đăng nhập: " + err.message);
    }
  };

  const handleLogout = () => signOut(auth);

  useEffect(() => {
    if (!user) return;
    const ref = doc(db, 'user_ai_settings', user.uid);
    getDoc(ref).then(snap => {
      if (snap.exists()) {
        const d = snap.data();
        if (d.apiKey) localStorage.setItem('zolab_gemini_key', d.apiKey);
        if (d.model) localStorage.setItem('zolab_gemini_model', d.model);
      }
    }).catch(() => {});
  }, [user]);


  const tools = [
    { id: 'home', name: 'Trang chủ', desc: 'Tổng quan công cụ phòng Lab', icon: Home, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    { id: 'nanodrop', name: 'Pha mẫu NanoDrop', desc: 'Chuẩn hóa ng/µL và độ tinh sạch DNA/RNA', detail: 'Tính nhanh thể tích mẫu và nước bù cho nhiều mẫu cùng lúc, kèm đánh giá tỷ số A260/A280 và A260/A230.', icon: Microscope, color: 'bg-teal-50 text-teal-600 border-teal-200' },
    { id: 'qpcr', name: 'Master Mix PCR', desc: 'Tính thể tích phản ứng và đánh dấu đã hút', detail: 'Tự động nhân thể tích theo số mẫu, bù hao hụt % và tích chọn từng hóa chất đã hút vào tube.', icon: Dna, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    { id: 'plate', name: 'Sơ đồ khay 96 giếng', desc: 'Bố trí mẫu và đối chứng qPCR / ELISA', detail: 'Chấm màu phân loại mẫu thí nghiệm, đối chứng dương (+), NTC và thang chuẩn trực quan trên khay 8×12.', icon: LayoutGrid, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
    { id: 'curve', name: 'Đường chuẩn (qPCR/OD)', desc: 'Hồi quy tuyến tính, R² và hiệu suất E%', detail: 'Tính phương trình tuyến tính từ các điểm chuẩn, kiểm tra R², hiệu suất E% và suy ra nồng độ mẫu.', icon: TrendingUp, color: 'bg-cyan-50 text-cyan-600 border-cyan-200' },
    { id: 'gel', name: 'Gel Agarose và Ladder', desc: 'Tính cân Agarose và bản đồ thang DNA', detail: 'Tính khối lượng bột Agarose, thể tích thuốc nhuộm và đối chiếu vạch thang chuẩn 100bp / 1kb.', icon: Layers, color: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200' },
    { id: 'buffer', name: 'Pha đệm và Môi trường', desc: 'Công thức TAE, TBE, PBS, môi trường LB', detail: 'Quy đổi tự động khối lượng hóa chất theo thể tích thực tế cần pha cho các dung dịch chuẩn.', icon: Beaker, color: 'bg-green-50 text-green-600 border-green-200' },
    { id: 'blood', name: 'Đếm tế bào máu', desc: 'Phân loại công thức bạch cầu (100 TB)', detail: 'Bấm phím tắt đếm nhanh 5 dòng bạch cầu (Neu, Lym, Mono, Eos, Baso) với giới hạn tự động dừng ở 100 tế bào.', icon: HeartPulse, color: 'bg-red-50 text-red-600 border-red-200' },
    { id: 'culture', name: 'Nuôi cấy tế bào', desc: 'Tính cấy chuyền và mật độ gieo hạt', detail: 'Tính thể tích dịch huyền phù tế bào cần lấy và môi trường mới cần thêm cho đĩa/chai nuôi cấy.', icon: Sprout, color: 'bg-pink-50 text-pink-600 border-pink-200' },
    { id: 'neubauer', name: 'Buồng đếm Neubauer', desc: 'Đếm tế bào / bào tử kính hiển vi', detail: 'Bấm đếm bằng phím số 1–5 và tự động tính mật độ tế bào hoặc bào tử trên mL theo hệ số pha loãng.', icon: Grid, color: 'bg-lime-50 text-lime-600 border-lime-200' },
    { id: 'colony', name: 'Đếm khuẩn lạc', desc: 'Chấm đếm khuẩn lạc trên ảnh đĩa', detail: 'Tải ảnh đĩa Petri và chấm trực tiếp lên từng khuẩn lạc để đếm chính xác không trùng lặp.', icon: Camera, color: 'bg-blue-50 text-blue-600 border-blue-200' },
    { id: 'measurer', name: 'Đo kích thước ảnh', desc: 'Đo vòng kháng khuẩn và băng điện di', detail: 'Hiệu chuẩn thước đo (mm/µm) trên ảnh mẫu vật và kéo đường thẳng để đo đường kính/khoảng cách.', icon: Ruler, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'molarity', name: 'Nồng độ Mol', desc: 'Tính khối lượng chất cần cân', detail: 'Quy đổi khối lượng chất rắn (g/mg) từ khối lượng phân tử MW, nồng độ M/mM/µM và thể tích.', icon: FlaskConical, color: 'bg-orange-50 text-orange-600 border-orange-200' },
    { id: 'dilution', name: 'Pha loãng', desc: 'Công thức C1V1 = C2V2', detail: 'Tính nhanh thể tích dung dịch gốc cần hút và lượng dung môi cần thêm để đạt nồng độ mong muốn.', icon: Droplets, color: 'bg-sky-50 text-sky-600 border-sky-200' },
    { id: 'counter', name: 'Bộ đếm đa mục tiêu', desc: 'Đếm số lượng có đặt ngưỡng giới hạn', detail: 'Tạo nhiều bộ đếm độc lập với giới hạn mục tiêu (Limit) và báo hiệu khi đếm đủ số lượng.', icon: Hash, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
    { id: 'timer', name: 'Multi-Timer', desc: 'Đếm ngược đa nhiệm và báo chuông', detail: 'Chạy song song nhiều bộ đếm thời gian cho các bước ủ enzyme, ly tâm, điện di và phát chuông báo.', icon: Timer, color: 'bg-amber-50 text-amber-600 border-amber-200' },
    { id: 'calendar', name: 'Lịch thí nghiệm', desc: 'Lập kế hoạch và mốc thời gian theo dõi', detail: 'Lên lịch theo dõi thí nghiệm nhiều ngày, đồng bộ trực tiếp lên Cloud theo tài khoản Google.', icon: CalendarDays, color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    { id: 'protocols', name: 'Quy trình (Protocols)', desc: 'Lưu trữ protocol thí nghiệm', detail: 'Lưu trữ các bước quy trình chuẩn trên Cloud để tra cứu nhanh trên cả Máy tính và Điện thoại.', icon: FileText, color: 'bg-violet-50 text-violet-600 border-violet-200' },
    { id: 'notes', name: 'Ghi chú thí nghiệm', desc: 'Sổ tay điện tử đồng bộ Cloud', detail: 'Ghi chép nhật ký thí nghiệm, thông số chạy máy và kết quả quan sát đồng bộ theo tài khoản Google.', icon: BookOpen, color: 'bg-rose-50 text-rose-600 border-rose-200' },
{ id: 'converter', name: 'Đổi đơn vị và Ly tâm', desc: 'Quy đổi µL, mM, °C và rpm ↔ RCF (×g)', detail: 'Chuyển đổi nhanh các đơn vị nồng độ, thể tích, khối lượng và quy đổi tốc độ máy ly tâm rpm sang RCF.', icon: ArrowLeftRight, color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { id: 'equation', name: 'Công thức và Máy tính', desc: 'Máy tính khoa học và lưu công thức riêng', detail: 'Tạo công thức thí nghiệm tùy biến với nhiều biến số và máy tính biểu thức khoa học trực tiếp.', icon: Calculator, color: 'bg-slate-100 text-slate-700 border-slate-300' },
  ];

  const toolItemsOnly = tools.filter(t => t.id !== 'home');
  const filteredMobileTools = toolItemsOnly.filter(t =>
    t.name.toLowerCase().includes(mobileSearch.toLowerCase()) ||
    t.desc.toLowerCase().includes(mobileSearch.toLowerCase())
  );
  
  // ZOLAB_URL_SYNC: Đồng bộ activeTab với đường dẫn URL (/tên-tool)
  useEffect(() => {
    const readTabFromUrl = () => {
      const seg = window.location.pathname.replace(/^\/+|\/+$/g, "").trim();
      return seg || "home";
    };
    const initial = readTabFromUrl();
    if (initial && initial !== "home" && initial !== activeTab) {
      setActiveTab(initial);
    }
    const onPopState = () => {
      setActiveTab(readTabFromUrl());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const targetPath = activeTab === "home" ? "/" : "/" + activeTab;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ tab: activeTab }, "", targetPath);
    }
  }, [activeTab]);
  
  
  // ZOLAB_CUSTOM_AVATAR: Lưu ảnh đại diện tùy chỉnh từ thiết bị
  // ZOLAB_SYNCED_NAME: Đồng bộ tên hiển thị giữa Cài đặt và Header
  const [syncedName, setSyncedName] = useState(() => {
    try { return localStorage.getItem("zolab_display_name") || ""; } catch { return ""; }
  });
  useEffect(() => {
    const onProfileUpdate = () => {
      try {
        setSyncedName(localStorage.getItem("zolab_display_name") || "");
        setCustomAvatar(localStorage.getItem("zolab_custom_avatar") || "");
      } catch {}
    };
    window.addEventListener("zolab-profile-updated", onProfileUpdate);
    window.addEventListener("storage", onProfileUpdate);
    return () => {
      window.removeEventListener("zolab-profile-updated", onProfileUpdate);
      window.removeEventListener("storage", onProfileUpdate);
    };
  }, []);
  const [customAvatar, setCustomAvatar] = useState(() => {
    try { return localStorage.getItem("zolab_custom_avatar") || ""; } catch { return ""; }
  });
  const avatarInputRef = useRef(null);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP...).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        setCustomAvatar(dataUrl);
        try { localStorage.setItem("zolab_custom_avatar", dataUrl); window.dispatchEvent(new Event("zolab-profile-updated")); } catch {}
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const currentToolObj = tools.find(t => t.id === activeTab);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800 pb-20 md:pb-0">
      {/* HEADER GỌN NHẸ TRÊN ĐIỆN THOẠI */}
      <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-2">
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2.5 text-left"
        >
          <img src="/Zolab.png" alt="ZoLab" className="w-8 h-8 rounded-xl object-cover shadow-sm" />
          <div>
            <span className="font-extrabold text-base text-slate-900 block leading-none">ZoLab</span>
            <span className="text-[10px] text-emerald-700 font-semibold">
              {activeTab === 'all_tools' ? 'Kho công cụ Lab' : currentToolObj ? currentToolObj.name : 'Trợ lý phòng thí nghiệm'}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('all_tools')}
            className={`p-2 rounded-xl transition ${
              activeTab === 'all_tools'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
            title="Tìm công cụ"
          >
            <Search size={18} />
          </button>
          {user ? (
            <button onClick={() => setActiveTab('settings')} className="shrink-0">
              <img src={user.photoURL} alt="avatar" className="w-8 h-8 rounded-full border-2 border-emerald-500" />
            </button>
          ) : (
            <button
              onClick={handleLogin}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-sm"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </header>

      {/* SIDEBAR BÊN TRÁI TRÊN MÁY TÍNH (DESKTOP) */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 justify-between shrink-0 md: md: md: md: flex flex-col self-start">
        <div>
                  <button
                    onClick={() => setActiveTab('home')}
                    title="Về Trang chủ"
            className="sticky top-0 z-20 bg-white w-full p-5 flex items-center gap-3 border-b border-slate-100 text-left hover:bg-slate-50/80 transition-colors cursor-pointer group"
          >
            <img src="/Zolab.png" alt="ZoLab Logo" className="w-9 h-9 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform" />
            <h1 className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">ZoLab</h1>
          </button>

         <nav className="p-3 flex flex-col gap-1.5">
            {/* Nút Trang chủ cố định trên đầu */}
            <button
              onClick={() => setActiveTab('home')}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === 'home'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Home size={17} className={activeTab === 'home' ? 'text-emerald-600' : 'text-slate-400'} />
              <span>Trang chủ</span>
            </button>

            <div className="my-1 border-t border-slate-100" />

            {/* 4 Nhóm công cụ thu gọn / mở rộng */}
            {toolGroups.map(group => {
              const groupTools = group.ids.map(id => tools.find(t => t.id === id)).filter(Boolean);
              const hasActiveChild = group.ids.includes(activeTab);
              const isExpanded = openGroups[group.key] || hasActiveChild;

              return (
                <div key={group.key} className="space-y-0.5">
                  <button
                    onClick={() => toggleSidebarGroup(group.key)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      hasActiveChild
                        ? 'text-emerald-800 bg-emerald-50/50'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/80'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      size={15}
                      className={`transition-transform duration-200 ${isExpanded ? 'rotate-180 text-emerald-600' : 'text-slate-400'}`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="pl-2 space-y-0.5 border-l-2 border-slate-100 ml-3 py-0.5">
                      {groupTools.map(t => {
                        const Icon = t.icon;
                        const isActive = activeTab === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => setActiveTab(t.id)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-[13px] font-medium whitespace-nowrap transition-all ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 font-semibold'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <Icon size={15} className={isActive ? 'text-emerald-600 shrink-0' : 'text-slate-400 shrink-0'} />
                            <span className="truncate">{t.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* NỘI DUNG CHÍNH */}
      <main
     style={{ paddingTop: '36px', paddingBottom: '130px' }}
     className="flex-1 px-4 md:p-8 max-w-5xl mx-auto w-full"
   >
        {/* THANH TÀI KHOẢN và CÀI ĐẶT Ở GÓC TRÊN BÊN PHẢI (DESKTOP) */}
        <div className="hidden md:flex items-center justify-end gap-2.5 mb-6">
          {user ? (
            <div className="flex items-center gap-3.5 bg-white border border-slate-200 rounded-2xl p-1.5 pl-3 shadow-xs">
              <button
                onClick={() => setActiveTab('settings')}
                title="Mở Tài khoản và Cài đặt"
                className="flex items-center gap-2.5 text-left hover:opacity-85 transition cursor-pointer"
              >
                <div className="text-right">
                  <p className="text-base font-bold text-slate-900 leading-tight">{syncedName || user.displayName}</p>
                  <p className="text-xs text-emerald-600 font-semibold flex items-center justify-end gap-1">
                    <CheckCircle2 size={10} /> Tài khoản và Cài đặt
                  </p>
                </div>
                <img src={customAvatar || user.photoURL} alt="avatar" className="w-12 h-12 rounded-xl border border-emerald-300 object-cover" />
              </button>
              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('settings')}
                className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <Settings size={14} /> Cài đặt
              </button>
              <button
                onClick={handleLogin}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
              >
                <LogIn size={14} /> Đăng nhập Google
              </button>
            </div>
          )}
        </div>

        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* ==================== GIAO DIỆN TRANG CHỦ MOBILE HIỆN ĐẠI ==================== */}
            <div className="md:hidden space-y-5">
              {/* 1. Thanh trạng thái Lab tối giản (không lặp lại nút tìm kiếm đã có trên Header) */}
              <div className="flex items-center justify-between px-0.5">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block">Không gian làm việc</span>
                  <strong className="text-sm font-extrabold text-slate-900">
                    {user ? `Xin chào, ${(user.displayName || 'bạn').split(' ').pop()}` : 'Trợ lý phòng thí nghiệm'}
                  </strong>
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50/90 border border-emerald-200/80">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-bold text-emerald-800">Lab Mode</span>
                </div>
              </div>

              {/* 2. Hero Feature Banner Carousel — Vuốt ngang bằng ngón tay (snap-x) */}
              <div className="space-y-2.5">
                {(() => {
                  const slides = [
                    {
                      badge: 'AI SOP Builder',
                      title: 'Biến ghi chú và PDF thành Quy trình!',
                      desc: 'AI tự động tách các bước thao tác, thời gian ủ và danh mục hóa chất.',
                      action: () => setActiveTab('protocols'),
                      icon: FileText,
                      gradient: 'from-emerald-600 via-teal-600 to-cyan-700',
                    },
                    {
                      badge: 'Đồng bộ Cloud',
                      title: 'Phiên bản Web và Mobile liền mạch',
                      desc: 'Toàn bộ quy trình, sơ đồ khay và sổ tay tự động đồng bộ.',
                      action: () => setActiveTab('all_tools'),
                      icon: LayoutGrid,
                      gradient: 'from-teal-700 via-emerald-700 to-slate-800',
                    },
                    {
                      badge: 'AI Vision',
                      title: 'Đếm khuẩn lạc và Đọc bản Gel AI',
                      desc: 'Chụp ảnh đĩa Petri hoặc điện di để phân tích tự động.',
                      action: () => setActiveTab('colony'),
                      icon: Camera,
                      gradient: 'from-cyan-700 via-teal-600 to-emerald-600',
                    },
                  ];

                  const handleHeroScroll = (e) => {
                    const el = e.currentTarget;
                    const slideW = el.clientWidth || 1;
                    const idx = Math.round(el.scrollLeft / slideW);
                    if (idx !== heroSlide && idx >= 0 && idx < slides.length) {
                      setHeroSlide(idx);
                    }
                  };

                  const goToSlide = (idx) => {
                    setHeroSlide(idx);
                    if (heroScrollRef.current) {
                      heroScrollRef.current.scrollTo({
                        left: idx * heroScrollRef.current.clientWidth,
                        behavior: 'smooth',
                      });
                    }
                  };

                  return (
                    <>
                      <div
                        ref={heroScrollRef}
                        onScroll={handleHeroScroll}
                        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      >
                        {slides.map((cur, idx) => {
                          const SlideIcon = cur.icon;
                          return (
                            <div
                              key={idx}
                              onClick={cur.action}
                              className="w-full shrink-0 snap-center overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-sm p-3.5 flex items-center gap-3.5 active:scale-[0.99] transition cursor-pointer"
                            >
                              <div className={`w-24 h-20 rounded-2xl bg-gradient-to-br ${cur.gradient} text-white flex flex-col items-center justify-center shrink-0 shadow-inner relative`}>
                                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-white/20 backdrop-blur-xs text-[9px] font-extrabold tracking-wide">
                                  {cur.badge}
                                </span>
                                <SlideIcon size={26} className="mt-2 opacity-95" />
                              </div>
                              <div className="flex-1 min-w-0 pr-1">
                                <h3 className="font-extrabold text-sm text-slate-900 leading-snug">{cur.title}</h3>
                                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{cur.desc}</p>
                              </div>
                              <span className="text-slate-400 font-bold text-base shrink-0">›</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Dấu chấm chỉ báo đồng bộ khi vuốt */}
                      <div className="flex items-center justify-center gap-1.5">
                        {slides.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => goToSlide(idx)}
                            aria-label={`Thẻ ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all ${
                              heroSlide === idx ? 'w-5 bg-emerald-600' : 'w-1.5 bg-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* 3. Khu vực Công cụ thường dùng (Vuốt ngang thẻ lớn bo tròn) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-0.5">
                  <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">Công cụ Lab</h2>
                  <button
                    onClick={() => setActiveTab('all_tools')}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5"
                  >
                    Tất cả ({toolItemsOnly.length}) <span className="text-sm">›</span>
                  </button>
                </div>

                <div className="flex gap-3 overflow-x-auto pb-1.5 -mx-1 px-1">
                  {[
                    { id: 'neubauer', label: 'Buồng đếm', bg: 'bg-lime-50/80 border-lime-200/90 text-lime-800', iconCls: 'text-lime-700' },
                    { id: 'qpcr', label: 'Master Mix', bg: 'bg-emerald-50/80 border-emerald-200/90 text-emerald-900', iconCls: 'text-emerald-700' },
                    { id: 'nanodrop', label: 'NanoDrop', bg: 'bg-teal-50/80 border-teal-200/90 text-teal-900', iconCls: 'text-teal-700' },
                    { id: 'gel', label: 'Gel / Blot', bg: 'bg-cyan-50/80 border-cyan-200/90 text-cyan-900', iconCls: 'text-cyan-700' },
                    { id: 'dilution', label: 'Pha loãng', bg: 'bg-sky-50/80 border-sky-200/90 text-sky-900', iconCls: 'text-sky-700' },
                    { id: 'colony', label: 'Khuẩn lạc AI', bg: 'bg-amber-50/80 border-amber-200/90 text-amber-900', iconCls: 'text-amber-700' },
                  ].map(card => {
                    const toolObj = tools.find(t => t.id === card.id);
                    if (!toolObj) return null;
                    const Icon = toolObj.icon;
                    return (
                      <button
                        key={card.id}
                        onClick={() => setActiveTab(card.id)}
                        className={`min-w-[138px] p-4 rounded-3xl border ${card.bg} shadow-2xs text-left flex flex-col justify-between gap-4 shrink-0 active:scale-95 transition`}
                      >
                        <div className={`w-10 h-10 rounded-2xl bg-white/90 border border-white shadow-2xs flex items-center justify-center ${card.iconCls}`}>
                          <Icon size={21} />
                        </div>
                        <strong className="text-[13px] font-extrabold text-slate-900 block leading-tight">
                          {card.label}
                        </strong>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Khu vực Quy trình (Thẻ kẹp hồ sơ Lab Folder đặc trưng ZoLab) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-0.5">
                  <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">Quy trình (SOPs)</h2>
                  <button
                    onClick={() => setActiveTab('protocols')}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5"
                  >
                    Mở sổ quy trình <span className="text-sm">›</span>
                  </button>
                </div>

                {/* Thiết kế thẻ Folder 2 lớp độc quyền tông Emerald - Teal */}
                <div
                  onClick={() => setActiveTab('protocols')}
                  className="pt-3 cursor-pointer active:scale-[0.99] transition"
                >
                  <div className="relative">
                    {/* Tai kẹp hồ sơ (Folder Tab) phía trên bên trái */}
                    <div className="w-36 h-4 rounded-t-2xl bg-emerald-700 ml-0.5" />
                    {/* Thân thẻ hồ sơ chính */}
                    <div className="-mt-1 rounded-3xl rounded-tl-none bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 text-white p-5 shadow-md border border-emerald-500/40 flex flex-col justify-between min-h-[148px]">
                      {recentProtocols.length > 0 ? (
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                                <FileText size={18} />
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-extrabold text-base truncate">{recentProtocols[0].title}</h3>
                                <p className="text-[11px] text-emerald-100 truncate">
                                  {recentProtocols[0].description || 'Quy trình thực hành chuẩn phòng Lab'}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-4 mt-2 border-t border-white/15 text-xs">
                            <span className="font-semibold text-emerald-100">
                              {(recentProtocols[0].steps || []).filter(s => s.kind !== 'group').length} bước thao tác
                            </span>
                            <span className="px-3 py-1 rounded-full bg-white text-emerald-800 font-extrabold text-[11px] shadow-xs">
                              Chạy quy trình →
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                              <FileText size={20} />
                            </div>
                            <div>
                              <h3 className="font-extrabold text-base">Quy trình tách chiết và PCR</h3>
                              <p className="text-xs text-emerald-100 mt-0.5">
                                Tạo quy trình từng bước kèm đồng hồ đếm ngược trực tiếp
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-4 mt-2 border-t border-white/15 text-xs">
                            <span className="text-emerald-100 font-medium">0 quy trình đang mở</span>
                            <span className="px-3 py-1 rounded-full bg-white text-emerald-800 font-extrabold text-[11px] shadow-xs">
                              + Tạo hoặc dùng mẫu
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================== GIAO DIỆN TRANG CHỦ DESKTOP (GIỮ NGUYÊN) ==================== */}
            <div className="hidden md:block">
              <h2 className="text-2xl font-bold text-slate-900">Bảng điều khiển phòng Lab</h2>
              <p className="text-sm text-slate-500 mt-1">Di chuột vào từng công cụ để xem trước giao diện bên trong hoặc bấm để mở.</p>
            </div>

            {/* Lưới công cụ chỉ hiện trên Desktop (trên Mobile đã có mục Công cụ Lab và Kho công cụ riêng) */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...filteredMobileTools]
                        .sort((a, b) => (toolUsage[b.id] || 0) - (toolUsage[a.id] || 0))
                        .slice(0, 6)
                        .map((t, index) => {
                const Icon = t.icon;
                const isFirstRow = index < 3;

                return (
                  <div onMouseEnter={(e) => {
                              const p = e.currentTarget.querySelector('.zolab-hover-preview');
                              if (!p) return;
                              const r = e.currentTarget.getBoundingClientRect();
                              const spaceBelow = window.innerHeight - r.bottom;
                              const spaceAbove = r.top;
                              const arrow = p.querySelector('.zolab-preview-arrow');
                                if (window.innerWidth < 768) {
                                  const pw = Math.min(310, window.innerWidth - 24);
                                  const cardCenter = r.left + r.width / 2;
                                  let idealLeft = cardCenter - pw / 2;
                                  idealLeft = Math.max(12, Math.min(idealLeft, window.innerWidth - pw - 12));
                                  const offsetFromCard = idealLeft - r.left;
                                  p.style.left = offsetFromCard + 'px';
                                  p.style.right = 'auto';
                                  p.style.transform = 'none';
                                  if (arrow) {
                                    const arrowPos = Math.max(20, Math.min(pw - 20, cardCenter - idealLeft));
                                    arrow.style.left = arrowPos + 'px';
                                  }
                                } else {
                                  p.style.left = '';
                                  p.style.right = '';
                                  p.style.transform = '';
                                  if (arrow) arrow.style.left = '';
                                }
                              if (spaceBelow < 320 && spaceAbove > spaceBelow) {
                                p.style.top = 'auto';
                                p.style.bottom = 'calc(100% + 10px)';
                                if (arrow) {
                                  arrow.style.top = 'auto';
                                  arrow.style.bottom = '-6px';
                                  arrow.style.borderTopWidth = '0px';
                                  arrow.style.borderLeftWidth = '0px';
                                  arrow.style.borderBottomWidth = '1px';
                                  arrow.style.borderRightWidth = '1px';
                                }
                              } else {
                                p.style.bottom = 'auto';
                                p.style.top = 'calc(100% + 10px)';
                                if (arrow) {
                                  arrow.style.bottom = 'auto';
                                  arrow.style.top = '-6px';
                                  arrow.style.borderBottomWidth = '0px';
                                  arrow.style.borderRightWidth = '0px';
                                  arrow.style.borderTopWidth = '1px';
                                  arrow.style.borderLeftWidth = '1px';
                                }
                              }
                            }} key={t.id} className="relative group">
                    <button
                      onClick={() => setActiveTab(t.id)}
                      className="w-full h-full p-5 rounded-2xl border border-slate-200 text-left transition-all duration-200 hover:shadow-md hover:border-emerald-300 bg-white flex flex-col gap-3"
                    >
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${t.color}`}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                          {t.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{t.desc}</p>
                      </div>
                    </button>

                    {/* Thẻ Hover Preview trên Desktop */}
                    <div
                      className={`zolab-hover-preview pointer-events-none opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-200 ease-out absolute z-30 left-1/2 -translate-x-1/2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 ${
                        'top-[calc(100%+10px)]'
                      }`}
                    >
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 mb-2.5 overflow-hidden">
                        <ToolPreviewMockup id={t.id} />
                      </div>
                      <div className="px-1">
                        <h4 className="font-bold text-sm text-slate-900">{t.name}</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">{t.detail || t.desc}</p>
                      </div>
                      <div
                        className={`w-3 h-3 bg-white border-slate-200 zolab-preview-arrow rotate-45 absolute left-1/2 -translate-x-1/2 ${
                          isFirstRow
                            ? '-top-1.5 border-l border-t'
                            : '-bottom-1.5 border-r border-b'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
                    <div className="col-span-full flex justify-center pt-2">
                      <button
                        onClick={() => setActiveTab('all_tools')}
                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Xem tất cả công cụ →
                      </button>
                    </div>
            </div>
          </div>
        )}

        {activeTab === 'nanodrop' && <NanoDropTool />}
        {activeTab === 'qpcr' && <QpcrTool />}
        {activeTab === 'plate' && <PlateLabellingWorkspace user={user} />}
        {activeTab === 'curve' && <CalibrationCurveWorkspace user={user} />}
        {activeTab === 'gel' && <GelLadderWorkspace user={user} />}
        {activeTab === 'buffer' && <BufferRecipeWorkspace user={user} />}
        {activeTab === 'blood' && <BloodCellWorkspace user={user} />}
        {activeTab === 'culture' && <CellCultureWorkspace user={user} />}
        {activeTab === 'neubauer' && <NeubauerWorkspace user={user} />}
        {activeTab === 'colony' && <ColonyWorkspace user={user} />}
        {activeTab === 'measurer' && <ImageMeasurerWorkspace user={user} />}
        {activeTab === 'molarity' && <MolarityWorkspace user={user} />}
        {activeTab === 'dilution' && <DilutionWorkspace user={user} />}
        {activeTab === 'counter' && <MultiCounterWorkspace user={user} />}
        {activeTab === 'timer' && <><MultiTimerWorkspace /><div className="max-w-3xl mx-auto px-4 pb-24"><ZolabAlarmPicker /></div></>}
        {activeTab === 'calendar' && <LabCalendarWorkspace user={user} />}
        {activeTab === 'protocols' && <ProtocolsWorkspace user={user} />}
        {activeTab === 'notes' && <LabNotesWorkspace user={user} />}
	{activeTab === 'converter' && <UnitConverterWorkspace />}
     {activeTab === 'equation' && <CustomEquationWorkspace />}
{/* TRANG TAB KHO CÔNG CỤ ĐỘC LẬP */}
        {activeTab === 'all_tools' && (
          <div className="space-y-4 mt-2 pb-12">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Kho công cụ ZoLab</h2>
              <p className="text-xs text-slate-500 mt-0.5">Chọn nhanh theo nhóm chuyên môn hoặc tìm kiếm trực tiếp</p>
            </div>

            {/* Thanh tìm kiếm */}
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                value={mobileSearch}
                onChange={e => setMobileSearch(e.target.value)}
                placeholder="Tìm PCR, NanoDrop, pha loãng, axit amin..."
                className="w-full pl-9 pr-8 py-2.5 border border-slate-200 rounded-2xl text-xs bg-white outline-none focus:border-emerald-500 shadow-2xs"
              />
              {mobileSearch && (
                <button
                  onClick={() => setMobileSearch('')}
                  className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-700 font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Dải 5 thẻ lọc phân nhóm gọn gàng */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: `Tất cả (${toolItemsOnly.length})` },
                { id: 'bio', label: 'SH Phân tử và Tế bào' },
                { id: 'chem', label: 'Hóa chất và Tính toán' },
                { id: 'ops', label: 'Đếm, Giờ và Sổ tay' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setMobileToolFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                    mobileToolFilter === tab.id
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Danh sách công cụ phân nhóm */}
            <div className="space-y-5">
              {[
                { cat: 'bio', title: 'Sinh học phân tử', ids: ['nanodrop', 'qpcr', 'plate', 'curve', 'gel'] },
                { cat: 'bio', title: 'Tế bào và Phân tích hình ảnh', ids: ['blood', 'culture', 'neubauer', 'colony', 'measurer'] },
                { cat: 'chem', title: 'Pha chế dung dịch và Tính toán', ids: ['buffer', 'molarity', 'dilution', 'converter', 'equation'] },
                { cat: 'ops', title: 'Bộ đếm, Đồng hồ và Quản lý Lab', ids: ['counter', 'timer', 'calendar', 'protocols', 'notes'] },
              ]
                .filter(sec => mobileToolFilter === 'all' || sec.cat === mobileToolFilter)
                .map(sec => {
                  const items = sec.ids
                    .map(id => tools.find(t => t.id === id))
                    .filter(Boolean)
                    .filter(t =>
                      !mobileSearch.trim() ||
                      t.name.toLowerCase().includes(mobileSearch.toLowerCase()) ||
                      t.desc.toLowerCase().includes(mobileSearch.toLowerCase())
                    );

                  if (items.length === 0) return null;

                  const aiIds = ['colony', 'gel', 'protocols'];
                  const cloudIds = ['plate', 'curve', 'calendar', 'protocols', 'notes'];

                  return (
                    <div key={sec.title} className="space-y-2.5">
                      <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 px-1">
                        {sec.title}
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {items.map(t => {
                          const Icon = t.icon;
                          const hasAi = aiIds.includes(t.id);
                          const hasCloud = cloudIds.includes(t.id);

                          return (
                            <button
                              key={t.id}
                              onClick={() => {
                                setActiveTab(t.id);
                                setMobileSearch('');
                              }}
                              className="p-3.5 rounded-2xl border border-slate-200/90 bg-white hover:border-emerald-400 shadow-2xs text-left flex flex-col justify-between gap-2.5 transition active:scale-[0.98] group relative hover:z-30" onMouseEnter={(e) => {
                                const p = e.currentTarget.querySelector('.zolab-hover-preview');
                                if (!p) return;
                                const r = e.currentTarget.getBoundingClientRect();
                                const spaceBelow = window.innerHeight - r.bottom;
                                const spaceAbove = r.top;
                                const arrow = p.querySelector('.zolab-preview-arrow');
                                if (window.innerWidth < 768) {
                                  const pw = Math.min(310, window.innerWidth - 24);
                                  const cardCenter = r.left + r.width / 2;
                                  let idealLeft = cardCenter - pw / 2;
                                  idealLeft = Math.max(12, Math.min(idealLeft, window.innerWidth - pw - 12));
                                  const offsetFromCard = idealLeft - r.left;
                                  p.style.left = offsetFromCard + 'px';
                                  p.style.right = 'auto';
                                  p.style.transform = 'none';
                                  if (arrow) {
                                    const arrowPos = Math.max(20, Math.min(pw - 20, cardCenter - idealLeft));
                                    arrow.style.left = arrowPos + 'px';
                                  }
                                } else {
                                  p.style.left = '';
                                  p.style.right = '';
                                  p.style.transform = '';
                                  if (arrow) arrow.style.left = '';
                                }
                                if (spaceBelow < 320 && spaceAbove > spaceBelow) {
                                  p.style.top = 'auto';
                                  p.style.bottom = 'calc(100% + 10px)';
                                  if (arrow) {
                                    arrow.style.top = 'auto';
                                    arrow.style.bottom = '-6px';
                                    arrow.style.borderTopWidth = '0px';
                                    arrow.style.borderLeftWidth = '0px';
                                    arrow.style.borderBottomWidth = '1px';
                                    arrow.style.borderRightWidth = '1px';
                                  }
                                } else {
                                  p.style.bottom = 'auto';
                                  p.style.top = 'calc(100% + 10px)';
                                  if (arrow) {
                                    arrow.style.bottom = 'auto';
                                    arrow.style.top = '-6px';
                                    arrow.style.borderBottomWidth = '0px';
                                    arrow.style.borderRightWidth = '0px';
                                    arrow.style.borderTopWidth = '1px';
                                    arrow.style.borderLeftWidth = '1px';
                                  }
                                }
                              }}>
                                                        {/* Thẻ Hover Preview trên Desktop */}
                    <div
                      className={`zolab-hover-preview pointer-events-none opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-200 ease-out absolute z-30 left-1/2 -translate-x-1/2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 ${
                        'top-[calc(100%+10px)]'
                      }`}
                    >
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 mb-2.5 overflow-hidden">
                        <ToolPreviewMockup id={t.id} />
                      </div>
                      <div className="px-1">
                        <h4 className="font-bold text-sm text-slate-900">{t.name}</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">{t.detail || t.desc}</p>
                      </div>
                      <div
                        className={`w-3 h-3 bg-white border-slate-200 zolab-preview-arrow rotate-45 absolute left-1/2 -translate-x-1/2 ${
                          false
                            ? '-top-1.5 border-l border-t'
                            : '-bottom-1.5 border-r border-b'
                        }`}
                      />
                    </div>
                                                        
                              <div className="flex items-start justify-between gap-1">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${t.color}`}>
                                  <Icon size={18} />
                                </div>
                                {hasAi ? (
                                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[9px] font-extrabold tracking-wide">
                                    AI
                                  </span>
                                ) : hasCloud ? (
                                  <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[9px] font-bold">
                                    Cloud
                                  </span>
                                ) : null}
                              </div>

                              <div>
                                <strong className="text-xs text-slate-900 block leading-snug">{t.name}</strong>
                                <span className="text-[10px] text-slate-500 block mt-0.5 line-clamp-2">{t.desc}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* TRANG CÀI ĐẶT và TÀI KHOẢN */}
        {activeTab === 'settings' && (
          <MobileSettingsWorkspace user={user} handleLogin={handleLogin} handleLogout={handleLogout} />
        )}
      </main>

      {/* THANH ĐIỀU HƯỚNG ĐÁY DẠNG VIÊN THUỐC NỔI (FLOATING PILL BAR) TRÊN ĐIỆN THOẠI */}
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-30 bg-white/90 backdrop-blur-md border border-slate-200/90 rounded-3xl px-2 py-1.5 flex items-center justify-around shadow-[0_8px_28px_rgba(15,23,42,0.10)]">
        {[
          { id: 'home', label: 'Trang chủ', icon: Home },
          { id: 'protocols', label: 'Quy trình', icon: FileText },
          { id: 'all_tools', label: 'Công cụ', icon: LayoutGrid },
          { id: 'timer', label: 'Đồng hồ', icon: Timer },
          { id: 'settings', label: 'Cài đặt', icon: Settings },
        ].map(nav => {
          const Icon = nav.icon;
          const isCurrent = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              onClick={() => setActiveTab(nav.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3.5 rounded-2xl transition-all ${
                isCurrent
                  ? 'bg-emerald-600 text-white font-bold shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon size={18} className={isCurrent ? 'text-white' : 'text-slate-400'} />
              <span className="text-[10px] mt-0.5">{nav.label}</span>
            </button>
          );
        })}
      </nav>

      {/* LINH VẬT CÁO GÓP Ý và HƯỚNG DẪN */}
      <FoxFeedbackWidget activeTab={activeTab} tools={tools} user={user} />
          <MiniCalculatorWidget />
    </div>
  );
}

/* ==================== 0. PHA MẪU DNA/RNA TỪ NANODROP ==================== */
function NanoDropTool() {
  const [mode, setMode] = useState("RNA"); // RNA | DNA
  const [targetNg, setTargetNg] = useState(500);
  const [maxVol, setMaxVol] = useState(8);
  const [samples, setSamples] = useState([
    { id: 1, name: "Mẫu 1", conc: 145.6, done: false },
    { id: 2, name: "Mẫu 2", conc: 82.4, done: false },
    { id: 3, name: "Mẫu 3", conc: 54.0, done: false },
  ]);

  const updateSample = (id, key, val) => setSamples((prev) => prev.map((s) => (s.id === id ? { ...s, [key]: val } : s)));
  const addSample = () => setSamples((prev) => [...prev, { id: Date.now(), name: "Mẫu " + (prev.length + 1), conc: "", done: false }]);
  const removeSample = (id) => setSamples((prev) => prev.filter((s) => s.id !== id));

  const tNg = parseFloat(targetNg) || 0;
  const mVol = parseFloat(maxVol) || 0;

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <div className="text-base font-bold text-slate-900 dark:text-white">
          Chuẩn hóa mẫu DNA / RNA từ NanoDrop
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
          {["RNA", "DNA"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={"px-5 py-1.5 rounded-xl text-xs font-bold transition " + (mode === m ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm" : "text-slate-500")}
            >
              {m}
            </button>
          ))}
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-500">Tổng lượng {mode} đầu vào cần lấy (ng)</span>
          <input type="number" inputMode="decimal" value={targetNg} onChange={(e) => setTargetNg(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-bold text-slate-900 dark:text-white" />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-500">Thể tích khuôn mẫu + H₂O tối đa (µL)</span>
          <input type="number" inputMode="decimal" value={maxVol} onChange={(e) => setMaxVol(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-bold text-slate-900 dark:text-white" />
        </label>
      </div>

      <div className="space-y-2.5">
        {samples.map((s) => {
          const c = parseFloat(s.conc) || 0;
          const vSample = c > 0 ? tNg / c : 0;
          const vWater = c > 0 ? Math.max(0, mVol - vSample) : 0;
          const over = c > 0 && vSample > mVol;
          return (
            <div key={s.id} className={"rounded-2xl border p-3.5 space-y-2.5 shadow-sm transition " + (over ? "bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900" : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800")}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateSample(s.id, "done", !s.done)}
                  className={"w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs shrink-0 transition " + (s.done ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 bg-white dark:bg-slate-800")}
                >
                  {s.done ? "✓" : ""}
                </button>
                <input
                  type="text"
                  value={s.name}
                  onChange={(e) => updateSample(s.id, "name", e.target.value)}
                  placeholder="Tên / Ký hiệu mẫu..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => removeSample(s.id)}
                  className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 border border-rose-200/70 dark:border-rose-900 flex items-center justify-center shrink-0"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">Nồng độ (ng/µL)</span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={s.conc}
                  onChange={(e) => updateSample(s.id, "conc", e.target.value)}
                  placeholder="0"
                  className="w-28 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-right text-base font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 p-2.5">
                  <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">Hút mẫu</div>
                  <div className="text-lg font-bold text-emerald-800 dark:text-emerald-200">{c > 0 ? vSample.toFixed(2) + " µL" : "—"}</div>
                  {over && <div className="text-[11px] font-semibold text-rose-600 whitespace-nowrap">⚠ Vượt {mVol} µL</div>}
                </div>
                <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/30 p-2.5">
                  <div className="text-[11px] font-medium text-sky-700 dark:text-sky-300">Thêm H₂O</div>
                  <div className="text-lg font-bold text-sky-800 dark:text-sky-200">{c > 0 ? vWater.toFixed(2) + " µL" : "—"}</div>
                </div>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={addSample}
          className="w-full py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-bold shadow-sm transition"
        >
          + Thêm mẫu đo
        </button>

        <div className="text-xs text-slate-500 text-center pt-1">
          Công thức: <span className="font-mono">V_mẫu = Lượng cần lấy (ng) / Nồng độ (ng/µL)</span>
        </div>
      </div>
    </div>
  );
}

/* ==================== 1. MASTER MIX PCR / qPCR ==================== */
function QpcrTool() {
  const [numRxn, setNumRxn] = useState(10);
  const [overage, setOverage] = useState(10);
  const [templateVol, setTemplateVol] = useState(2);
  const [copied, setCopied] = useState(false);
  const [reagents, setReagents] = useState([
    { id: 1, name: "2X SYBR Green Master Mix", vol: 10, checked: false },
    { id: 2, name: "Mồi xuôi (Forward Primer)", vol: 0.8, checked: false },
    { id: 3, name: "Mồi ngược (Reverse Primer)", vol: 0.8, checked: false },
    { id: 4, name: "Nước không nuclease (H₂O)", vol: 6.4, checked: false },
  ]);

  const factor = (Number(numRxn) || 0) * (1 + (Number(overage) || 0) / 100);
  const oneRxnVol = reagents.reduce((s, r) => s + (parseFloat(r.vol) || 0), 0) + (parseFloat(templateVol) || 0);
  const totalMixVol = reagents.reduce((s, r) => s + (parseFloat(r.vol) || 0), 0) * factor;
  const checkedCount = reagents.filter((r) => r.checked).length;

  const updateReagent = (id, key, val) => setReagents((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: val } : r)));
  const addReagent = () => setReagents((prev) => [...prev, { id: Date.now(), name: "Hóa chất mới", vol: 1, checked: false }]);
  const removeReagent = (id) => setReagents((prev) => prev.filter((r) => r.id !== id));

  const copyTable = () => {
    const lines = [
      `Master Mix PCR (${numRxn} phản ứng + ${overage}% bù = ${factor.toFixed(2)}x)`,
      ...reagents.map((r) => `- ${r.name}: ${((parseFloat(r.vol) || 0) * factor).toFixed(2)} µL (${r.vol} µL/pư)`),
      `Tổng thể tích 1 phản ứng: ${oneRxnVol.toFixed(1)} µL (Khuôn mẫu: ${templateVol} µL)`,
    ];
    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      {/* Khối thiết lập */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Dna size={18} className="text-emerald-600" />
            <span>Master Mix PCR</span>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Đã hút: {checkedCount}/{reagents.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-500">Số phản ứng (mẫu)</span>
            <input type="number" inputMode="decimal" value={numRxn} onChange={(e) => setNumRxn(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-bold text-slate-900 dark:text-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-500">Bù hao hụt (%)</span>
            <input type="number" inputMode="decimal" value={overage} onChange={(e) => setOverage(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-bold text-slate-900 dark:text-white" />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-500">Thể tích khuôn mẫu DNA/RNA/cDNA mỗi phản ứng (µL)</span>
          <input type="number" inputMode="decimal" value={templateVol} onChange={(e) => setTemplateVol(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-bold text-slate-900 dark:text-white" />
        </label>
      </div>

      {/* Khối nhập hóa chất dạng thẻ dọc */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Thành phần hóa chất</span>
          {checkedCount > 0 && (
            <button type="button" onClick={() => setReagents((prev) => prev.map((r) => ({ ...r, checked: false })))} className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1">
              <RotateCcw size={12} /> Bỏ tích
            </button>
          )}
        </div>

        {reagents.map((r) => (
          <div key={r.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={r.name}
                onChange={(e) => updateReagent(r.id, "name", e.target.value)}
                placeholder="Tên hóa chất..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => removeReagent(r.id)}
                className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 border border-rose-200/70 dark:border-rose-900 flex items-center justify-center shrink-0"
                title="Xóa"
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">Thể tích / 1 phản ứng (µL)</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                value={r.vol}
                onChange={(e) => updateReagent(r.id, "vol", e.target.value)}
                className="w-28 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-right text-base font-bold text-slate-900 dark:text-white"
              />
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addReagent}
          className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
        >
          + Thêm hóa chất
        </button>
      </div>

      {/* Khối tổng hợp và Bảng hút mẫu */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900 p-3.5">
          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Tổng Master Mix</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{totalMixVol.toFixed(1)} µL</div>
        </div>
        <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900 p-3.5">
          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Hệ số nhân</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{factor.toFixed(2)}×</div>
        </div>
      </div>

      <div className="rounded-3xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/70 p-4 space-y-3">
        <div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">Checklist hút mẫu</div>
          <div className="text-xs text-slate-500">{numRxn} phản ứng · +{overage}% bù hao hụt · {oneRxnVol.toFixed(1)} µL / pư</div>
        </div>

        <div className="divide-y divide-emerald-200/60 dark:divide-emerald-900/50">
          {reagents.map((r) => {
            const total = (parseFloat(r.vol) || 0) * factor;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => updateReagent(r.id, "checked", !r.checked)}
                className="w-full py-3 flex items-center gap-3 text-left"
              >
                <span className={"w-6 h-6 rounded-lg border-2 flex items-center justify-center text-xs shrink-0 transition " + (r.checked ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 bg-white dark:bg-slate-800")}>
                  {r.checked ? "✓" : ""}
                </span>
                <div className="flex-1 min-w-0">
                  <div className={"text-sm font-semibold text-slate-900 dark:text-white break-words " + (r.checked ? "line-through opacity-50" : "")}>{r.name}</div>
                  <div className="text-xs text-slate-500">{r.vol} µL / phản ứng</div>
                </div>
                <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                  {total.toFixed(2)} µL
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={copyTable}
          className="w-full py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white active:scale-[0.99] transition"
        >
          {copied ? "✓ Đã sao chép bảng hút mẫu" : "Sao chép bảng"}
        </button>
      </div>
    </div>
  );
}

/* ==================== TRẠM SƠ ĐỒ KHAY GIẾNG và TRỢ LÝ PIPET (PLATE STUDIO) ==================== */
function PlateLabellingWorkspace({ user }) {
  const formats = {
    6: { label: "6 giếng", rows: ["A", "B"], cols: [1, 2, 3] },
    24: { label: "24 giếng", rows: ["A", "B", "C", "D"], cols: [1, 2, 3, 4, 5, 6] },
    96: { label: "96 giếng", rows: ["A", "B", "C", "D", "E", "F", "G", "H"], cols: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  };
  const colors = [
    { id: "sample", label: "Mẫu", bg: "#059669" },
    { id: "ctrl", label: "Đối chứng", bg: "#2563eb" },
    { id: "std", label: "Chuẩn", bg: "#d97706" },
    { id: "blank", label: "Trắng", bg: "#64748b" },
    { id: "neg", label: "Âm tính", bg: "#e11d48" },
  ];

  const [size, setSize] = useState(24);
  const [selectedWell, setSelectedWell] = useState("A1");
  const [wells, setWells] = useState(() => {
    try { return JSON.parse(localStorage.getItem("zolab_plate_wells") || "{}"); }
    catch (e) { return {}; }
  });
  const [labelInput, setLabelInput] = useState("");
  const [activeColor, setActiveColor] = useState("#059669");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try { localStorage.setItem("zolab_plate_wells", JSON.stringify(wells)); } catch (e) {}
  }, [wells]);

  const fmt = formats[size];

  const selectWell = (key) => {
    setSelectedWell(key);
    const cur = wells[key];
    setLabelInput(cur?.label || "");
    if (cur?.color) setActiveColor(cur.color);
  };

  const applyToWell = () => {
    if (!selectedWell) return;
    setWells((prev) => ({
      ...prev,
      [selectedWell]: { label: labelInput.trim() || selectedWell, color: activeColor },
    }));
  };

  const clearWell = () => {
    setWells((prev) => {
      const next = { ...prev };
      delete next[selectedWell];
      return next;
    });
    setLabelInput("");
  };

  const clearAll = () => {
    if (Object.keys(wells).length === 0) return;
    setWells({});
    setLabelInput("");
  };

  const exportCsv = () => {
    const lines = ["Vị trí,Nhãn mẫu"];
    fmt.rows.forEach((r) => {
      fmt.cols.forEach((c) => {
        const k = r + c;
        if (wells[k]?.label) lines.push(k + "," + wells[k].label);
      });
    });
    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
          {[6, 24, 96].map((n) => {
            const active = size === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setSize(n)}
                className={"flex-1 py-2 rounded-xl text-xs font-semibold transition " + (active ? "text-white shadow-sm" : "text-slate-600 dark:text-slate-300")}
                style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
              >
                {formats[n].label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="px-3 py-2.5 rounded-2xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shrink-0"
        >
          {copied ? "✓ Đã chép" : "Chép CSV"}
        </button>
      </div>

      {/* Lưới khay giếng cuộn ngang mượt */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 shadow-sm overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="flex items-center gap-1 mb-1 pl-6">
            {fmt.cols.map((c) => (
              <div key={c} className={"text-center text-[10px] font-bold text-slate-400 shrink-0 " + (size === 96 ? "w-7" : "w-11")}>
                {c}
              </div>
            ))}
          </div>
          {fmt.rows.map((r) => (
            <div key={r} className="flex items-center gap-1 mb-1">
              <div className="w-5 text-center text-[10px] font-bold text-slate-400 shrink-0">{r}</div>
              {fmt.cols.map((c) => {
                const k = r + c;
                const w = wells[k];
                const isSel = selectedWell === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => selectWell(k)}
                    className={
                      "rounded-full border flex items-center justify-center text-[9px] font-bold shrink-0 transition " +
                      (size === 96 ? "w-7 h-7" : "w-11 h-11") + " " +
                      (isSel ? "ring-2 ring-slate-900 dark:ring-white ring-offset-1" : "")
                    }
                    style={{
                      backgroundColor: w ? w.color : "transparent",
                      borderColor: w ? "transparent" : "#cbd5e1",
                      color: w ? "#fff" : "#64748b",
                    }}
                    title={k + (w ? ": " + w.label : "")}
                  >
                    {w ? (w.label || k).slice(0, size === 96 ? 2 : 4) : k}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Trình gán nhãn cho giếng đang chọn */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold text-slate-900 dark:text-white">Giếng {selectedWell}</div>
          <button type="button" onClick={clearAll} className="text-xs font-semibold text-rose-500">Xóa toàn khay</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {colors.map((cl) => (
            <button
              key={cl.id}
              type="button"
              onClick={() => setActiveColor(cl.bg)}
              className={"px-3 py-1.5 rounded-full text-xs font-semibold text-white transition " + (activeColor === cl.bg ? "ring-2 ring-offset-1 ring-slate-400" : "opacity-75")}
              style={{ backgroundColor: cl.bg }}
            >
              {cl.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={labelInput}
            onChange={(e) => setLabelInput(e.target.value)}
            placeholder="Nhập nhãn mẫu (vd: S1, NC, PC...)"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
          />
          <button
            type="button"
            onClick={applyToWell}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white shrink-0"
            style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
          >
            Gán
          </button>
          <button
            type="button"
            onClick={clearWell}
            className="px-3 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0"
          >
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== TRẠM DỰNG ĐƯỜNG CHUẨN và NỘI SUY NỒNG ĐỘ (CALIBRATION STUDIO) ==================== */
function CalibrationCurveWorkspace({ user }) {
  const presets = {
    protein: {
      title: 'Đường chuẩn Protein (Bradford / BCA)',
      model: 'linear',
      xLabel: 'Nồng độ BSA (µg/mL)',
      yLabel: 'Độ hấp thụ OD 595nm',
      forceOrigin: false,
      logAxis: false,
      standards: [
        { id: 1, x: '0', y: '0.021' },
        { id: 2, x: '25', y: '0.184' },
        { id: 3, x: '50', y: '0.342' },
        { id: 4, x: '75', y: '0.508' },
        { id: 5, x: '100', y: '0.669' },
      ],
      samples: [
        { id: 101, name: 'Mẫu dịch chiết #1', knownAxis: 'y', inputVal: '0.285' },
        { id: 102, name: 'Mẫu dịch chiết #2', knownAxis: 'y', inputVal: '0.490' },
      ]
    },
    qpcr: {
      title: 'Đường chuẩn hiệu suất qPCR (10-fold)',
      model: 'qpcr',
      xLabel: 'Nồng độ bản sao (copies/µL)',
      yLabel: 'Chu kỳ ngưỡng (Ct)',
      forceOrigin: false,
      logAxis: true,
      standards: [
        { id: 1, x: '10000', y: '15.10' },
        { id: 2, x: '1000', y: '18.42' },
        { id: 3, x: '100', y: '21.75' },
        { id: 4, x: '10', y: '25.12' },
        { id: 5, x: '1', y: '28.48' },
      ],
      samples: [
        { id: 201, name: 'Mẫu bệnh phẩm A', knownAxis: 'y', inputVal: '20.35' },
        { id: 202, name: 'Mẫu bệnh phẩm B', knownAxis: 'y', inputVal: '24.80' },
      ]
    },
    elisa: {
      title: 'Đường chuẩn ELISA (4PL / Hill)',
      model: 'hill',
      xLabel: 'Nồng độ kháng nguyên (pg/mL)',
      yLabel: 'OD 450nm',
      forceOrigin: false,
      logAxis: false,
      standards: [
        { id: 1, x: '0', y: '0.052' },
        { id: 2, x: '15', y: '0.195' },
        { id: 3, x: '50', y: '0.540' },
        { id: 4, x: '150', y: '0.920' },
        { id: 5, x: '500', y: '1.140' },
      ],
      samples: [
        { id: 301, name: 'Huyết thanh #01', knownAxis: 'y', inputVal: '0.610' },
      ]
    }
  };

  const [curveTitle, setCurveTitle] = useState(presets.protein.title);
  const [model, setModel] = useState('linear'); // 'linear' | 'qpcr' | 'exp' | 'hill'
  const [xLabel, setXLabel] = useState(presets.protein.xLabel);
  const [yLabel, setYLabel] = useState(presets.protein.yLabel);
  const [forceOrigin, setForceOrigin] = useState(false);
  const [logAxis, setLogAxis] = useState(false);
  const [decimals, setDecimals] = useState(3);

  const [standards, setStandards] = useState(presets.protein.standards);
  const [samples, setSamples] = useState(presets.protein.samples);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteBuffer, setPasteBuffer] = useState('');
  const [savedCurves, setSavedCurves] = useState([]);

  useEffect(() => {
    if (!user) { setSavedCurves([]); return; }
    const q = query(collection(db, 'calibration_curves'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedCurves(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const applyPreset = (key) => {
    const p = presets[key];
    if (!p) return;
    setCurveTitle(p.title);
    setModel(p.model);
    setXLabel(p.xLabel);
    setYLabel(p.yLabel);
    setForceOrigin(p.forceOrigin);
    setLogAxis(p.logAxis);
    setStandards(p.standards);
    setSamples(p.samples);
  };

  const swapAxes = () => {
    const oldX = xLabel;
    setXLabel(yLabel);
    setYLabel(oldX);
    setStandards(standards.map(s => ({ ...s, x: s.y, y: s.x })));
  };

  const handleBulkPaste = () => {
    const lines = pasteBuffer.trim().split(/\r?\n/).filter(Boolean);
    const parsed = [];
    lines.forEach((line, idx) => {
      const parts = line.split(/[\t,;]+/).map(v => v.trim());
      if (parts.length >= 2) {
        const xv = parseFloat(parts[0]);
        const yv = parseFloat(parts[1]);
        if (idx === 0 && (!isFinite(xv) || !isFinite(yv))) {
          setXLabel(parts[0]);
          setYLabel(parts[1]);
        } else if (isFinite(xv) && isFinite(yv)) {
          parsed.push({ id: Date.now() + idx, x: String(xv), y: String(yv) });
        }
      }
    });
    if (parsed.length >= 2) {
      setStandards(parsed);
      setShowPasteModal(false);
      setPasteBuffer('');
    } else {
      alert('Không nhận diện đủ tối thiểu 2 cặp số (X, Y). Hãy copy 2 cột số từ Excel rồi dán vào đây.');
    }
  };

  const fmt = (n) => {
    if (!isFinite(n)) return '—';
    if (Math.abs(n) >= 1e5 || (Math.abs(n) > 0 && Math.abs(n) < 0.001)) return n.toExponential(2);
    return Number(n.toFixed(decimals)).toString();
  };

  // ==================== TÍNH TOÁN HỒI QUY ====================
  const validPts = standards
    .map(s => ({ x: parseFloat(s.x), y: parseFloat(s.y) }))
    .filter(p => isFinite(p.x) && isFinite(p.y));

  let equationText = 'Chưa đủ điểm chuẩn';
  let r2 = 0;
  let residualSe = 0;
  let qpcrEfficiency = 0;
  let predictY = () => NaN;
  let predictX = () => NaN;

  if (validPts.length >= 2) {
    if (model === 'linear') {
      const n = validPts.length;
      if (forceOrigin) {
        const sumXY = validPts.reduce((a, b) => a + b.x * b.y, 0);
        const sumX2 = validPts.reduce((a, b) => a + b.x * b.x, 0);
        const slope = sumX2 !== 0 ? sumXY / sumX2 : 0;
        const sse = validPts.reduce((a, b) => a + Math.pow(b.y - slope * b.x, 2), 0);
        residualSe = n > 1 ? Math.sqrt(sse / (n - 1)) : 0;
        const meanY = validPts.reduce((a, b) => a + b.y, 0) / n;
        const sst = validPts.reduce((a, b) => a + Math.pow(b.y - meanY, 2), 0);
        r2 = sst > 0 ? Math.max(0, 1 - sse / sst) : 1;
        equationText = `y = ${fmt(slope)} · x`;
        predictY = (x) => slope * x;
        predictX = (y) => (slope !== 0 ? y / slope : NaN);
      } else {
        const sumX = validPts.reduce((a, b) => a + b.x, 0);
        const sumY = validPts.reduce((a, b) => a + b.y, 0);
        const sumXY = validPts.reduce((a, b) => a + b.x * b.y, 0);
        const sumX2 = validPts.reduce((a, b) => a + b.x * b.x, 0);
        const sumY2 = validPts.reduce((a, b) => a + b.y * b.y, 0);
        const denom = n * sumX2 - sumX * sumX;
        const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
        const intercept = (sumY - slope * sumX) / n;
        const num = n * sumXY - sumX * sumY;
        const denR = Math.sqrt(denom * (n * sumY2 - sumY * sumY));
        r2 = denR !== 0 ? Math.pow(num / denR, 2) : 0;
        const sse = validPts.reduce((a, b) => a + Math.pow(b.y - (slope * b.x + intercept), 2), 0);
        residualSe = n > 2 ? Math.sqrt(sse / (n - 2)) : 0;
        const sign = intercept >= 0 ? '+' : '−';
        equationText = `y = ${fmt(slope)} · x ${sign} ${fmt(Math.abs(intercept))}`;
        predictY = (x) => slope * x + intercept;
        predictX = (y) => (slope !== 0 ? (y - intercept) / slope : NaN);
      }
    } else if (model === 'qpcr') {
      const logPts = validPts.filter(p => p.x > 0).map(p => ({ lx: Math.log10(p.x), y: p.y }));
      if (logPts.length >= 2) {
        const n = logPts.length;
        const sumX = logPts.reduce((a, b) => a + b.lx, 0);
        const sumY = logPts.reduce((a, b) => a + b.y, 0);
        const sumXY = logPts.reduce((a, b) => a + b.lx * b.y, 0);
        const sumX2 = logPts.reduce((a, b) => a + b.lx * b.lx, 0);
        const sumY2 = logPts.reduce((a, b) => a + b.y * b.y, 0);
        const denom = n * sumX2 - sumX * sumX;
        const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
        const intercept = (sumY - slope * sumX) / n;
        const num = n * sumXY - sumX * sumY;
        const denR = Math.sqrt(denom * (n * sumY2 - sumY * sumY));
        r2 = denR !== 0 ? Math.pow(num / denR, 2) : 0;
        if (slope < 0) qpcrEfficiency = (Math.pow(10, -1 / slope) - 1) * 100;
        equationText = `Ct = ${fmt(slope)} · log₁₀(C) + ${fmt(intercept)}`;
        predictY = (x) => (x > 0 ? slope * Math.log10(x) + intercept : NaN);
        predictX = (y) => (slope !== 0 ? Math.pow(10, (y - intercept) / slope) : NaN);
      }
    } else if (model === 'exp') {
      const posPts = validPts.filter(p => p.y > 0).map(p => ({ x: p.x, ly: Math.log(p.y) }));
      if (posPts.length >= 2) {
        const n = posPts.length;
        const sumX = posPts.reduce((a, b) => a + b.x, 0);
        const sumY = posPts.reduce((a, b) => a + b.ly, 0);
        const sumXY = posPts.reduce((a, b) => a + b.x * b.ly, 0);
        const sumX2 = posPts.reduce((a, b) => a + b.x * b.x, 0);
        const sumY2 = posPts.reduce((a, b) => a + b.ly * b.ly, 0);
        const denom = n * sumX2 - sumX * sumX;
        const b = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
        const lnA = (sumY - b * sumX) / n;
        const a = Math.exp(lnA);
        const num = n * sumXY - sumX * sumY;
        const denR = Math.sqrt(denom * (n * sumY2 - sumY * sumY));
        r2 = denR !== 0 ? Math.pow(num / denR, 2) : 0;
        equationText = `y = ${fmt(a)} · e^(${fmt(b)} · x)`;
        predictY = (x) => a * Math.exp(b * x);
        predictX = (y) => (y > 0 && a > 0 && b !== 0 ? Math.log(y / a) / b : NaN);
      }
    } else if (model === 'hill') {
      // Ước lượng đường cong 4PL / Hill: y = min + (max - min) * x^h / (ec50^h + x^h)
      const sorted = [...validPts].sort((a, b) => a.x - b.x);
      const yMin = sorted[0].y;
      const yMax = sorted[sorted.length - 1].y;
      const midY = (yMin + yMax) / 2;
      const midPt = sorted.reduce((best, cur) => Math.abs(cur.y - midY) < Math.abs(best.y - midY) ? cur : best, sorted[0]);
      const ec50 = midPt.x > 0 ? midPt.x : 1;
      const hillPts = sorted.filter(p => p.x > 0 && p.y > yMin && p.y < yMax);
      let h = 1.2;
      if (hillPts.length >= 2) {
        const pairs = hillPts.map(p => ({
          lx: Math.log(p.x / ec50),
          ly: Math.log((p.y - yMin) / (yMax - p.y))
        }));
        const sxy = pairs.reduce((acc, p) => acc + p.lx * p.ly, 0);
        const sxx = pairs.reduce((acc, p) => acc + p.lx * p.lx, 0);
        if (sxx > 0 && isFinite(sxy / sxx)) h = Math.max(0.3, Math.min(5, sxy / sxx));
      }
      const meanY = validPts.reduce((a, b) => a + b.y, 0) / validPts.length;
      const sst = validPts.reduce((a, b) => a + Math.pow(b.y - meanY, 2), 0);
      const sse = validPts.reduce((a, b) => {
        const yh = b.x <= 0 ? yMin : yMin + ((yMax - yMin) * Math.pow(b.x, h)) / (Math.pow(ec50, h) + Math.pow(b.x, h));
        return a + Math.pow(b.y - yh, 2);
      }, 0);
      r2 = sst > 0 ? Math.max(0, 1 - sse / sst) : 0.99;
      equationText = `y = ${fmt(yMin)} + (${fmt(yMax)} − ${fmt(yMin)}) · x^${fmt(h)} / (${fmt(ec50)}^${fmt(h)} + x^${fmt(h)})`;
      predictY = (x) => (x <= 0 ? yMin : yMin + ((yMax - yMin) * Math.pow(x, h)) / (Math.pow(ec50, h) + Math.pow(x, h)));
      predictX = (y) => {
        if (y <= yMin) return 0;
        if (y >= yMax) return NaN;
        const ratio = (y - yMin) / (yMax - y);
        return ec50 * Math.pow(ratio / (1 - ratio), 1 / h);
      };
    }
  }

  // Tính kết quả cho từng mẫu chưa biết
  const evaluatedSamples = samples.map(s => {
    const val = parseFloat(s.inputVal);
    if (!isFinite(val)) return { ...s, xOut: NaN, yOut: NaN };
    if (s.knownAxis === 'y') {
      const calcX = predictX(val);
      return { ...s, xOut: calcX, yOut: val };
    } else {
      const calcY = predictY(val);
      return { ...s, xOut: val, yOut: calcY };
    }
  });

  // ==================== VẼ ĐỒ THỊ SVG TƯƠNG TÁC ====================
  const useLogX = model === 'qpcr' || logAxis;
  const chartStdPts = validPts.filter(p => (!useLogX || p.x > 0));
  const chartSmpPts = evaluatedSamples.filter(s => isFinite(s.xOut) && isFinite(s.yOut) && (!useLogX || s.xOut > 0));

  const mapX = (x) => (useLogX ? Math.log10(Math.max(1e-9, x)) : x);
  const allMappedX = [...chartStdPts.map(p => mapX(p.x)), ...chartSmpPts.map(s => mapX(s.xOut))];
  const allY = [...chartStdPts.map(p => p.y), ...chartSmpPts.map(s => s.yOut)];

  const minX = allMappedX.length ? Math.min(...allMappedX) : 0;
  const maxX = allMappedX.length ? Math.max(...allMappedX) : 100;
  const minY = allY.length ? Math.min(...allY) : 0;
  const maxY = allY.length ? Math.max(...allY) : 1;

  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const padMinX = minX - spanX * 0.1;
  const padMaxX = maxX + spanX * 0.1;
  const padMinY = minY - spanY * 0.12;
  const padMaxY = maxY + spanY * 0.12;

  const toSvgX = (rawX) => 42 + ((mapX(rawX) - padMinX) / (padMaxX - padMinX)) * 318;
  const toSvgY = (rawY) => 175 - ((rawY - padMinY) / (padMaxY - padMinY)) * 150;

  // Tạo 25 điểm vẽ đường hồi quy mượt
  const curvePolyline = chartStdPts.length >= 2
    ? Array.from({ length: 25 }).map((_, i) => {
        const mx = padMinX + (i / 24) * (padMaxX - padMinX);
        const rx = useLogX ? Math.pow(10, mx) : mx;
        const ry = predictY(rx);
        if (!isFinite(ry)) return null;
        const sx = 42 + (i / 24) * 318;
        const sy = Math.max(15, Math.min(185, toSvgY(ry)));
        return `${sx},${sy}`;
      }).filter(Boolean).join(' ')
    : '';

  const saveCurveToCloud = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu đường chuẩn lên Cloud!');
    await addDoc(collection(db, 'calibration_curves'), {
      uid: user.uid,
      title: curveTitle,
      equation: equationText,
      r2: r2.toFixed(4),
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu đường chuẩn "${curveTitle}" lên Cloud!`);
  };

  const exportCsv = () => {
    const header = `Ten mau,${xLabel},${yLabel}\n`;
    const rows = evaluatedSamples.map(s => `"${s.name}",${fmt(s.xOut)},${fmt(s.yOut)}`).join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${curveTitle.replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header và Mẫu nhanh */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="text-emerald-600" /> Trạm dựng Đường chuẩn và Nội suy Nồng độ
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Hỗ trợ hồi quy Tuyến tính, qPCR (log₁₀), Hàm mũ và ELISA 4PL — tự động tính mẫu chưa biết.</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button onClick={() => applyPreset('protein')} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold">
            Protein (Bradford)
          </button>
          <button onClick={() => applyPreset('qpcr')} className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 font-bold">
            qPCR (Ct / Copies)
          </button>
          <button onClick={() => applyPreset('elisa')} className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 font-bold">
            ELISA (4PL)
          </button>
        </div>
      </div>

      {/* Hộp dán nhanh từ Excel */}
      {showPasteModal && (
        <div className="bg-white p-5 rounded-2xl border-2 border-emerald-200 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-emerald-900">Bôi đen 2 cột (X và Y) trong Excel / Google Sheets rồi dán (Command + V) vào ô dưới:</span>
            <button onClick={() => setShowPasteModal(false)} className="text-xs text-slate-400">Đóng</button>
          </div>
          <textarea
            rows="4"
            value={pasteBuffer}
            onChange={e => setPasteBuffer(e.target.value)}
            placeholder={"0\t0.02\n25\t0.18\n50\t0.34\n75\t0.51"}
            className="w-full p-3 border rounded-xl text-xs font-mono"
          />
          <button onClick={handleBulkPaste} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
            Nạp dữ liệu vào bảng chuẩn
          </button>
        </div>
      )}

      {/* Bố cục 2 cột chính */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Cột trái (5/12): Bảng điểm chuẩn và Danh sách mẫu đo */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card 1: Điểm chuẩn (Standards) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">1. Các điểm chuẩn (Standards)</h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowPasteModal(!showPasteModal)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700"
                >
                  Dán từ Excel
                </button>
                <button
                  onClick={swapAxes}
                  title="Đảo trục X và Y"
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 font-bold"
                >
                  ⇄ X/Y
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input value={xLabel} onChange={e => setXLabel(e.target.value)} className="p-1.5 border rounded-lg bg-slate-50 font-bold text-slate-600" placeholder="Nhãn trục X" />
              <input value={yLabel} onChange={e => setYLabel(e.target.value)} className="p-1.5 border rounded-lg bg-slate-50 font-bold text-slate-600" placeholder="Nhãn trục Y" />
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {standards.map(st => (
                <div key={st.id} className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="any"
                    value={st.x}
                    onChange={e => setStandards(standards.map(item => item.id === st.id ? { ...item, x: e.target.value } : item))}
                    className="flex-1 min-w-0 p-2 border rounded-xl font-mono font-bold text-slate-900"
                    placeholder="X"
                  />
                  <input
                    type="number"
                    step="any"
                    value={st.y}
                    onChange={e => setStandards(standards.map(item => item.id === st.id ? { ...item, y: e.target.value } : item))}
                    className="flex-1 min-w-0 p-2 border rounded-xl font-mono font-bold text-emerald-800"
                    placeholder="Y"
                  />
                  <button onClick={() => setStandards(standards.filter(item => item.id !== st.id))} className="text-slate-400 hover:text-rose-500 p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => setStandards([...standards, { id: Date.now(), x: '', y: '' }])}
              className="w-full py-2 border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-xl font-bold text-slate-600 hover:text-emerald-700 transition"
            >
              + Thêm điểm chuẩn
            </button>
          </div>

          {/* Card 2: Mẫu chưa biết (Unknown Samples) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">2. Nội suy mẫu thí nghiệm</h3>
              <button
                onClick={() => setSamples([...samples, { id: Date.now(), name: `Mẫu #${samples.length + 1}`, knownAxis: 'y', inputVal: '' }])}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold"
              >
                + Thêm mẫu
              </button>
            </div>

            <div className="space-y-2">
              {evaluatedSamples.map(s => (
                <div key={s.id} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      value={s.name}
                      onChange={e => setSamples(samples.map(item => item.id === s.id ? { ...item, name: e.target.value } : item))}
                      className="font-bold text-slate-800 bg-transparent outline-none flex-1 min-w-0"
                    />
                    <button onClick={() => setSamples(samples.filter(item => item.id !== s.id))} className="text-slate-400 hover:text-rose-500">
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={s.knownAxis}
                      onChange={e => setSamples(samples.map(item => item.id === s.id ? { ...item, knownAxis: e.target.value } : item))}
                      className="shrink-0 p-1.5 border rounded-lg bg-white font-bold text-slate-600"
                    >
                      <option value="y">Biết Y → Tìm X</option>
                      <option value="x">Biết X → Tìm Y</option>
                    </select>
                    <input
                      type="number"
                      step="any"
                      value={s.inputVal}
                      onChange={e => setSamples(samples.map(item => item.id === s.id ? { ...item, inputVal: e.target.value } : item))}
                      placeholder={s.knownAxis === 'y' ? 'Nhập OD / Ct...' : 'Nhập nồng độ...'}
                      className="w-24 p-1.5 border rounded-lg bg-white font-mono font-bold text-center"
                    />
                    <div className="flex-1 min-w-0 p-1.5 rounded-lg bg-emerald-100/80 text-emerald-900 font-mono font-extrabold text-right truncate">
                      {s.knownAxis === 'y' ? `X = ${fmt(s.xOut)}` : `Y = ${fmt(s.yOut)}`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cột phải (7/12): Đồ thị SVG và Phương trình kết quả */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                value={curveTitle}
                onChange={e => setCurveTitle(e.target.value)}
                className="font-bold text-base text-slate-900 outline-none border-b border-transparent focus:border-emerald-500 flex-1 min-w-[180px]"
              />

              <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
                {[
                  { id: 'linear', label: 'Tuyến tính' },
                  { id: 'qpcr', label: 'qPCR (Log₁₀)' },
                  { id: 'exp', label: 'Hàm mũ' },
                  { id: 'hill', label: 'Hill (4PL)' },
                ].map(m => (
                  <button
                    key={m.id}
                    onClick={() => setModel(m.id)}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      model === m.id ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tùy chọn trục và đi qua gốc tọa độ */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="flex items-center gap-4">
                {model === 'linear' && (
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                    <input type="checkbox" checked={forceOrigin} onChange={e => setForceOrigin(e.target.checked)} className="accent-emerald-600" />
                    Ép qua gốc (0, 0)
                  </label>
                )}
                {model !== 'qpcr' && (
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                    <input type="checkbox" checked={logAxis} onChange={e => setLogAxis(e.target.checked)} className="accent-emerald-600" />
                    Trục X dạng Log₁₀
                  </label>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px]">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600" /> Điểm chuẩn
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 ml-2" /> Mẫu đo
              </div>
            </div>

            {/* Biểu đồ SVG trực quan */}
            <div className="bg-slate-50/70 rounded-2xl border border-slate-200 p-3">
              <svg viewBox="0 0 380 205" className="w-full h-56 overflow-visible">
                {/* Lưới ngang nhẹ */}
                {[25, 62.5, 100, 137.5, 175].map((gy, idx) => (
                  <line key={idx} x1="42" y1={gy} x2="360" y2={gy} stroke="#e2e8f0" strokeWidth="1" />
                ))}
                {/* Trục tọa độ X và Y */}
                <line x1="42" y1="15" x2="42" y2="175" stroke="#64748b" strokeWidth="1.5" />
                <line x1="42" y1="175" x2="365" y2="175" stroke="#64748b" strokeWidth="1.5" />

                {/* Nhãn trục */}
                <text x="200" y="198" textAnchor="middle" fontSize="9" fill="#475569" fontWeight="bold">
                  {useLogX ? `log₁₀(${xLabel})` : xLabel}
                </text>
                <text x="12" y="95" textAnchor="middle" fontSize="9" fill="#475569" fontWeight="bold" transform="rotate(-90 12 95)">
                  {yLabel}
                </text>

                {/* Giá trị min/max trên 2 trục */}
                <text x="38" y="25" textAnchor="end" fontSize="8" fill="#64748b">{fmt(padMaxY)}</text>
                <text x="38" y="175" textAnchor="end" fontSize="8" fill="#64748b">{fmt(padMinY)}</text>
                <text x="45" y="186" textAnchor="start" fontSize="8" fill="#64748b">{fmt(padMinX)}</text>
                <text x="360" y="186" textAnchor="end" fontSize="8" fill="#64748b">{fmt(padMaxX)}</text>

                {/* Đường hồi quy */}
                {curvePolyline && (
                  <polyline fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="5 3" points={curvePolyline} />
                )}

                {/* Các điểm chuẩn (Xanh Emerald) */}
                {chartStdPts.map((pt, idx) => (
                  <circle key={idx} cx={toSvgX(pt.x)} cy={toSvgY(pt.y)} r="4" fill="#059669" stroke="#ffffff" strokeWidth="1.5" />
                ))}

                {/* Các mẫu đo chưa biết (Vàng Hổ phách) */}
                {chartSmpPts.map(s => {
                  const cx = Math.max(42, Math.min(360, toSvgX(s.xOut)));
                  const cy = Math.max(15, Math.min(175, toSvgY(s.yOut)));
                  return (
                    <g key={s.id}>
                      <circle cx={cx} cy={cy} r="4.5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.2" />
                      <text x={cx} y={cy - 7} textAnchor="middle" fontSize="8" fill="#b45309" fontWeight="bold">
                        {s.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Thẻ Phương trình và Đánh giá độ khớp */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-wider font-bold opacity-85">Phương trình đường chuẩn</span>
              <select
                value={decimals}
                onChange={e => setDecimals(Number(e.target.value))}
                className="bg-black/20 text-white text-[11px] font-bold px-2 py-1 rounded-lg outline-none"
              >
                <option value={2} className="text-slate-900">Làm tròn 2 số</option>
                <option value={3} className="text-slate-900">Làm tròn 3 số</option>
                <option value={4} className="text-slate-900">Làm tròn 4 số</option>
              </select>
            </div>

            <div className="p-3 rounded-xl bg-white/15 font-mono text-sm sm:text-base font-extrabold overflow-x-auto">
              {equationText}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-white/15">
                <span className="opacity-80 block text-[11px]">Hệ số xác định (R²):</span>
                <strong className="text-lg font-mono">{r2.toFixed(4)}</strong>
                <span className="block text-[10px] opacity-90">{r2 >= 0.99 ? '✓ Độ khớp rất tốt' : r2 >= 0.95 ? 'Đạt mức chấp nhận' : '⚠ Độ phân tán cao'}</span>
              </div>

              {model === 'qpcr' ? (
                <div className="p-2.5 rounded-xl bg-white/15">
                  <span className="opacity-80 block text-[11px]">Hiệu suất qPCR (E%):</span>
                  <strong className="text-lg font-mono">{qpcrEfficiency.toFixed(1)}%</strong>
                  <span className="block text-[10px] opacity-90">{qpcrEfficiency >= 90 && qpcrEfficiency <= 110 ? '✓ Chuẩn (90–110%)' : '⚠ Lệch chuẩn hiệu suất'}</span>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-white/15">
                  <span className="opacity-80 block text-[11px]">Sai số dư chuẩn (SE):</span>
                  <strong className="text-lg font-mono">{fmt(residualSe)}</strong>
                  <span className="block text-[10px] opacity-90">Độ lệch quanh đường khớp</span>
                </div>
              )}

              <div className="col-span-2 sm:col-span-1 flex flex-col justify-center gap-1.5">
                <button
                  onClick={saveCurveToCloud}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
                >
                  + Lưu lên Cloud
                </button>
                <button
                  onClick={exportCsv}
                  className="w-full py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-bold"
                >
                  Xuất bảng .CSV
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lịch sử đường chuẩn đã lưu */}
      {savedCurves.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Đường chuẩn đã lưu ({savedCurves.length})</h3>
          <div className="space-y-2">
            {savedCurves.map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <strong className="text-slate-900 mr-2">{c.title}</strong>
                  <code className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold mr-2">{c.equation}</code>
                  <span className="text-slate-600">R² = {c.r2}</span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'calibration_curves', c.id))} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TRẠM PHÂN TÍCH GEL / BLOT và THANG CHUẨN (GEL STUDIO) ==================== */
function GelLadderWorkspace({ user }) {
  const ladders = {
    "dsRNA Ladder (NEB)": { unit: "bp", bands: [500, 300, 150, 80, 50, 30, 21] },
    "DNA 100bp Ladder": { unit: "bp", bands: [1500, 1000, 900, 800, 700, 600, 500, 400, 300, 200, 100] },
    "DNA 1kb Ladder": { unit: "bp", bands: [10000, 8000, 6000, 5000, 4000, 3000, 2000, 1500, 1000, 500] },
    "Precision Plus Protein Dual Color": { unit: "kDa", bands: [250, 150, 100, 75, 50, 37, 25, 20, 15, 10] },
    "Prestained Protein Ladder (10-180 kDa)": { unit: "kDa", bands: [180, 130, 100, 70, 55, 40, 35, 25, 15, 10] },
  };

  const [workspaceTab, setWorkspaceTab] = useState("analyzer"); // analyzer | recipe
  const [selectedLadder, setSelectedLadder] = useState("DNA 100bp Ladder");
  const [imageSrc, setImageSrc] = useState(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);

  // Công thức pha gel Agarose
  const [gelPct, setGelPct] = useState("1.5");
  const [gelVol, setGelVol] = useState("50");
  const [bufferType, setBufferType] = useState("TAE 1X");

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageSrc(reader.result);
    reader.readAsDataURL(file);
  };

  const ladder = ladders[selectedLadder];
  const agaroseG = ((parseFloat(gelPct) || 0) * (parseFloat(gelVol) || 0)) / 100;

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
        {[
          { id: "analyzer", label: "Thang chuẩn và Ảnh gel" },
          { id: "recipe", label: "Pha gel Agarose" },
        ].map((tab) => {
          const active = workspaceTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkspaceTab(tab.id)}
              className={"flex-1 py-2 rounded-xl text-xs font-semibold transition " + (active ? "text-white shadow-sm" : "text-slate-600 dark:text-slate-300")}
              style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {workspaceTab === "analyzer" ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3 shadow-sm">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Chọn thang chuẩn đối chiếu
            </label>
            <select
              value={selectedLadder}
              onChange={(e) => setSelectedLadder(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white"
            >
              {Object.keys(ladders).map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {ladder.bands.map((b) => (
                <span
                  key={b}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  {b} {ladder.unit}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">Ảnh Gel / Blot</span>
              <label
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
              >
                {imageSrc ? "Đổi ảnh" : "Tải ảnh lên"}
                <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
              </label>
            </div>
            {imageSrc ? (
              <div className="space-y-3">
                <div className="rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-72">
                  <img
                    src={imageSrc}
                    alt="Gel"
                    className="max-h-72 object-contain"
                    style={{ filter: "brightness(" + brightness + "%) contrast(" + contrast + "%)" }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <div className="text-slate-500">Độ sáng: {brightness}%</div>
                    <input type="range" min="50" max="200" value={brightness} onChange={(e) => setBrightness(e.target.value)} className="w-full" />
                  </label>
                  <label className="space-y-1">
                    <div className="text-slate-500">Tương phản: {contrast}%</div>
                    <input type="range" min="50" max="200" value={contrast} onChange={(e) => setContrast(e.target.value)} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
                Chọn ảnh gel từ thư viện hoặc chụp trực tiếp để soi rõ các vạch band.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-4 shadow-sm">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Nồng độ gel (%)</label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                value={gelPct}
                onChange={(e) => setGelPct(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Thể tích khay (mL)</label>
              <input
                type="number"
                inputMode="decimal"
                value={gelVol}
                onChange={(e) => setGelVol(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-bold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex gap-2">
            {["TAE 1X", "TBE 1X", "TBE 0.5X"].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBufferType(b)}
                className={"flex-1 py-2 rounded-xl text-xs font-semibold border transition " + (bufferType === b ? "text-white border-transparent" : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700")}
                style={bufferType === b ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
              >
                {b}
              </button>
            ))}
          </div>

          <div
            className="rounded-2xl p-4 border space-y-1.5"
            style={{
              backgroundColor: "color-mix(in srgb, var(--zolab-accent, #059669) 10%, transparent)",
              borderColor: "color-mix(in srgb, var(--zolab-accent, #059669) 28%, transparent)",
            }}
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Công thức pha</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {agaroseG.toFixed(2)} g Agarose + {gelVol || 0} mL {bufferType}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Đun sôi trong lò vi sóng cho tan hoàn toàn, để nguội ~55°C rồi mới nhỏ thuốc nhuộm DNA.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TRẠM PHA CHẾ DUNG DỊCH ĐỆM và MÔI TRƯỜNG (MEDIUM / BUFFER STUDIO) ==================== */
function BufferRecipeWorkspace({ user }) {
  const recipePresets = {
    dmem: {
      title: 'DMEM hoàn chỉnh + 10% FBS',
      solvent: 'DMEM nền (Basal Medium)',
      finalVol: 500,
      finalUnit: 'mL',
      notes: 'Lọc vô trùng qua màng 0.22 µm sau khi phối trộn, bảo quản 4°C.',
      items: [
        { id: 1, name: 'FBS (Huyết thanh thai bò)', mode: 'stock', desiredVal: 10, desiredUnit: '%', stockVal: 100, stockUnit: '%', mw: 0, checked: false },
        { id: 2, name: 'L-Glutamine (200 mM)', mode: 'stock', desiredVal: 2, desiredUnit: 'mM', stockVal: 200, stockUnit: 'mM', mw: 146.14, checked: false },
        { id: 3, name: 'Penicillin-Streptomycin (100X)', mode: 'stock', desiredVal: 1, desiredUnit: 'X', stockVal: 100, stockUnit: 'X', mw: 0, checked: false },
      ]
    },
    pbs: {
      title: '1X PBS Buffer (pH 7.4)',
      solvent: 'Nước cất 2 lần (ddH₂O)',
      finalVol: 1000,
      finalUnit: 'mL',
      notes: 'Hòa tan trong 800 mL ddH₂O, chỉnh pH tới 7.4 bằng HCl/NaOH rồi định mức đủ 1000 mL.',
      items: [
        { id: 1, name: 'NaCl', mode: 'solid', desiredVal: 137, desiredUnit: 'mM', stockVal: 0, stockUnit: 'M', mw: 58.44, checked: false },
        { id: 2, name: 'KCl', mode: 'solid', desiredVal: 2.7, desiredUnit: 'mM', stockVal: 0, stockUnit: 'M', mw: 74.55, checked: false },
        { id: 3, name: 'Na₂HPO₄ (khan)', mode: 'solid', desiredVal: 10, desiredUnit: 'mM', stockVal: 0, stockUnit: 'M', mw: 141.96, checked: false },
        { id: 4, name: 'KH₂PO₄', mode: 'solid', desiredVal: 1.8, desiredUnit: 'mM', stockVal: 0, stockUnit: 'M', mw: 136.09, checked: false },
      ]
    },
    tae: {
      title: 'Đệm điện di 50X TAE Stock',
      solvent: 'Nước cất (ddH₂O)',
      finalVol: 500,
      finalUnit: 'mL',
      notes: 'Pha loãng 1:50 xuống 1X TAE khi chạy điện di gel Agarose.',
      items: [
        { id: 1, name: 'Tris base', mode: 'solid', desiredVal: 2, desiredUnit: 'M', stockVal: 0, stockUnit: 'M', mw: 121.14, checked: false },
        { id: 2, name: 'Axit axetic băng (Glacial Acetic Acid)', mode: 'stock', desiredVal: 5.71, desiredUnit: '%', stockVal: 100, stockUnit: '%', mw: 60.05, checked: false },
        { id: 3, name: 'EDTA 0.5M (pH 8.0)', mode: 'stock', desiredVal: 50, desiredUnit: 'mM', stockVal: 500, stockUnit: 'mM', mw: 372.24, checked: false },
      ]
    },
    lb: {
      title: 'Môi trường lỏng LB Broth (Luria-Bertani)',
      solvent: 'Nước cất (ddH₂O)',
      finalVol: 500,
      finalUnit: 'mL',
      notes: 'Hấp khử trùng Autoclave ở 121°C trong 15–20 phút, để nguội dưới 55°C trước khi thêm kháng sinh.',
      items: [
        { id: 1, name: 'Tryptone', mode: 'solid', desiredVal: 10, desiredUnit: 'g/L', stockVal: 0, stockUnit: 'g/L', mw: 0, checked: false },
        { id: 2, name: 'Yeast Extract (Cao nấm men)', mode: 'solid', desiredVal: 5, desiredUnit: 'g/L', stockVal: 0, stockUnit: 'g/L', mw: 0, checked: false },
        { id: 3, name: 'NaCl', mode: 'solid', desiredVal: 10, desiredUnit: 'g/L', stockVal: 0, stockUnit: 'g/L', mw: 58.44, checked: false },
      ]
    }
  };

  const concUnits = [
    { id: 'M', label: 'M', kind: 'molar', scale: 1 },
    { id: 'mM', label: 'mM', kind: 'molar', scale: 1e-3 },
    { id: 'uM', label: 'µM', kind: 'molar', scale: 1e-6 },
    { id: 'nM', label: 'nM', kind: 'molar', scale: 1e-9 },
    { id: 'g/L', label: 'g/L', kind: 'mass', scale: 1 },
    { id: 'mg/mL', label: 'mg/mL', kind: 'mass', scale: 1 },
    { id: 'ug/mL', label: 'µg/mL', kind: 'mass', scale: 1e-3 },
    { id: '%', label: '%', kind: 'ratio', scale: 1 },
    { id: 'X', label: 'X', kind: 'ratio', scale: 1 },
  ];

  const [recipeTitle, setRecipeTitle] = useState(recipePresets.dmem.title);
  const [solventName, setSolventName] = useState(recipePresets.dmem.solvent);
  const [finalVol, setFinalVol] = useState(recipePresets.dmem.finalVol);
  const [finalUnit, setFinalUnit] = useState(recipePresets.dmem.finalUnit); // 'L' | 'mL' | 'uL'
  const [notes, setNotes] = useState(recipePresets.dmem.notes);
  const [items, setItems] = useState(recipePresets.dmem.items);
  const [decimals, setDecimals] = useState(2);

  // Nhập công thức bằng AI
  const [showAiBox, setShowAiBox] = useState(false);
  const [rawRecipeText, setRawRecipeText] = useState('');
  const [isParsingAi, setIsParsingAi] = useState(false);
  const [savedRecipes, setSavedRecipes] = useState([]);

  useEffect(() => {
    if (!user) { setSavedRecipes([]); return; }
    const q = query(collection(db, 'buffer_recipes'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedRecipes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const loadPreset = (key) => {
    const p = recipePresets[key];
    if (!p) return;
    setRecipeTitle(p.title);
    setSolventName(p.solvent);
    setFinalVol(p.finalVol);
    setFinalUnit(p.finalUnit);
    setNotes(p.notes);
    setItems(p.items.map(it => ({ ...it, checked: false })));
  };

  // Quy đổi thể tích cuối cùng sang mL
  const finalVolMl = finalUnit === 'L' ? (parseFloat(finalVol) || 0) * 1000
    : finalUnit === 'uL' ? (parseFloat(finalVol) || 0) * 1e-3
    : (parseFloat(finalVol) || 0);

  const fmt = (n) => {
    if (!isFinite(n) || n <= 0) return '0';
    if (n < 0.01) return Number(n.toFixed(4)).toString();
    return Number(n.toFixed(decimals)).toString();
  };

  // Tính toán lượng cần lấy cho từng thành phần
  const calculatedItems = items.map(it => {
    const dVal = parseFloat(it.desiredVal) || 0;
    const sVal = parseFloat(it.stockVal) || 0;
    const mwNum = parseFloat(it.mw) || 0;
    const dUnitObj = concUnits.find(u => u.id === it.desiredUnit) || concUnits[0];
    const sUnitObj = concUnits.find(u => u.id === it.stockUnit) || concUnits[0];

    if (it.mode === 'fixed') {
      const volMl = it.desiredUnit === 'uL' ? dVal * 1e-3 : dVal;
      return {
        ...it,
        volMl,
        displayAmount: volMl < 1 ? `${fmt(volMl * 1000)} µL` : `${fmt(volMl)} mL`
      };
    }

    if (it.mode === 'stock') {
      // C1 * V1 = C2 * V2
      const c2Base = dVal * dUnitObj.scale;
      const c1Base = sVal * sUnitObj.scale;
      const volMl = c1Base > 0 ? (c2Base * finalVolMl) / c1Base : 0;
      return {
        ...it,
        volMl,
        displayAmount: volMl < 1 && volMl > 0 ? `${fmt(volMl * 1000)} µL` : `${fmt(volMl)} mL`
      };
    }

    // Mode 'solid' (cân chất rắn): volMl = 0 (không chiếm đáng kể thể tích lỏng khi định mức)
    let massGrams = 0;
    const liters = finalVolMl / 1000;
    if (dUnitObj.kind === 'molar') {
      massGrams = dVal * dUnitObj.scale * mwNum * liters;
    } else if (dUnitObj.kind === 'mass') {
      massGrams = dVal * dUnitObj.scale * liters;
    } else if (it.desiredUnit === '%') {
      // % w/v = g / 100 mL
      massGrams = (dVal / 100) * finalVolMl;
    }

    return {
      ...it,
      volMl: 0,
      displayAmount: massGrams < 1 && massGrams > 0 ? `${fmt(massGrams * 1000)} mg` : `${fmt(massGrams)} g`
    };
  });

  const totalLiquidAdditivesMl = calculatedItems.reduce((sum, it) => sum + it.volMl, 0);
  const topUpSolventMl = Math.max(0, finalVolMl - totalLiquidAdditivesMl);
  const isOverflow = totalLiquidAdditivesMl > finalVolMl && finalVolMl > 0;

  const addComponent = (modeType) => {
    setItems([
      ...items,
      {
        id: Date.now(),
        name: modeType === 'solid' ? 'Hóa chất mới' : 'Dung dịch bổ sung',
        mode: modeType,
        desiredVal: modeType === 'solid' ? 10 : 1,
        desiredUnit: modeType === 'solid' ? 'mM' : 'X',
        stockVal: 10,
        stockUnit: 'X',
        mw: 100,
        checked: false
      }
    ]);
  };

  const updateItem = (id, patch) => {
    setItems(items.map(it => it.id === id ? { ...it, ...patch } : it));
  };

  const parseRecipeWithAi = async () => {
    if (!rawRecipeText.trim()) return;
    const activeKey = (import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('zolab_gemini_key') || '').trim();
    if (!activeKey) return alert('Vui lòng cài đặt Gemini API Key ở mục Đếm khuẩn lạc hoặc biến môi trường trước.');

    setIsParsingAi(true);
    try {
      const prompt = `Trích xuất công thức pha chế dung dịch/môi trường sau thành JSON thuần (không markdown):
"${rawRecipeText}"
Trả về object dạng:
{
  "title": "Tên dung dịch",
  "solvent": "Tên dung môi chính (VD: Nước cất ddH2O)",
  "finalVol": 500,
  "items": [
    {"name": "Tên chất", "mode": "solid hoặc stock", "desiredVal": 10, "desiredUnit": "mM hoặc % hoặc g/L hoặc X", "stockVal": 100, "stockUnit": "mM hoặc % hoặc X", "mw": 58.44}
  ]
}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${getActiveAiConfig().model}:generateContent?key=${activeKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.1 }
          })
        }
      );

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());

      if (parsed.title) setRecipeTitle(parsed.title);
      if (parsed.solvent) setSolventName(parsed.solvent);
      if (parsed.finalVol) { setFinalVol(parsed.finalVol); setFinalUnit('mL'); }
      if (Array.isArray(parsed.items)) {
        setItems(parsed.items.map((it, i) => ({
          id: Date.now() + i,
          name: it.name || 'Thành phần',
          mode: it.mode === 'solid' ? 'solid' : 'stock',
          desiredVal: Number(it.desiredVal) || 1,
          desiredUnit: it.desiredUnit || 'mM',
          stockVal: Number(it.stockVal) || 10,
          stockUnit: it.stockUnit || 'mM',
          mw: Number(it.mw) || 0,
          checked: false
        })));
      }
      setShowAiBox(false);
      setRawRecipeText('');
    } catch (err) {
      alert('Lỗi phân tích công thức: ' + err.message);
    } finally {
      setIsParsingAi(false);
    }
  };

  const saveRecipeToCloud = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu công thức lên Cloud!');
    const summaryList = calculatedItems.map(it => `${it.name}: ${it.displayAmount}`).join(' + ');
    await addDoc(collection(db, 'buffer_recipes'), {
      uid: user.uid,
      title: recipeTitle,
      finalVol: `${finalVol} ${finalUnit}`,
      details: `${summaryList} + ${solventName}: ${topUpSolventMl < 1 ? fmt(topUpSolventMl * 1000) + ' µL' : fmt(topUpSolventMl) + ' mL'}`,
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu công thức "${recipeTitle}" lên Cloud!`);
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header và Công thức mẫu */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FlaskConical className="text-emerald-600" /> Trạm pha chế Dung dịch Đệm và Môi trường
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Phối trộn linh hoạt hóa chất rắn và dung dịch stock, tự động tính lượng dung môi định mức.</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            onClick={() => setShowAiBox(!showAiBox)}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition"
          >
            ✨ Nhập công thức bằng AI
          </button>
          {[
            { k: 'dmem', label: 'DMEM + 10% FBS' },
            { k: 'pbs', label: '1X PBS' },
            { k: 'tae', label: '50X TAE' },
            { k: 'lb', label: 'LB Broth' },
          ].map(p => (
            <button
              key={p.k}
              onClick={() => loadPreset(p.k)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 font-semibold text-slate-700 transition"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hộp nhập công thức từ văn bản bằng AI */}
      {showAiBox && (
        <div className="bg-white p-5 rounded-2xl border-2 border-emerald-200 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-emerald-900">Dán đoạn công thức pha đệm/môi trường từ tài liệu hoặc giáo trình:</span>
            <button onClick={() => setShowAiBox(false)} className="text-xs text-slate-400">Đóng</button>
          </div>
          <textarea
            rows="3"
            value={rawRecipeText}
            onChange={e => setRawRecipeText(e.target.value)}
            placeholder="Ví dụ: Pha 500 mL môi trường DMEM bổ sung 5% FBS, 2 mM L-glutamine (từ stock 200 mM) và 1X Pen/Strep (từ stock 100X)..."
            className="w-full p-3 border rounded-xl text-xs"
          />
          <button
            onClick={parseRecipeWithAi}
            disabled={isParsingAi}
            className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
          >
            {isParsingAi ? 'AI đang bóc tách công thức...' : 'Tự động điền bảng pha chế'}
          </button>
        </div>
      )}

      {/* Không gian 2 cột: Bảng tổng hợp và Bình pha (Trái/Trên) + Danh sách thành phần chi tiết */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Cột trái (2/3): Thiết lập thể tích đích và Danh sách thành phần */}
        <div className="lg:col-span-2 space-y-4">
          {/* Card thông tin chung */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">Tên dung dịch / Môi trường</label>
                <input
                  value={recipeTitle}
                  onChange={e => setRecipeTitle(e.target.value)}
                  className="w-full p-2.5 border rounded-xl text-sm font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Thể tích cuối cùng (V cuối)</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="any"
                    value={finalVol}
                    onChange={e => setFinalVol(e.target.value)}
                    className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold text-center"
                  />
                  <select
                    value={finalUnit}
                    onChange={e => setFinalUnit(e.target.value)}
                    className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold"
                  >
                    <option value="L">L</option>
                    <option value="mL">mL</option>
                    <option value="uL">µL</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Dung môi nền định mức (Solvent)</label>
                <input
                  value={solventName}
                  onChange={e => setSolventName(e.target.value)}
                  className="w-full p-2 border rounded-xl bg-slate-50 font-semibold"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Ghi chú khử trùng / Chỉnh pH</label>
                <input
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full p-2 border rounded-xl text-slate-600"
                />
              </div>
            </div>
          </div>

          {/* Danh sách từng thành phần */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-sm text-slate-900">Thành phần phối trộn ({items.length})</h3>
              <div className="flex gap-1.5 text-xs">
                <button
                  onClick={() => addComponent('stock')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold"
                >
                  + Dung dịch Stock
                </button>
                <button
                  onClick={() => addComponent('solid')}
                  className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 font-bold"
                >
                  + Hóa chất rắn
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {calculatedItems.map((it, idx) => (
                <div
                  key={it.id}
                  className={`p-3.5 rounded-2xl border transition space-y-2.5 text-xs ${
                    it.mode === 'solid' ? 'bg-sky-50/40 border-sky-200' : 'bg-emerald-50/40 border-emerald-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-[180px]">
                      <span className="w-5 h-5 rounded-md bg-slate-900 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        value={it.name}
                        onChange={e => updateItem(it.id, { name: e.target.value })}
                        className="flex-1 min-w-0 p-1.5 border rounded-lg bg-white font-bold text-slate-900"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={it.mode}
                        onChange={e => updateItem(it.id, { mode: e.target.value })}
                        className="p-1.5 border rounded-lg bg-white font-bold text-slate-700"
                      >
                        <option value="stock">Từ Stock lỏng</option>
                        <option value="solid">Cân chất rắn</option>
                        <option value="fixed">Lượng cố định</option>
                      </select>

                      <span className="px-2.5 py-1 rounded-lg bg-white border font-mono font-extrabold text-sm text-emerald-700">
                        {it.displayAmount}
                      </span>

                      <button onClick={() => setItems(items.filter(x => x.id !== it.id))} className="text-slate-400 hover:text-rose-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Hàng thông số chi tiết tùy theo mode */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <span className="text-[11px] text-slate-500 block mb-1">
                        {it.mode === 'fixed' ? 'Thể tích bổ sung trực tiếp:' : 'Nồng độ mong muốn:'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="any"
                          value={it.desiredVal}
                          onChange={e => updateItem(it.id, { desiredVal: e.target.value })}
                          className="flex-1 min-w-0 p-1.5 border rounded-lg bg-white font-bold"
                        />
                        {it.mode === 'fixed' ? (
                          <select
                            value={it.desiredUnit}
                            onChange={e => updateItem(it.id, { desiredUnit: e.target.value })}
                            className="shrink-0 p-1.5 border rounded-lg bg-white font-bold"
                          >
                            <option value="mL">mL</option>
                            <option value="uL">µL</option>
                          </select>
                        ) : (
                          <select
                            value={it.desiredUnit}
                            onChange={e => updateItem(it.id, { desiredUnit: e.target.value })}
                            className="shrink-0 p-1.5 border rounded-lg bg-white font-bold"
                          >
                            {concUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                          </select>
                        )}
                      </div>
                    </div>

                    {it.mode === 'stock' && (
                      <div>
                        <span className="text-[11px] text-slate-500 block mb-1">Nồng độ dung dịch gốc (Stock):</span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="any"
                            value={it.stockVal}
                            onChange={e => updateItem(it.id, { stockVal: e.target.value })}
                            className="flex-1 min-w-0 p-1.5 border rounded-lg bg-white font-bold"
                          />
                          <select
                            value={it.stockUnit}
                            onChange={e => updateItem(it.id, { stockUnit: e.target.value })}
                            className="shrink-0 p-1.5 border rounded-lg bg-white font-bold"
                          >
                            {concUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                          </select>
                        </div>
                      </div>
                    )}

                    {it.mode === 'solid' && (
                      <div>
                        <span className="text-[11px] text-slate-500 block mb-1">Khối lượng mol — MW (g/mol):</span>
                        <input
                          type="number"
                          step="any"
                          value={it.mw}
                          onChange={e => updateItem(it.id, { mw: e.target.value })}
                          placeholder="Bỏ qua nếu dùng g/L hoặc %"
                          className="w-full p-1.5 border rounded-lg bg-white font-mono font-bold"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cột phải (1/3): Bảng định mức và Bình pha chế trực quan */}
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Bảng định mức pha chế</h3>
              <select
                value={decimals}
                onChange={e => setDecimals(Number(e.target.value))}
                className="text-[11px] font-bold bg-slate-100 px-2 py-1 rounded-lg"
              >
                <option value={1}>1 số lẻ</option>
                <option value={2}>2 số lẻ</option>
                <option value={3}>3 số lẻ</option>
              </select>
            </div>

            {isOverflow && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                ⚠ Tổng thể tích các chất bổ sung ({fmt(totalLiquidAdditivesMl)} mL) vượt quá thể tích cuối ({finalVolMl} mL)!
              </div>
            )}

            {/* Danh sách tích chọn từng chất khi thao tác */}
            <div className="divide-y divide-slate-100 text-xs">
              {calculatedItems.map(it => (
                <label key={it.id} className="py-2.5 flex items-center justify-between gap-2 cursor-pointer select-none">
                  <div className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={it.checked}
                      onChange={e => updateItem(it.id, { checked: e.target.checked })}
                      className="w-4 h-4 accent-emerald-600 rounded shrink-0"
                    />
                    <span className={`font-semibold truncate ${it.checked ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                      {it.name}
                    </span>
                  </div>
                  <strong className="font-mono text-slate-900 shrink-0">{it.displayAmount}</strong>
                </label>
              ))}

              {/* Dòng dung môi định mức tự động tính */}
              <div className="py-2.5 flex items-center justify-between gap-2 bg-emerald-50/70 px-2 rounded-xl mt-1">
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block">Dung môi định mức</span>
                  <span className="font-semibold text-slate-800 truncate block">{solventName}</span>
                </div>
                <strong className="font-mono text-emerald-800 text-sm shrink-0">
                  {topUpSolventMl < 1 && topUpSolventMl > 0 ? `${fmt(topUpSolventMl * 1000)} µL` : `${fmt(topUpSolventMl)} mL`}
                </strong>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider opacity-90">Tổng thể tích cuối</span>
              <strong className="text-xl font-mono font-extrabold">{finalVol} {finalUnit}</strong>
            </div>

            <button
              onClick={saveRecipeToCloud}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Lưu công thức lên Cloud
            </button>
          </div>
        </div>
      </div>

      {/* Lịch sử công thức đã lưu */}
      {savedRecipes.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Sổ tay công thức đệm và môi trường đã lưu ({savedRecipes.length})</h3>
          <div className="space-y-2">
            {savedRecipes.map(r => (
              <div key={r.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <strong className="text-slate-900 mr-2">{r.title}</strong>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold mr-2">{r.finalVol}</span>
                  <span className="text-slate-600">{r.details}</span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'buffer_recipes', r.id))} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TRẠM BỘ ĐẾM ĐA MỤC TIÊU (MULTI-CHANNEL TALLY STUDIO) ==================== */
function MultiCounterWorkspace({ user }) {
  const [counters, setCounters] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("zolab_multi_counters") || "null");
      return Array.isArray(saved) && saved.length > 0 ? saved : [
        { id: 1, name: "Mẫu A", count: 0, step: 1, color: "#059669" },
        { id: 2, name: "Mẫu B", count: 0, step: 1, color: "#2563eb" },
        { id: 3, name: "Mẫu C", count: 0, step: 1, color: "#d97706" },
      ];
    } catch (e) {
      return [
        { id: 1, name: "Mẫu A", count: 0, step: 1, color: "#059669" },
        { id: 2, name: "Mẫu B", count: 0, step: 1, color: "#2563eb" },
      ];
    }
  });
  const [newName, setNewName] = useState("");
  const palette = ["#059669", "#2563eb", "#7c3aed", "#d97706", "#e11d48", "#0891b2"];

  useEffect(() => {
    try { localStorage.setItem("zolab_multi_counters", JSON.stringify(counters)); } catch (e) {}
  }, [counters]);

  const vibrate = () => {
    if (localStorage.getItem("zolab_haptic") !== "false" && navigator.vibrate) {
      navigator.vibrate(12);
    }
  };

  const updateCount = (id, delta) => {
    vibrate();
    setCounters((prev) => prev.map((c) => c.id === id ? { ...c, count: Math.max(0, c.count + delta) } : c));
  };

  const resetOne = (id) => {
    setCounters((prev) => prev.map((c) => c.id === id ? { ...c, count: 0 } : c));
  };

  const resetAll = () => {
    if (counters.every((c) => c.count === 0)) return;
    setCounters((prev) => prev.map((c) => ({ ...c, count: 0 })));
  };

  const addCounter = (e) => {
    e.preventDefault();
    const label = newName.trim() || ("Kênh " + (counters.length + 1));
    setCounters((prev) => [
      ...prev,
      { id: Date.now(), name: label, count: 0, step: 1, color: palette[prev.length % palette.length] },
    ]);
    setNewName("");
  };

  const removeCounter = (id) => {
    setCounters((prev) => prev.length <= 1 ? prev : prev.filter((c) => c.id !== id));
  };

  const total = counters.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      {/* Thẻ tổng hợp */}
      <div
        className="rounded-2xl p-4 border flex items-center justify-between"
        style={{
          backgroundColor: "color-mix(in srgb, var(--zolab-accent, #059669) 10%, transparent)",
          borderColor: "color-mix(in srgb, var(--zolab-accent, #059669) 28%, transparent)",
        }}
      >
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tổng số lượng ({counters.length} kênh)
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">{total}</div>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 active:scale-95 transition"
        >
          Đặt lại tất cả
        </button>
      </div>

      {/* Form thêm kênh */}
      <form onSubmit={addCounter} className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Tên kênh đếm mới..."
          className="flex-1 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-2xl text-sm font-semibold text-white shrink-0 active:scale-95 transition"
          style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
        >
          + Thêm
        </button>
      </form>

      {/* Danh sách các kênh đếm */}
      <div className="space-y-3">
        {counters.map((c) => {
          const pct = total > 0 ? Math.round((c.count / total) * 100) : 0;
          return (
            <div
              key={c.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                  <span className="font-bold text-sm text-slate-900 dark:text-white truncate">{c.name}</span>
                  <span className="text-xs text-slate-400 shrink-0">{pct}%</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => resetOne(c.id)}
                    className="px-2 py-1 rounded-lg text-[11px] font-medium text-slate-500 bg-slate-100 dark:bg-slate-800"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCounter(c.id)}
                    className="px-2 py-1 rounded-lg text-[11px] font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => updateCount(c.id, -(c.step || 1))}
                  className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xl font-bold active:scale-95 transition"
                >
                  −
                </button>
                <div className="flex-1 text-center text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {c.count}
                </div>
                <button
                  type="button"
                  onClick={() => updateCount(c.id, c.step || 1)}
                  className="flex-1 max-w-[140px] h-12 rounded-2xl text-white text-lg font-bold active:scale-95 transition shadow-sm"
                  style={{ backgroundColor: c.color }}
                >
                  +{c.step || 1}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== TRẠM NUÔI CẤY TẾ BÀO và TÍNH CẤY CHUYỀN (CELL CULTURE STUDIO) ==================== */
function CellCultureWorkspace({ user }) {
  const vesselOptions = [
    { id: "T25", name: "Bình T25 (25 cm²)", area: 25, vol: 5 },
    { id: "T75", name: "Bình T75 (75 cm²)", area: 75, vol: 12 },
    { id: "6well", name: "Đĩa 6 giếng (9.5 cm²/giếng)", area: 9.5, vol: 2 },
    { id: "24well", name: "Đĩa 24 giếng (1.9 cm²/giếng)", area: 1.9, vol: 0.5 },
    { id: "96well", name: "Đĩa 96 giếng (0.32 cm²/giếng)", area: 0.32, vol: 0.1 },
  ];

  const cellPresets = [
    { name: "HEK293T", type: "adherent", doubling: 20, maxDensity: 150000, maxPassage: 30 },
    { name: "HeLa", type: "adherent", doubling: 24, maxDensity: 120000, maxPassage: 30 },
    { name: "A549", type: "adherent", doubling: 22, maxDensity: 100000, maxPassage: 25 },
    { name: "Jurkat", type: "suspension", doubling: 26, maxDensity: 2000000, maxPassage: 40 },
  ];

  const [selectedPreset, setSelectedPreset] = useState("HEK293T");
  const [cellName, setCellName] = useState("HEK293T");
  const [cultureType, setCultureType] = useState("adherent");
  const [doublingTime, setDoublingTime] = useState("20");
  const [maxDensity, setMaxDensity] = useState("150000");
  const [maxPassage, setMaxPassage] = useState("30");
  const [currentPassage, setCurrentPassage] = useState("4");
  const [vesselId, setVesselId] = useState("6well");
  const [seedRatioPct, setSeedRatioPct] = useState("20");
  const [profileNotes, setProfileNotes] = useState("Kiểm tra Mycoplasma định kỳ mỗi 2 tuần. Tách trước khi quá 90% độ phủ.");

  const vessel = vesselOptions.find((v) => v.id === vesselId) || vesselOptions[0];

  const applyPreset = (name) => {
    const p = cellPresets.find((x) => x.name === name);
    if (!p) return;
    setSelectedPreset(p.name);
    setCellName(p.name);
    setCultureType(p.type);
    setDoublingTime(String(p.doubling));
    setMaxDensity(String(p.maxDensity));
    setMaxPassage(String(p.maxPassage));
  };

  const dt = parseFloat(doublingTime) || 24;
  const maxD = parseFloat(maxDensity) || 100000;
  const startPct = Math.min(95, Math.max(1, parseFloat(seedRatioPct) || 20));
  const targetPct = 85;
  const hoursToTarget = startPct < targetPct ? dt * Math.log2(targetPct / startPct) : 0;
  const daysToTarget = hoursToTarget / 24;

  const targetTotalCells = cultureType === "adherent" ? maxD * vessel.area : maxD * vessel.vol;
  const seedCells = targetTotalCells * (startPct / 100);

  const fmtCount = (n) => {
    if (!n || isNaN(n)) return "0";
    if (n >= 1e6) return (n / 1e6).toFixed(2) + " × 10⁶";
    if (n >= 1e4) return (n / 1e4).toFixed(2) + " × 10⁴";
    return Math.round(n).toLocaleString("vi-VN");
  };

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      {/* Chọn nhanh dòng tế bào */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {cellPresets.map((p) => {
          const active = selectedPreset === p.name;
          return (
            <button
              key={p.name}
              type="button"
              onClick={() => applyPreset(p.name)}
              className={
                "shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition " +
                (active
                  ? "text-white border-transparent shadow-sm"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700")
              }
              style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Thẻ dự báo cấy chuyển */}
      <div
        className="rounded-2xl p-4 border space-y-2.5"
        style={{
          backgroundColor: "color-mix(in srgb, var(--zolab-accent, #059669) 10%, transparent)",
          borderColor: "color-mix(in srgb, var(--zolab-accent, #059669) 28%, transparent)",
        }}
      >
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>Dự kiến đạt ~85% độ phủ ({cellName})</span>
          <span className="font-semibold" style={{ color: "var(--zolab-accent, #059669)" }}>
            P{currentPassage}/{maxPassage}
          </span>
        </div>
        <div className="text-2xl font-bold text-slate-900 dark:text-white">
          {hoursToTarget > 0 ? Math.round(hoursToTarget) + " giờ" : "Đã đạt ngưỡng"}{" "}
          {hoursToTarget > 0 && (
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              (~{daysToTarget.toFixed(1)} ngày)
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 text-xs">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Số tế bào gieo gợi ý</div>
            <div className="font-bold text-slate-900 dark:text-white mt-0.5">{fmtCount(seedCells)} tế bào</div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Thể tích môi trường</div>
            <div className="font-bold text-slate-900 dark:text-white mt-0.5">{vessel.vol} mL</div>
          </div>
        </div>
      </div>

      {/* Chọn dụng cụ nuôi và thông số */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3.5 shadow-sm">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Loại đĩa / bình nuôi</label>
          <select
            value={vesselId}
            onChange={(e) => setVesselId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white"
          >
            {vesselOptions.map((v) => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Doubling time (giờ)</label>
            <input
              type="number"
              inputMode="decimal"
              value={doublingTime}
              onChange={(e) => setDoublingTime(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Độ phủ ban đầu (%)</label>
            <input
              type="number"
              inputMode="numeric"
              value={seedRatioPct}
              onChange={(e) => setSeedRatioPct(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Passage hiện tại</label>
            <input
              type="number"
              inputMode="numeric"
              value={currentPassage}
              onChange={(e) => setCurrentPassage(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Passage tối đa</label>
            <input
              type="number"
              inputMode="numeric"
              value={maxPassage}
              onChange={(e) => setMaxPassage(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Ghi chú dòng tế bào</label>
          <textarea
            rows={2}
            value={profileNotes}
            onChange={(e) => setProfileNotes(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 resize-none"
          />
        </div>
      </div>
    </div>
  );
}

/* ==================== TRẠM BUỒNG ĐẾM NEUBAUER IMPROVED (HAEMOCYTOMETER STUDIO) ==================== */
function NeubauerWorkspace({ user }) {
  const [chamberMode, setChamberMode] = useState('large'); // 'large' (4 ô góc WBC/tế bào lớn) | 'center' (5 ô giữa RBC/bào tử)
  const [viabilityMode, setViabilityMode] = useState(false); // Chế độ Sống / Chết (Trypan Blue)
  const [dilutionType, setDilutionType] = useState('ratio'); // 'ratio' (1:n) | 'exp' (10^-n)
  const [dilutionVal, setDilutionVal] = useState('1'); // n trong 1:n hoặc -n trong 10^n
  const [sampleTotalMl, setSampleTotalMl] = useState('1'); // Tổng thể tích mẫu ban đầu (mL)
  const [unit, setUnit] = useState('mL'); // 'mL' | 'uL' | 'L'
  const [sampleName, setSampleName] = useState('Mẫu buồng đếm #01');

  // Dữ liệu đếm cho 4 ô lớn (C1..C4) và 5 ô trung bình vùng giữa (M1..M5)
  const [largeCounts, setLargeCounts] = useState([
    { id: 'C1', label: 'Ô góc trên trái (C1)', key: '1', live: 0, dead: 0 },
    { id: 'C2', label: 'Ô góc trên phải (C2)', key: '2', live: 0, dead: 0 },
    { id: 'C3', label: 'Ô góc dưới trái (C3)', key: '3', live: 0, dead: 0 },
    { id: 'C4', label: 'Ô góc dưới phải (C4)', key: '4', live: 0, dead: 0 },
  ]);

  const [centerCounts, setCenterCounts] = useState([
    { id: 'Ô 1', label: 'Góc trên trái (1)', key: '1', live: 0, dead: 0 },
    { id: 'Ô 5', label: 'Góc trên phải (5)', key: '2', live: 0, dead: 0 },
    { id: 'Ô 13', label: 'Ô trung tâm (13)', key: '3', live: 0, dead: 0 },
    { id: 'Ô 21', label: 'Góc dưới trái (21)', key: '4', live: 0, dead: 0 },
    { id: 'Ô 25', label: 'Góc dưới phải (25)', key: '5', live: 0, dead: 0 },
  ]);

  const [history, setHistory] = useState([]);
  const [savedCounts, setSavedCounts] = useState([]);

  useEffect(() => {
    if (!user) { setSavedCounts([]); return; }
    const q = query(collection(db, 'neubauer_counts'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedCounts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const activeList = chamberMode === 'large' ? largeCounts : centerCounts;
  const setActiveList = chamberMode === 'large' ? setLargeCounts : setCenterCounts;

  const incrementSquare = (index, type = 'live') => {
    if (index < 0 || index >= activeList.length) return;
    setActiveList(prev => prev.map((sq, i) => i === index ? { ...sq, [type]: sq[type] + 1 } : sq));
    setHistory(prev => [...prev, { chamberMode, index, type }]);
  };

  const setSquareDirect = (index, type, val) => {
    const num = Math.max(0, parseInt(val) || 0);
    setActiveList(prev => prev.map((sq, i) => i === index ? { ...sq, [type]: num } : sq));
  };

  const undoLast = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory(history.slice(0, -1));
    const setter = last.chamberMode === 'large' ? setLargeCounts : setCenterCounts;
    setter(prev => prev.map((sq, i) => i === last.index ? { ...sq, [last.type]: Math.max(0, sq[last.type] - 1) } : sq));
  };

  const resetAll = () => {
    setLargeCounts(largeCounts.map(s => ({ ...s, live: 0, dead: 0 })));
    setCenterCounts(centerCounts.map(s => ({ ...s, live: 0, dead: 0 })));
    setHistory([]);
  };

  // Bắt phím số 1 - 5 khi đang soi kính hiển vi
  useEffect(() => {
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const idx = parseInt(e.key) - 1;
      if (idx >= 0 && idx < activeList.length) {
        incrementSquare(idx, 'live');
      }
      if (e.key === 'Backspace' || e.key === 'z') undoLast();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  // Tính toán mật độ và độ sống
  const totalLive = activeList.reduce((sum, s) => sum + s.live, 0);
  const totalDead = viabilityMode ? activeList.reduce((sum, s) => sum + s.dead, 0) : 0;
  const totalAll = totalLive + totalDead;
  const viabilityPct = totalAll > 0 ? ((totalLive / totalAll) * 100).toFixed(1) : '0.0';
  const avgPerSquare = activeList.length > 0 ? (totalAll / activeList.length) : 0;

  // Hệ số pha loãng thực tế
  const parsedDil = parseFloat(dilutionVal);
  const dilutionFactor = dilutionType === 'ratio'
    ? (isFinite(parsedDil) && parsedDil > 0 ? parsedDil : 1)
    : (isFinite(parsedDil) ? Math.pow(10, Math.abs(parsedDil)) : 1);

  // Mật độ chuẩn tính trên mL:
  // - 4 ô lớn (1x1x0.1 mm = 0.1 mm3 = 10^-4 mL/ô): Trung bình 1 ô * 10^4 * Hệ số pha loãng
  // - 5 ô trung bình vùng giữa (tổng 5 ô = 0.02 mm3 = 2*10^-5 mL): Tổng 5 ô * 5*10^4 * Hệ số pha loãng
  const concPerMl = chamberMode === 'large'
    ? avgPerSquare * 10000 * dilutionFactor
    : totalAll * 50000 * dilutionFactor;

  const liveConcPerMl = chamberMode === 'large'
    ? (totalLive / activeList.length) * 10000 * dilutionFactor
    : totalLive * 50000 * dilutionFactor;

  const unitMultiplier = unit === 'mL' ? 1 : unit === 'uL' ? 1e-3 : 1000;
  const displayConc = concPerMl * unitMultiplier;
  const totalInSample = concPerMl * (parseFloat(sampleTotalMl) || 0);

  const saveNeubauerResult = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu kết quả buồng đếm lên Cloud!');
    await addDoc(collection(db, 'neubauer_counts'), {
      uid: user.uid,
      sampleName,
      mode: chamberMode === 'large' ? '4 ô lớn (WBC / Tế bào lớn)' : '5 ô giữa (RBC / Bào tử)',
      totalCount: totalAll,
      viability: viabilityMode ? `${viabilityPct}%` : 'Không đo',
      concPerMl: concPerMl.toExponential(2),
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu kết quả "${sampleName}" lên Cloud!`);
  };

  // Vẽ 1 thẻ ô đếm trên sơ đồ buồng Neubauer
  const renderSquareCard = (sq, idx, highlightColor) => (
    <div
      key={sq.id}
      className={`rounded-2xl border-2 p-3 flex flex-col justify-between transition ${highlightColor}`}
    >
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span>{sq.id}</span>
        <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px]">
          Phím {sq.key}
        </span>
      </div>

      {!viabilityMode ? (
        <button
          onClick={() => incrementSquare(idx, 'live')}
          className="my-2 py-3 rounded-xl bg-white/90 hover:bg-white border border-slate-200/80 active:scale-95 transition flex flex-col items-center justify-center shadow-sm"
        >
          <span className="text-3xl font-extrabold text-slate-900">{sq.live}</span>
          <span className="text-[10px] text-emerald-700 font-semibold mt-0.5">+1 Bấm đếm</span>
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-1.5 my-2">
          <button
            onClick={() => incrementSquare(idx, 'live')}
            className="p-2 rounded-xl bg-emerald-100/80 hover:bg-emerald-200/80 border border-emerald-300 active:scale-95 transition text-center"
          >
            <span className="text-[10px] font-bold text-emerald-800 block">Sống</span>
            <span className="text-xl font-extrabold text-emerald-950">{sq.live}</span>
          </button>
          <button
            onClick={() => incrementSquare(idx, 'dead')}
            className="p-2 rounded-xl bg-rose-100/80 hover:bg-rose-200/80 border border-rose-300 active:scale-95 transition text-center"
          >
            <span className="text-[10px] font-bold text-rose-800 block">Chết</span>
            <span className="text-xl font-extrabold text-rose-950">{sq.dead}</span>
          </button>
        </div>
      )}

      {/* Ô nhập tay trực tiếp nếu đã đếm sẵn trên giấy */}
      <div className="flex items-center justify-between gap-1 text-[10px] text-slate-500">
        <span>Nhập tay:</span>
        <input
          type="number"
          min="0"
          value={sq.live}
          onChange={e => setSquareDirect(idx, 'live', e.target.value)}
          className="w-14 p-1 border rounded bg-white text-center font-bold text-slate-800"
        />
        {viabilityMode && (
          <input
            type="number"
            min="0"
            value={sq.dead}
            onChange={e => setSquareDirect(idx, 'dead', e.target.value)}
            className="w-14 p-1 border rounded bg-white text-center font-bold text-rose-700"
          />
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Grid className="text-emerald-600" /> Trạm buồng đếm Neubauer Improved
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Mô phỏng trực quan lưới buồng đếm 3×3 mm, hỗ trợ đếm phím tắt, đo tỷ lệ sống/chết và quy đổi mật độ.</p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button onClick={undoLast} className="px-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold">
              Hoàn tác (-1)
            </button>
          )}
          <button onClick={resetAll} className="px-3 py-1.5 text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl flex items-center gap-1 font-semibold">
            <RotateCcw size={13} /> Đặt lại 0
          </button>
        </div>
      </div>

      {/* Không gian 2 cột: Sơ đồ buồng đếm bên trái + Thiết lập và Kết quả bên phải */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Cột trái (2/3): Sơ đồ lưới buồng đếm trực quan */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-500">
              {chamberMode === 'large'
                ? 'Sơ đồ toàn buồng 3×3 mm — Bấm vào 4 ô lớn ở góc hoặc nhấn phím [1–4]:'
                : 'Phóng to ô trung tâm (25 ô trung bình) — Bấm vào 5 ô chuẩn hoặc nhấn phím [1–5]:'}
            </span>
          </div>

          {chamberMode === 'large' ? (
            /* Lưới 3x3 mô phỏng buồng Neubauer với 4 ô lớn ở góc */
            <div className="grid grid-cols-3 gap-2.5 p-3 bg-slate-100/80 rounded-2xl border-2 border-slate-300">
              {/* Hàng 1: C1 - Lưới trên - C2 */}
              {renderSquareCard(largeCounts[0], 0, 'bg-emerald-50/90 border-emerald-400')}
              <div className="rounded-xl border border-dashed border-slate-300 bg-white/50 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                1 × 1 mm
              </div>
              {renderSquareCard(largeCounts[1], 1, 'bg-emerald-50/90 border-emerald-400')}

              {/* Hàng 2: Lưới trái - Ô trung tâm 5x5 - Lưới phải */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-white/50 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                1 × 1 mm
              </div>
              <div
                onClick={() => setChamberMode('center')}
                title="Bấm để chuyển sang đếm 5 ô trung bình vùng giữa"
                className="rounded-xl border-2 border-slate-300 bg-white hover:border-emerald-400 cursor-pointer p-2 flex flex-col items-center justify-center text-center transition"
              >
                <div className="grid grid-cols-5 gap-0.5 w-14 h-14 opacity-40">
                  {Array.from({ length: 25 }).map((_, i) => <div key={i} className="border border-slate-400" />)}
                </div>
                <span className="text-[10px] font-bold text-slate-600 mt-1.5">Vùng giữa (RBC / Bào tử)</span>
              </div>
              <div className="rounded-xl border border-dashed border-slate-300 bg-white/50 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                1 × 1 mm
              </div>

              {/* Hàng 3: C3 - Lưới dưới - C4 */}
              {renderSquareCard(largeCounts[2], 2, 'bg-emerald-50/90 border-emerald-400')}
              <div className="rounded-xl border border-dashed border-slate-300 bg-white/50 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                1 × 1 mm
              </div>
              {renderSquareCard(largeCounts[3], 3, 'bg-emerald-50/90 border-emerald-400')}
            </div>
          ) : (
            /* Lưới 5 ô trung bình vùng giữa (4 góc + 1 giữa) */
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-100/80 rounded-2xl border-2 border-slate-300">
              {renderSquareCard(centerCounts[0], 0, 'bg-teal-50/90 border-teal-400')}
              <div className="hidden sm:flex rounded-xl border border-dashed border-slate-300 bg-white/40 items-center justify-center text-[10px] text-slate-400">
                Ô 2 – 4
              </div>
              {renderSquareCard(centerCounts[1], 1, 'bg-teal-50/90 border-teal-400')}

              <div className="hidden sm:flex rounded-xl border border-dashed border-slate-300 bg-white/40 items-center justify-center text-[10px] text-slate-400">
                Ô 6 – 12
              </div>
              {renderSquareCard(centerCounts[2], 2, 'bg-emerald-50 border-emerald-500 shadow-sm')}
              <div className="hidden sm:flex rounded-xl border border-dashed border-slate-300 bg-white/40 items-center justify-center text-[10px] text-slate-400">
                Ô 14 – 20
              </div>

              {renderSquareCard(centerCounts[3], 3, 'bg-teal-50/90 border-teal-400')}
              <div className="hidden sm:flex rounded-xl border border-dashed border-slate-300 bg-white/40 items-center justify-center text-[10px] text-slate-400">
                Ô 22 – 24
              </div>
              {renderSquareCard(centerCounts[4], 4, 'bg-teal-50/90 border-teal-400')}
            </div>
          )}
        </div>

        {/* Cột phải (1/3): Cấu hình buồng đếm, Pha loãng và Bảng kết quả */}
        <div className="space-y-4">
          {/* Card 1: Cấu hình chế độ đếm */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
            <h3 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">1. Thiết lập vùng đếm</h3>
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl font-bold">
              <button
                onClick={() => setChamberMode('large')}
                className={`py-2 px-2 rounded-lg transition text-center ${chamberMode === 'large' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
              >
                4 ô lớn (WBC / TB lớn)
              </button>
              <button
                onClick={() => setChamberMode('center')}
                className={`py-2 px-2 rounded-lg transition text-center ${chamberMode === 'center' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
              >
                5 ô giữa (RBC / Bào tử)
              </button>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="font-semibold text-slate-700">Đếm Sống / Chết (Trypan Blue)</span>
              <button
                onClick={() => setViabilityMode(!viabilityMode)}
                className={`w-11 h-6 rounded-full transition p-0.5 ${viabilityMode ? 'bg-emerald-600' : 'bg-slate-300'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${viabilityMode ? 'translate-x-5' : ''}`} />
              </button>
            </div>
          </div>

          {/* Card 2: Tham số pha loãng */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
            <h3 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">2. Hệ số pha loãng và Thể tích</h3>
            <div className="flex items-center gap-2">
              <select
                value={dilutionType}
                onChange={e => setDilutionType(e.target.value)}
                className="shrink-0 p-2 border rounded-xl bg-slate-50 font-bold"
              >
                <option value="ratio">Tỷ lệ 1 : n</option>
                <option value="exp">Lũy thừa 10⁻ⁿ</option>
              </select>
              <input
                type="number"
                step="0.1"
                value={dilutionVal}
                onChange={e => setDilutionVal(e.target.value)}
                className="flex-1 min-w-0 w-full p-2 border rounded-xl font-bold text-center text-sm"
                placeholder="n"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600 font-medium">Tổng thể tích mẫu (mL):</span>
              <input
                type="number"
                step="0.1"
                value={sampleTotalMl}
                onChange={e => setSampleTotalMl(e.target.value)}
                className="w-24 p-1.5 border rounded-xl font-bold text-center"
              />
            </div>
          </div>

          {/* Card 3: Kết quả mật độ */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider font-bold opacity-85">Mật độ ước tính</span>
              <div className="flex bg-black/20 p-0.5 rounded-lg text-[10px] font-bold">
                {['mL', 'uL', 'L'].map(u => (
                  <button
                    key={u}
                    onClick={() => setUnit(u)}
                    className={`px-2 py-0.5 rounded ${unit === u ? 'bg-white text-emerald-900' : 'text-white/80'}`}
                  >
                    /{u === 'uL' ? 'µL' : u}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-3xl font-extrabold font-mono">
              {displayConc > 0 ? displayConc.toExponential(2) : '0.00'}
              <span className="text-xs font-sans font-normal ml-1.5 opacity-90">
                tế bào/{unit === 'uL' ? 'µL' : unit}
              </span>
            </div>

            {viabilityMode && (
              <div className="p-2.5 rounded-xl bg-white/15 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Tỷ lệ sống (Viability):</span>
                  <strong>{viabilityPct}%</strong>
                </div>
                <div className="flex justify-between">
                  <span>Mật độ tế bào sống:</span>
                  <strong className="font-mono">{liveConcPerMl.toExponential(2)} /mL</strong>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-white/20 grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="opacity-75 block">Tổng đã đếm:</span>
                <strong>{totalAll} (TB: {avgPerSquare.toFixed(1)}/ô)</strong>
              </div>
              <div>
                <span className="opacity-75 block">Tổng trong {sampleTotalMl} mL:</span>
                <strong className="font-mono">{totalInSample > 0 ? totalInSample.toExponential(2) : '0'}</strong>
              </div>
            </div>
          </div>

          {/* Lưu kết quả */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <input
              value={sampleName}
              onChange={e => setSampleName(e.target.value)}
              placeholder="Tên mẫu / Ký hiệu..."
              className="w-full p-2 border rounded-xl text-xs font-semibold"
            />
            <button
              onClick={saveNeubauerResult}
              disabled={totalAll === 0}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Lưu kết quả lên Cloud
            </button>
          </div>
        </div>
      </div>

      {/* Lịch sử kết quả buồng đếm đã lưu */}
      {savedCounts.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Lịch sử đếm buồng Neubauer ({savedCounts.length})</h3>
          <div className="space-y-2">
            {savedCounts.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <strong className="text-slate-900 mr-2">{item.sampleName}</strong>
                  <span className="text-slate-500 mr-2">[{item.mode}]</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold">
                    {item.concPerMl} tế bào/mL
                  </span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'neubauer_counts', item.id))} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 9. ĐẾM KHUẨN LẠC AI + TÍNH CFU/mL + CLOUD ==================== */
function ColonyTool({ user }) {
  const [imageSrc, setImageSrc] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [points, setPoints] = useState([]);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('zolab_gemini_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiStatus, setAiStatus] = useState('');

  // Thông số tính CFU/mL và Lưu Project
  const [plateName, setPlateName] = useState('Đĩa Petri #1');
  const [dilutionExp, setDilutionExp] = useState('-4'); // 10^-4
  const [platedVol, setPlatedVol] = useState('0.1'); // 0.1 mL (100 µL)
  const [savedPlates, setSavedPlates] = useState([]);
  const imgRef = useRef(null);

  useEffect(() => {
    if (!user) { setSavedPlates([]); return; }
    const q = query(collection(db, 'colony_counts'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedPlates(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const handleSaveKey = (val) => {
    setApiKey(val);
    localStorage.setItem('zolab_gemini_key', val.trim());
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageSrc(URL.createObjectURL(file));
    setImageMime(file.type || 'image/jpeg');
    setPoints([]);
    setAiStatus('');

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.split(',')[1];
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  // Bấm thủ công trên ảnh để thêm điểm; bấm trúng điểm có sẵn để xóa điểm đó
  const handleImageClick = (e) => {
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Kiểm tra nếu bấm gần điểm đã có (trong bán kính 1.8%) thì xóa điểm đó
    const hitIdx = points.findIndex(pt => Math.hypot(pt.x - x, pt.y - y) < 1.8);
    if (hitIdx !== -1) {
      setPoints(points.filter((_, i) => i !== hitIdx));
    } else {
      setPoints([...points, { x, y, source: 'manual' }]);
    }
  };

  // Gọi Gemini Vision AI tự động nhận diện tọa độ từng khuẩn lạc
  const runAiColonyDetect = async () => {
    if (!imageBase64) return;
    if (!apiKey.trim()) {
      setShowKeyInput(true);
      setAiStatus('Vui lòng dán Gemini API Key miễn phí bên trên trước khi chạy AI.');
      return;
    }

    setIsAnalyzing(true);
    setAiStatus('AI đang phân tích ảnh đĩa Petri và xác định tọa độ khuẩn lạc...');

    try {
      const prompt = `Bạn là trợ lý phòng thí nghiệm vi sinh. Hãy tìm tất cả các khuẩn lạc (bacterial/fungal colonies) nhìn thấy rõ trên đĩa Petri trong ảnh này. Bỏ qua viền đĩa thạch, bọt khí hoặc chữ viết tay trên nắp đĩa.
Trả về DUY NHẤT một mảng JSON hợp lệ (không giải thích thêm, không bọc markdown) gồm tọa độ phần trăm (x, y từ 0 đến 100 tính từ góc trên bên trái ảnh) của tâm mỗi khuẩn lạc, theo định dạng:
[{"x": 45.2, "y": 31.8}, {"x": 52.0, "y": 60.4}]`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${getActiveAiConfig().model}:generateContent?key=${apiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: imageMime, data: imageBase64 } }
              ]
            }],
            generationConfig: { temperature: 0.1 }
          })
        }
      );

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const cleanedJson = rawText.replace(/```json|```/g, '').trim();
      const detected = JSON.parse(cleanedJson);

      if (Array.isArray(detected)) {
        const formatted = detected
          .filter(p => typeof p.x === 'number' && typeof p.y === 'number')
          .map(p => ({ x: p.x, y: p.y, source: 'ai' }));
        setPoints(formatted);
        setAiStatus(`AI đã tự động nhận diện ${formatted.length} khuẩn lạc. Bạn có thể bấm trực tiếp lên ảnh để thêm hoặc xóa bớt điểm.`);
      } else {
        throw new Error('AI không trả về danh sách tọa độ hợp lệ.');
      }
    } catch (err) {
      setAiStatus('Lỗi nhận diện AI: ' + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Tính mật độ CFU/mL: Số khuẩn lạc / (Thể tích cấy mL * Hệ số pha loãng 10^exp)
  const exp = parseFloat(dilutionExp);
  const vol = parseFloat(platedVol);
  const cfuPerMl = (points.length > 0 && isFinite(exp) && vol > 0)
    ? points.length / (vol * Math.pow(10, exp))
    : 0;

  const savePlateResult = async () => {
    if (!user) return alert("Hãy đăng nhập Google ở thanh bên trái để lưu kết quả đĩa đếm lên Cloud.");
    await addDoc(collection(db, 'colony_counts'), {
      uid: user.uid,
      plateName,
      count: points.length,
      dilutionExp,
      platedVol,
      cfuPerMl: cfuPerMl.toExponential(2),
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu kết quả "${plateName}" (${points.length} khuẩn lạc) lên Cloud!`);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Camera className="text-blue-600" /> Đếm khuẩn lạc bằng AI và Tính CFU/mL
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowKeyInput(!showKeyInput)}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
            >
              {apiKey ? '✓ Đã cấu hình API Key' : 'Cài đặt Gemini API Key'}
            </button>
            <span className="px-3 py-1.5 bg-emerald-100 text-emerald-900 rounded-xl text-sm font-bold">
              Tổng: {points.length} khuẩn lạc
            </span>
          </div>
        </div>

        {/* Ô nhập Gemini API Key */}
        {showKeyInput && (
          <div className="mb-4 p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Dán Google Gemini API Key (miễn phí tại aistudio.google.com/apikey):
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={e => handleSaveKey(e.target.value)}
                placeholder="AIzaSy..."
                className="flex-1 p-2 border rounded-lg text-xs bg-white font-mono"
              />
              <button onClick={() => setShowKeyInput(false)} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold">
                Lưu Key
              </button>
            </div>
            <p className="text-[11px] text-slate-500">Key được lưu cục bộ trên trình duyệt của máy bạn, không đẩy lên mã nguồn công khai.</p>
          </div>
        )}

        {/* Thanh công cụ thao tác nhanh */}
        {imageSrc && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
            <button
              onClick={runAiColonyDetect}
              disabled={isAnalyzing}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              <Dna size={15} /> {isAnalyzing ? 'AI đang đếm khuẩn lạc...' : 'Đếm tự động bằng AI'}
            </button>

            <div className="flex items-center gap-2">
              {points.length > 0 && (
                <>
                  <button onClick={() => setPoints(points.slice(0, -1))} className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 hover:bg-slate-100 rounded-lg">
                    Hoàn tác
                  </button>
                  <button onClick={() => setPoints([])} className="px-2.5 py-1.5 text-xs bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 rounded-lg">
                    Xóa hết chấm
                  </button>
                </>
              )}
              <label className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer font-medium">
                Đổi ảnh khác
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>
        )}

        {aiStatus && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 text-blue-800 text-xs rounded-xl">
            {aiStatus}
          </div>
        )}

        {!imageSrc ? (
          <label className="border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition">
            <Upload size={32} className="text-slate-400 mb-2" />
            <span className="text-sm font-semibold text-slate-700">Tải ảnh đĩa Petri lên để AI tự động đếm hoặc chấm tay</span>
            <span className="text-xs text-slate-400 mt-1">Hỗ trợ ảnh chụp từ điện thoại / máy ảnh (JPG, PNG)</span>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="relative inline-block overflow-hidden rounded-xl border border-slate-200 cursor-crosshair select-none">
              <img ref={imgRef} src={imageSrc} alt="Petri dish" onClick={handleImageClick} className="max-h-[500px] w-auto block" />
              {points.map((pt, idx) => (
                <span
                  key={idx}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  className={`absolute w-3.5 h-3.5 -ml-1.5 -mt-1.5 border-2 border-white rounded-full shadow pointer-events-none ${
                    pt.source === 'ai' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              *Chú thích: Chấm <span className="text-emerald-600 font-bold">xanh lá</span> do AI tự nhận diện; chấm <span className="text-rose-600 font-bold">đỏ</span> do bạn chấm thêm. Bấm vào khoảng trống để thêm chấm, bấm đè lên chấm có sẵn để xóa chấm đó.
            </p>
          </div>
        )}

        {/* Bảng quy đổi CFU/mL và Lưu kết quả */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tên mẫu / Đĩa Petri</label>
            <input value={plateName} onChange={e => setPlateName(e.target.value)} className="w-full p-2 border rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Độ pha loãng (10ˣ)</label>
            <input type="number" value={dilutionExp} onChange={e => setDilutionExp(e.target.value)} className="w-full p-2 border rounded-xl text-sm" placeholder="-4" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Thể tích cấy (mL)</label>
            <input type="number" step="0.01" value={platedVol} onChange={e => setPlatedVol(e.target.value)} className="w-full p-2 border rounded-xl text-sm" placeholder="0.1" />
          </div>
          <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl">
            <span className="text-[11px] text-blue-700 block">Mật độ ước tính:</span>
            <strong className="text-sm text-blue-950">{cfuPerMl > 0 ? `${cfuPerMl.toExponential(2)} CFU/mL` : '—'}</strong>
          </div>
        </div>

        <button
          onClick={savePlateResult}
          className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus size={14} /> Lưu kết quả đĩa này lên Cloud
        </button>
      </div>

      {/* Lịch sử các đĩa đã đếm */}
      {savedPlates.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-base text-slate-900 mb-3">Lịch sử đĩa Petri đã lưu</h3>
          <div className="space-y-2">
            {savedPlates.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-sm">
                <div>
                  <strong className="text-slate-900">{p.plateName}</strong>
                  <span className="text-xs text-slate-500 ml-2">
                    ({p.count} khuẩn lạc • Pha loãng 10^{p.dilutionExp} • Cấy {p.platedVol} mL)
                  </span>
                  <span className="ml-2 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    {p.cfuPerMl} CFU/mL
                  </span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'colony_counts', p.id))} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TRẠM ĐO ĐẠC HÌNH THÁI và KÍCH THƯỚC MẪU VẬT (IMAGE MEASURER STUDIO) ==================== */
function ImageMeasurerWorkspace({ user }) {
  const unitFactorsToMm = {
    um: 0.001,
    mm: 1,
    cm: 10,
    m: 1000
  };

  const unitLabels = {
    um: 'µm',
    mm: 'mm',
    cm: 'cm',
    m: 'm'
  };

  // State ảnh và hiển thị
  const [projectTitle, setProjectTitle] = useState('Đo kích thước mẫu #01');
  const [imageSrc, setImageSrc] = useState(null);
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [showScaleBar, setShowScaleBar] = useState(true);

  // State hiệu chuẩn tỷ lệ (Scale)
  const [scaleMode, setScaleMode] = useState('line'); // 'line' | 'direct'
  const [unit, setUnit] = useState('mm'); // 'um' | 'mm' | 'cm' | 'm'
  const [refLine, setRefLine] = useState(null); // { x1, y1, x2, y2 } theo % (0..100)
  const [refRealLen, setRefRealLen] = useState('50');
  const [directUnitPerPx, setDirectUnitPerPx] = useState('0.05');

  // State công cụ vẽ đo đạc
  const [activeTool, setActiveTool] = useState('calibrate'); // 'calibrate' | 'line' | 'circle' | 'box' | 'polyline' | 'label'
  const [shapes, setShapes] = useState([]); // Danh sách các đối tượng đã đo
  const [draftShape, setDraftShape] = useState(null);
  const [polyPoints, setPolyPoints] = useState([]); // Các điểm đang vẽ cho Polyline
  const [labelText, setLabelText] = useState('Vòng vô khuẩn');
  const [savedMeasurements, setSavedMeasurements] = useState([]);

  const imgRef = useRef(null);

  useEffect(() => {
    if (!user) { setSavedMeasurements([]); return; }
    const q = query(collection(db, 'image_measurements'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedMeasurements(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setShapes([]);
    setRefLine(null);
    setPolyPoints([]);
    setActiveTool('calibrate');
  };

  // Tạo ảnh mẫu cây mầm + thước kẻ 50 mm + đĩa kháng khuẩn để thử nghiệm ngay
  const loadSampleImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 720, 540);

    // Đĩa Petri ở nửa trên bên trái
    ctx.beginPath();
    ctx.arc(210, 210, 145, 0, Math.PI * 2);
    ctx.fillStyle = '#fef3c7';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();

    // Vòng vô khuẩn + khoanh giấy kháng sinh
    ctx.beginPath();
    ctx.arc(210, 210, 62, 0, Math.PI * 2);
    ctx.fillStyle = '#fffbeb';
    ctx.fill();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(210, 210, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.stroke();

    // Cây mầm bên phải
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(450, 140);
    ctx.quadraticCurveTo(490, 210, 595, 255);
    ctx.stroke();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(438, 130, 18, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(445, 152, 16, 9, 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Thước kẻ chuẩn 100 mm ở phía dưới (từ x=160 đến x=560 -> 400 px = 100 mm)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(140, 415, 440, 55);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(140, 415, 440, 55);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px sans-serif';
    for (let mm = 0; mm <= 100; mm += 5) {
      const x = 160 + mm * 4;
      const isMajor = mm % 10 === 0;
      ctx.beginPath();
      ctx.moveTo(x, 415);
      ctx.lineTo(x, isMajor ? 436 : 426);
      ctx.stroke();
      if (isMajor) {
        ctx.fillText(String(mm), x - 7, 452);
      }
    }
    ctx.fillText('mm', 562, 452);

    const url = canvas.toDataURL('image/png');
    setImageSrc(url);
    setProjectTitle('Mẫu đo vòng vô khuẩn và chiều dài mầm (Demo)');
    setRefLine({ x1: 22.22, y1: 78.5, x2: 77.78, y2: 78.5 });
    setRefRealLen('100');
    setUnit('mm');
    setScaleMode('line');
    setShapes([
      { id: 1, type: 'circle', name: 'Vòng vô khuẩn #1', x1: 29.17, y1: 38.89, x2: 37.78, y2: 38.89 },
    ]);
    setActiveTool('line');
  };

  // Tính hệ số quy đổi: 1% chiều rộng ảnh và 1% chiều cao ảnh tương ứng bao nhiêu đơn vị thực tế
  const imgW = naturalSize.w || 800;
  const imgH = naturalSize.h || 600;

  let unitsPerPx = 0;
  if (scaleMode === 'direct') {
    unitsPerPx = Math.max(0, parseFloat(directUnitPerPx) || 0);
  } else if (refLine) {
    const dxPx = ((refLine.x2 - refLine.x1) / 100) * imgW;
    const dyPx = ((refLine.y2 - refLine.y1) / 100) * imgH;
    const distPx = Math.hypot(dxPx, dyPx);
    const realVal = parseFloat(refRealLen) || 0;
    if (distPx > 0 && realVal > 0) {
      unitsPerPx = realVal / distPx;
    }
  }

  const isCalibrated = unitsPerPx > 0;

  const getPctCoords = (e) => {
    const rect = imgRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handlePointerDown = (e) => {
    if (!imgRef.current) return;
    const pt = getPctCoords(e);

    if (activeTool === 'label') {
      if (!labelText.trim()) return;
      setShapes([
        ...shapes,
        { id: Date.now(), type: 'label', name: labelText.trim(), x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y }
      ]);
      return;
    }

    if (activeTool === 'polyline') {
      setPolyPoints(prev => [...prev, pt]);
      return;
    }

    setDraftShape({
      type: activeTool,
      x1: pt.x,
      y1: pt.y,
      x2: pt.x,
      y2: pt.y
    });
  };

  const handlePointerMove = (e) => {
    if (!draftShape || !imgRef.current) return;
    const pt = getPctCoords(e);
    setDraftShape(prev => ({ ...prev, x2: pt.x, y2: pt.y }));
  };

  const handlePointerUp = () => {
    if (!draftShape) return;
    const moved = Math.hypot(draftShape.x2 - draftShape.x1, draftShape.y2 - draftShape.y1);
    if (moved > 0.5) {
      if (draftShape.type === 'calibrate') {
        setRefLine({ x1: draftShape.x1, y1: draftShape.y1, x2: draftShape.x2, y2: draftShape.y2 });
        setScaleMode('line');
      } else {
        const typeNames = { line: 'Đo đoạn thẳng', circle: 'Đo hình tròn', box: 'Đo khung diện tích' };
        setShapes(prev => [
          ...prev,
          {
            id: Date.now(),
            type: draftShape.type,
            name: `${typeNames[draftShape.type] || 'Mẫu đo'} #${prev.length + 1}`,
            x1: draftShape.x1,
            y1: draftShape.y1,
            x2: draftShape.x2,
            y2: draftShape.y2
          }
        ]);
      }
    }
    setDraftShape(null);
  };

  const finishPolyline = () => {
    if (polyPoints.length < 2) {
      setPolyPoints([]);
      return;
    }
    setShapes(prev => [
      ...prev,
      {
        id: Date.now(),
        type: 'polyline',
        name: `Đường gấp khúc #${prev.length + 1}`,
        points: polyPoints
      }
    ]);
    setPolyPoints([]);
  };

  // Tính toán thông số thực tế cho từng đối tượng đã đo
  const evaluateShape = (sh) => {
    const uLabel = unitLabels[unit] || unit;
    if (sh.type === 'label') {
      return { primary: sh.name, secondary: 'Ghi chú trực tiếp' };
    }
    if (sh.type === 'polyline' && Array.isArray(sh.points)) {
      let totalPx = 0;
      for (let i = 1; i < sh.points.length; i++) {
        const dx = ((sh.points[i].x - sh.points[i - 1].x) / 100) * imgW;
        const dy = ((sh.points[i].y - sh.points[i - 1].y) / 100) * imgH;
        totalPx += Math.hypot(dx, dy);
      }
      if (!isCalibrated) return { primary: `${Math.round(totalPx)} px`, secondary: 'Chưa hiệu chuẩn thước' };
      const len = totalPx * unitsPerPx;
      return { primary: `${len.toFixed(2)} ${uLabel}`, secondary: `${sh.points.length} điểm nối` };
    }

    const dxPx = ((sh.x2 - sh.x1) / 100) * imgW;
    const dyPx = ((sh.y2 - sh.y1) / 100) * imgH;
    const distPx = Math.hypot(dxPx, dyPx);

    if (sh.type === 'line') {
      if (!isCalibrated) return { primary: `${Math.round(distPx)} px`, secondary: 'Chưa hiệu chuẩn thước' };
      const len = distPx * unitsPerPx;
      return { primary: `${len.toFixed(2)} ${uLabel}`, secondary: `${Math.round(distPx)} px` };
    }

    if (sh.type === 'circle') {
      // Kéo từ tâm ra viền => bán kính r = distPx
      if (!isCalibrated) return { primary: `ĐK: ${Math.round(distPx * 2)} px`, secondary: 'Chưa hiệu chuẩn' };
      const r = distPx * unitsPerPx;
      const d = r * 2;
      const area = Math.PI * r * r;
      return {
        primary: `ĐK: ${d.toFixed(2)} ${uLabel}`,
        secondary: `Diện tích: ${area.toFixed(2)} ${uLabel}²`
      };
    }

    if (sh.type === 'box') {
      const wPx = Math.abs(dxPx);
      const hPx = Math.abs(dyPx);
      if (!isCalibrated) return { primary: `${Math.round(wPx)} × ${Math.round(hPx)} px`, secondary: 'Chưa hiệu chuẩn' };
      const wReal = wPx * unitsPerPx;
      const hReal = hPx * unitsPerPx;
      const area = wReal * hReal;
      return {
        primary: `${wReal.toFixed(2)} × ${hReal.toFixed(2)} ${uLabel}`,
        secondary: `Diện tích: ${area.toFixed(2)} ${uLabel}²`
      };
    }

    return { primary: '—', secondary: '' };
  };

  // Xuất ảnh kèm kết quả đo ra file PNG
  const exportMeasuredPng = () => {
    if (!imgRef.current) return;
    const img = imgRef.current;
    const canvas = document.createElement('canvas');
    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 600;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(img, 0, 0, w, h);
    ctx.filter = 'none';

    ctx.lineWidth = Math.max(2, Math.round(w / 280));
    ctx.font = `bold ${Math.max(13, Math.round(w / 42))}px sans-serif`;

    shapes.forEach(sh => {
      const res = evaluateShape(sh);
      const x1 = (sh.x1 / 100) * w;
      const y1 = (sh.y1 / 100) * h;
      const x2 = (sh.x2 / 100) * w;
      const y2 = (sh.y2 / 100) * h;

      ctx.strokeStyle = '#10b981';
      ctx.fillStyle = '#10b981';

      if (sh.type === 'line') {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.fillText(`${sh.name}: ${res.primary}`, (x1 + x2) / 2, (y1 + y2) / 2 - 8);
      } else if (sh.type === 'circle') {
        const r = Math.hypot(x2 - x1, y2 - y1);
        ctx.beginPath();
        ctx.arc(x1, y1, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillText(`${sh.name} (${res.primary})`, x1 - r, y1 - r - 6);
      } else if (sh.type === 'box') {
        ctx.strokeRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
        ctx.fillText(`${sh.name}: ${res.primary}`, Math.min(x1, x2), Math.min(y1, y2) - 6);
      } else if (sh.type === 'polyline' && sh.points) {
        ctx.beginPath();
        sh.points.forEach((p, idx) => {
          const px = (p.x / 100) * w;
          const py = (p.y / 100) * h;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        const last = sh.points[sh.points.length - 1];
        ctx.fillText(`${sh.name}: ${res.primary}`, (last.x / 100) * w + 6, (last.y / 100) * h);
      } else if (sh.type === 'label') {
        ctx.fillStyle = '#f59e0b';
        ctx.fillText(`← ${sh.name}`, x1, y1);
      }
    });

    // Vẽ Scale Bar ở góc dưới phải nếu được bật
    if (showScaleBar && isCalibrated) {
      const targetBarUnits = Number((w * unitsPerPx * 0.18).toPrecision(1)) || 10;
      const barPx = targetBarUnits / unitsPerPx;
      const pad = Math.max(20, Math.round(w * 0.03));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fillRect(w - barPx - pad - 12, h - pad - 28, barPx + 24, 34);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w - barPx - pad, h - pad - 8, barPx, 4);
      ctx.fillText(`${targetBarUnits} ${unitLabels[unit]}`, w - barPx - pad, h - pad - 13);
    }

    const link = document.createElement('a');
    link.download = `${projectTitle.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const exportCsv = () => {
    const header = 'Ten doi tuong,Loai do,Ket qua chinh,Thong tin bo sung\n';
    const rows = shapes.map(sh => {
      const res = evaluateShape(sh);
      return `"${sh.name}","${sh.type}","${res.primary}","${res.secondary}"`;
    }).join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectTitle.replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  const saveToCloud = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu kết quả đo lên Cloud!');
    const summary = shapes.map(sh => `${sh.name}: ${evaluateShape(sh).primary}`).join(' | ');
    await addDoc(collection(db, 'image_measurements'), {
      uid: user.uid,
      title: projectTitle,
      summary: summary || 'Đã lưu phiên đo kích thước',
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu kết quả "${projectTitle}" lên Cloud!`);
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Ruler className="text-emerald-600" /> Trạm đo kích thước và Hình thái mẫu vật
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Hiệu chuẩn thước tỷ lệ (µm, mm, cm) và đo chiều dài, đường kính, diện tích trực tiếp trên ảnh.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={loadSampleImage}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold transition"
          >
            + Nạp ảnh mẫu thử nghiệm
          </button>
          {imageSrc && (
            <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 cursor-pointer font-semibold text-slate-700">
              Đổi ảnh khác
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          )}
        </div>
      </div>

      {!imageSrc ? (
        <label className="bg-white border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-2xl p-12 flex flex-col items-center justify-center text-center cursor-pointer transition shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mb-3">
            <Upload size={26} />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Tải ảnh mẫu vật, đĩa thạch hoặc ảnh kính hiển vi lên để đo</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md">
            Hỗ trợ đo vòng kháng khuẩn, chiều dài rễ/thân mầm, kích thước tế bào, bào tử và băng điện di.
          </p>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Cột trái (7/12): Bảng vẽ tương tác và Chỉnh ảnh */}
          <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                value={projectTitle}
                onChange={e => setProjectTitle(e.target.value)}
                className="font-bold text-sm text-slate-900 outline-none border-b border-transparent focus:border-emerald-500 flex-1 min-w-[160px]"
              />
              <div className="flex items-center gap-1.5 text-xs">
                <button onClick={exportMeasuredPng} className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold">
                  Xuất ảnh .PNG
                </button>
                {shapes.length > 0 && (
                  <button onClick={() => setShapes([])} className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-semibold">
                    Xóa nét đo
                  </button>
                )}
              </div>
            </div>

            {/* Thanh công cụ chọn chế độ vẽ */}
            <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              {[
                { id: 'calibrate', label: '1. Kéo thước chuẩn' },
                { id: 'line', label: 'Đo đoạn thẳng' },
                { id: 'circle', label: 'Đo đường kính / Tròn' },
                { id: 'box', label: 'Đo khung diện tích' },
                { id: 'polyline', label: 'Đường gấp khúc' },
                { id: 'label', label: 'Gắn nhãn' },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => { setActiveTool(t.id); setPolyPoints([]); }}
                  className={`px-2.5 py-1.5 rounded-lg font-bold transition ${
                    activeTool === t.id
                      ? t.id === 'calibrate'
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTool === 'polyline' && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                <span className="text-emerald-900 font-medium">
                  Bấm từng điểm dọc theo đường cong cần đo ({polyPoints.length} điểm đã chấm).
                </span>
                <button onClick={finishPolyline} className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold">
                  ✓ Hoàn tất đường đo
                </button>
              </div>
            )}

            {activeTool === 'label' && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-600">Nội dung nhãn:</span>
                <input
                  value={labelText}
                  onChange={e => setLabelText(e.target.value)}
                  className="flex-1 p-1.5 border rounded-lg font-semibold"
                />
              </div>
            )}

            {/* Vùng ảnh và Lớp SVG vẽ vector */}
            <div className="bg-slate-950 rounded-2xl p-3 flex justify-center overflow-hidden">
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="relative inline-block cursor-crosshair select-none touch-none"
              >
                <img
                  ref={imgRef}
                  src={imageSrc}
                  alt="Measurement specimen"
                  onLoad={e => setNaturalSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
                  style={{
                    filter: `brightness(${brightness}%) contrast(${contrast}%)`,
                    transform: `rotate(${rotation}deg)`
                  }}
                  className="max-h-[430px] w-auto rounded-lg block pointer-events-none"
                />

                {/* Lớp SVG hiển thị thước chuẩn + tất cả hình đã đo */}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
                  {/* Đường thước chuẩn (Màu xanh dương) */}
                  {refLine && (
                    <g>
                      <line x1={refLine.x1} y1={refLine.y1} x2={refLine.x2} y2={refLine.y2} stroke="#0284c7" strokeWidth="0.7" />
                      <circle cx={refLine.x1} cy={refLine.y1} r="1.1" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.3" />
                      <circle cx={refLine.x2} cy={refLine.y2} r="1.1" fill="#38bdf8" stroke="#0f172a" strokeWidth="0.3" />
                    </g>
                  )}

                  {/* Các đối tượng đã đo xong (Màu xanh ngọc Emerald) */}
                  {shapes.map(sh => {
                    if (sh.type === 'line') {
                      return (
                        <g key={sh.id}>
                          <line x1={sh.x1} y1={sh.y1} x2={sh.x2} y2={sh.y2} stroke="#10b981" strokeWidth="0.65" />
                          <circle cx={sh.x1} cy={sh.y1} r="0.9" fill="#10b981" />
                          <circle cx={sh.x2} cy={sh.y2} r="0.9" fill="#10b981" />
                        </g>
                      );
                    }
                    if (sh.type === 'circle') {
                      const r = Math.hypot(sh.x2 - sh.x1, sh.y2 - sh.y1);
                      return (
                        <g key={sh.id}>
                          <circle cx={sh.x1} cy={sh.y1} r={r} fill="rgba(16, 185, 129, 0.12)" stroke="#10b981" strokeWidth="0.6" />
                          <line x1={sh.x1} y1={sh.y1} x2={sh.x2} y2={sh.y2} stroke="#10b981" strokeWidth="0.4" strokeDasharray="1 1" />
                        </g>
                      );
                    }
                    if (sh.type === 'box') {
                      return (
                        <rect
                          key={sh.id}
                          x={Math.min(sh.x1, sh.x2)}
                          y={Math.min(sh.y1, sh.y2)}
                          width={Math.abs(sh.x2 - sh.x1)}
                          height={Math.abs(sh.y2 - sh.y1)}
                          fill="rgba(16, 185, 129, 0.12)"
                          stroke="#10b981"
                          strokeWidth="0.6"
                        />
                      );
                    }
                    if (sh.type === 'polyline' && sh.points) {
                      const ptsStr = sh.points.map(p => `${p.x},${p.y}`).join(' ');
                      return <polyline key={sh.id} fill="none" stroke="#10b981" strokeWidth="0.65" points={ptsStr} />;
                    }
                    return null;
                  })}

                  {/* Đường gấp khúc đang chấm dở */}
                  {polyPoints.length > 0 && (
                    <polyline
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="0.6"
                      strokeDasharray="1 1"
                      points={polyPoints.map(p => `${p.x},${p.y}`).join(' ')}
                    />
                  )}

                  {/* Nét đang kéo chuột */}
                  {draftShape && (
                    <>
                      {(draftShape.type === 'line' || draftShape.type === 'calibrate') && (
                        <line
                          x1={draftShape.x1}
                          y1={draftShape.y1}
                          x2={draftShape.x2}
                          y2={draftShape.y2}
                          stroke={draftShape.type === 'calibrate' ? '#38bdf8' : '#34d399'}
                          strokeWidth="0.65"
                          strokeDasharray="1 1"
                        />
                      )}
                      {draftShape.type === 'circle' && (
                        <circle
                          cx={draftShape.x1}
                          cy={draftShape.y1}
                          r={Math.hypot(draftShape.x2 - draftShape.x1, draftShape.y2 - draftShape.y1)}
                          fill="rgba(52, 211, 153, 0.15)"
                          stroke="#34d399"
                          strokeWidth="0.6"
                        />
                      )}
                      {draftShape.type === 'box' && (
                        <rect
                          x={Math.min(draftShape.x1, draftShape.x2)}
                          y={Math.min(draftShape.y1, draftShape.y2)}
                          width={Math.abs(draftShape.x2 - draftShape.x1)}
                          height={Math.abs(draftShape.y2 - draftShape.y1)}
                          fill="rgba(52, 211, 153, 0.15)"
                          stroke="#34d399"
                          strokeWidth="0.6"
                        />
                      )}
                    </>
                  )}
                </svg>

                {/* Nhãn chữ nổi trên ảnh */}
                {shapes.filter(s => s.type === 'label').map(lbl => (
                  <span
                    key={lbl.id}
                    style={{ left: `${lbl.x1}%`, top: `${lbl.y1}%` }}
                    className="absolute -translate-y-1/2 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold shadow pointer-events-none"
                  >
                    ← {lbl.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Thanh chỉnh sáng / tương phản / xoay ảnh */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px]">
              <div>
                <span className="font-semibold text-slate-600 block">Độ sáng: {brightness}%</span>
                <input type="range" min="50" max="180" value={brightness} onChange={e => setBrightness(Number(e.target.value))} className="w-full accent-emerald-600" />
              </div>
              <div>
                <span className="font-semibold text-slate-600 block">Tương phản: {contrast}%</span>
                <input type="range" min="50" max="200" value={contrast} onChange={e => setContrast(Number(e.target.value))} className="w-full accent-emerald-600" />
              </div>
              <button
                onClick={() => setRotation((rotation + 90) % 360)}
                className="px-2 py-1.5 rounded-lg border bg-white hover:bg-slate-100 font-bold text-slate-700"
              >
                ↻ Xoay 90° ({rotation}°)
              </button>
              <label className="flex items-center justify-center gap-1.5 font-bold text-slate-700 cursor-pointer bg-white border rounded-lg px-2">
                <input type="checkbox" checked={showScaleBar} onChange={e => setShowScaleBar(e.target.checked)} className="accent-emerald-600" />
                Hiện Scale Bar
              </label>
            </div>
          </div>

          {/* Cột phải (5/12): Hiệu chuẩn thước và Bảng kết quả đo */}
          <div className="lg:col-span-5 space-y-4">
            {/* Card 1: Hiệu chuẩn tỷ lệ thước */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">1. Hiệu chuẩn tỷ lệ (Scale)</h3>
                <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${isCalibrated ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {isCalibrated ? `✓ ${unitsPerPx.toFixed(4)} ${unitLabels[unit]}/px` : 'Chưa hiệu chuẩn'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl font-bold">
                <button
                  onClick={() => { setScaleMode('line'); setActiveTool('calibrate'); }}
                  className={`py-1.5 rounded-lg transition ${scaleMode === 'line' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500'}`}
                >
                  Đường tham chiếu
                </button>
                <button
                  onClick={() => setScaleMode('direct')}
                  className={`py-1.5 rounded-lg transition ${scaleMode === 'direct' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500'}`}
                >
                  Nhập Unit / px
                </button>
              </div>

              {scaleMode === 'line' ? (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-500">
                    Kéo đường màu xanh dương dọc theo vật chuẩn trên ảnh (VD: thước kẻ, đường kính đĩa Petri), sau đó nhập độ dài thực:
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={refRealLen}
                      onChange={e => setRefRealLen(e.target.value)}
                      className="flex-1 min-w-0 p-2 border rounded-xl text-sm font-bold"
                      placeholder="Độ dài thật..."
                    />
                    <select
                      value={unit}
                      onChange={e => setUnit(e.target.value)}
                      className="shrink-0 p-2 border rounded-xl bg-slate-50 font-bold"
                    >
                      <option value="um">µm</option>
                      <option value="mm">mm</option>
                      <option value="cm">cm</option>
                      <option value="m">m</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-500">
                    Kích thước ảnh gốc: <strong>{imgW} × {imgH} px</strong>. Nhập tỷ lệ quy đổi trên mỗi pixel:
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={directUnitPerPx}
                      onChange={e => setDirectUnitPerPx(e.target.value)}
                      className="flex-1 min-w-0 p-2 border rounded-xl text-sm font-mono font-bold"
                    />
                    <select
                      value={unit}
                      onChange={e => setUnit(e.target.value)}
                      className="shrink-0 p-2 border rounded-xl bg-slate-50 font-bold"
                    >
                      <option value="um">µm / px</option>
                      <option value="mm">mm / px</option>
                      <option value="cm">cm / px</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Card 2: Danh sách kết quả đã đo */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">2. Kết quả đo đạc ({shapes.length})</h3>
                {shapes.length > 0 && (
                  <button onClick={exportCsv} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                    Xuất .CSV
                  </button>
                )}
              </div>

              {shapes.length === 0 ? (
                <p className="text-slate-400 text-center py-6">
                  Chọn công cụ đo phía trên ảnh và kéo thả chuột lên mẫu vật để đọc kích thước.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {shapes.map(sh => {
                    const res = evaluateShape(sh);
                    return (
                      <div key={sh.id} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <input
                            value={sh.name}
                            onChange={e => setShapes(shapes.map(item => item.id === sh.id ? { ...item, name: e.target.value } : item))}
                            className="font-bold text-slate-900 bg-transparent outline-none w-full truncate"
                          />
                          <span className="text-[11px] text-slate-500 block">{res.secondary}</span>
                        </div>
                        <strong className="font-mono text-emerald-700 text-sm shrink-0">{res.primary}</strong>
                        <button onClick={() => setShapes(shapes.filter(item => item.id !== sh.id))} className="text-slate-400 hover:text-rose-600">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                onClick={saveToCloud}
                disabled={shapes.length === 0}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl font-bold flex items-center justify-center gap-1.5"
              >
                <Plus size={14} /> Lưu kết quả đo lên Cloud
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lịch sử kết quả đo đã lưu */}
      {savedMeasurements.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Lịch sử đo kích thước mẫu đã lưu ({savedMeasurements.length})</h3>
          <div className="space-y-2">
            {savedMeasurements.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <strong className="text-slate-900 mr-2">{item.title}</strong>
                  <span className="text-slate-600">{item.summary}</span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'image_measurements', item.id))} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TRẠM TÍNH NỒNG ĐỘ MOL và KHỐI LƯỢNG CÂN (MOLARITY STUDIO) ==================== */
function MolarityWorkspace({ user }) {
  const reagentLibrary = [
    { name: 'NaCl (Natri clorua)', mw: 58.44, note: 'Đệm PBS, LB Broth' },
    { name: 'Tris base', mw: 121.14, note: 'Đệm TAE, TBE, Tris-HCl' },
    { name: 'EDTA disodium (Na₂EDTA·2H₂O)', mw: 372.24, note: 'Đệm TE, TAE, ức chế nuclease' },
    { name: 'SDS (Sodium Dodecyl Sulfate)', mw: 288.38, note: 'Điện di SDS-PAGE, ly giải tế bào' },
    { name: 'D-Glucose', mw: 180.16, note: 'Môi trường nuôi cấy vi sinh' },
    { name: 'Sucrose', mw: 342.30, note: 'Đệm ly tâm gradient, bảo quản' },
    { name: 'KCl (Kali clorua)', mw: 74.55, note: 'Đệm PCR, PBS' },
    { name: 'MgCl₂·6H₂O', mw: 203.30, note: 'Cofactor cho Taq Polymerase' },
    { name: 'CaCl₂·2H₂O', mw: 147.01, note: 'Tạo tế bào khả biến (Competent cells)' },
    { name: 'NaOH (Natri hidroxit)', mw: 40.00, note: 'Chỉnh pH dung dịch' },
    { name: 'IPTG', mw: 238.30, note: 'Cảm ứng biểu hiện protein tái tổ hợp' },
    { name: 'Ampicillin sodium', mw: 371.39, note: 'Kháng sinh chọn lọc (Stock 100 mg/mL)' },
    { name: 'Kanamycin sulfate', mw: 582.58, note: 'Kháng sinh chọn lọc (Stock 50 mg/mL)' },
    { name: 'Glycine', mw: 75.07, note: 'Đệm chạy điện di protein' },
  ];

  const [calcMode, setCalcMode] = useState('mass'); // 'mass' | 'molarity' | 'conc'
  const [chemName, setChemName] = useState('NaCl (Natri clorua)');
  const [mw, setMw] = useState('58.44');
  const [showLibrary, setShowLibrary] = useState(false);
  const [libSearch, setLibSearch] = useState('');
  const [decimals, setDecimals] = useState(3);

  // Inputs cho Mode 1: Tính Khối lượng (m = M * MW * V)
  const [molarityVal, setMolarityVal] = useState('500');
  const [molarityUnit, setMolarityUnit] = useState('mM'); // 'M' | 'mM' | 'uM' | 'nM'
  const [volVal, setVolVal] = useState('250');
  const [volUnit, setVolUnit] = useState('mL'); // 'L' | 'mL' | 'uL'

  // Inputs cho Mode 2: Tính Nồng độ Mol từ số mol (M = n / V)
  const [molesVal, setMolesVal] = useState('0.05');
  const [molesUnit, setMolesUnit] = useState('mol'); // 'mol' | 'mmol' | 'umol'

  // Inputs cho Mode 3: Quy đổi Nồng độ khối lượng sang Mol (M = c / MW)
  const [concVal, setConcVal] = useState('10');
  const [concUnit, setConcUnit] = useState('mg/mL'); // 'g/L' | 'mg/mL' | 'ug/mL' | 'ng/uL'

  const [savedCalcs, setSavedCalcs] = useState([]);

  useEffect(() => {
    if (!user) { setSavedCalcs([]); return; }
    const q = query(collection(db, 'molarity_logs'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedCalcs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const molScale = { M: 1, mM: 1e-3, uM: 1e-6, nM: 1e-9 };
  const volScale = { L: 1, mL: 1e-3, uL: 1e-6 };
  const moleAmountScale = { mol: 1, mmol: 1e-3, umol: 1e-6 };
  const concScaleToGL = { 'g/L': 1, 'mg/mL': 1, 'ug/mL': 1e-3, 'ng/uL': 1e-3 };

  const formatNum = (num) => {
    if (!isFinite(num) || num <= 0) return '—';
    if (decimals === 'sci') return num.toExponential(2);
    if (num < 0.0001) return num.toExponential(2);
    return Number(num.toFixed(decimals)).toString();
  };

  // Tính toán kết quả theo từng chế độ
  const mwNum = parseFloat(mw) || 0;
  const vInLiters = (parseFloat(volVal) || 0) * (volScale[volUnit] || 1);

  // Mode 1: Khối lượng tính bằng gram
  const mInMolar = (parseFloat(molarityVal) || 0) * (molScale[molarityUnit] || 1);
  const massInGrams = mInMolar * mwNum * vInLiters;

  // Mode 2: Nồng độ Mol (M) từ số mol / thể tích
  const nInMoles = (parseFloat(molesVal) || 0) * (moleAmountScale[molesUnit] || 1);
  const molarFromMoles = vInLiters > 0 ? nInMoles / vInLiters : 0;

  // Mode 3: Nồng độ Mol (M) từ nồng độ khối lượng (g/L) / MW
  const cInGL = (parseFloat(concVal) || 0) * (concScaleToGL[concUnit] || 1);
  const molarFromConc = mwNum > 0 ? cInGL / mwNum : 0;

  const pickReagent = (item) => {
    setChemName(item.name);
    setMw(String(item.mw));
    setShowLibrary(false);
  };

  const getSummaryString = () => {
    if (calcMode === 'mass') {
      return `Cân ${formatNum(massInGrams)} g (${formatNum(massInGrams * 1000)} mg) ${chemName} cho ${volVal} ${volUnit} dung dịch ${molarityVal} ${molarityUnit}`;
    }
    if (calcMode === 'molarity') {
      return `${molesVal} ${molesUnit} trong ${volVal} ${volUnit} → ${formatNum(molarFromMoles)} M (${formatNum(molarFromMoles * 1000)} mM)`;
    }
    return `${concVal} ${concUnit} ${chemName} (MW ${mw}) → ${formatNum(molarFromConc * 1000)} mM (${formatNum(molarFromConc * 1e6)} µM)`;
  };

  const handleSaveCalc = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu công thức pha chế lên Cloud!');
    await addDoc(collection(db, 'molarity_logs'), {
      uid: user.uid,
      summary: getSummaryString(),
      createdAt: serverTimestamp()
    });
    alert('Đã lưu công thức tính lên Cloud!');
  };

  const filteredReagents = reagentLibrary.filter(r =>
    r.name.toLowerCase().includes(libSearch.toLowerCase()) ||
    r.note.toLowerCase().includes(libSearch.toLowerCase())
  );

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Scale className="text-emerald-600" /> Trạm tính Nồng độ Mol và Khối lượng pha chế
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Tính nhanh lượng hóa chất cần cân, quy đổi nồng độ mol và tra cứu khối lượng phân tử chuẩn.</p>
        </div>

        <button
          onClick={() => setShowLibrary(!showLibrary)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
            showLibrary ? 'bg-slate-900 text-white border-slate-900' : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
          }`}
        >
          {showLibrary ? 'Đóng thư viện hóa chất' : '📚 Thư viện MW hóa chất'}
        </button>
      </div>

      {/* Ngăn kéo Thư viện hóa chất */}
      {showLibrary && (
        <div className="bg-white p-5 rounded-2xl border-2 border-emerald-200 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Chọn hóa chất để điền nhanh khối lượng mol (MW):</h3>
            <input
              value={libSearch}
              onChange={e => setLibSearch(e.target.value)}
              placeholder="Tìm NaCl, Tris, EDTA, IPTG..."
              className="p-2 border rounded-xl text-xs w-full sm:w-64"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
            {filteredReagents.map(r => (
              <button
                key={r.name}
                onClick={() => pickReagent(r)}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/60 text-left transition flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <strong className="text-xs text-slate-900 block truncate">{r.name}</strong>
                  <span className="text-[10px] text-slate-500 block truncate">{r.note}</span>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded shrink-0">
                  {r.mw}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3 Thẻ chọn công thức tính */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { id: 'mass', title: '1. Tính Khối lượng cân (m)', formula: 'm = M × MW × V', desc: 'Cần cân bao nhiêu gram / mg hóa chất?' },
          { id: 'molarity', title: '2. Tính Nồng độ Mol (M)', formula: 'M = n / V', desc: 'Tính nồng độ từ số mol và thể tích' },
          { id: 'conc', title: '3. Quy đổi g/L sang Mol', formula: 'M = c / MW', desc: 'Đổi mg/mL hoặc µg/mL sang mM / µM' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setCalcMode(tab.id)}
            className={`p-4 rounded-2xl border-2 text-left transition ${
              calcMode === tab.id
                ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                : 'border-slate-200 bg-white hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-extrabold ${calcMode === tab.id ? 'text-emerald-800' : 'text-slate-800'}`}>
                {tab.title}
              </span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                {tab.formula}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">{tab.desc}</p>
          </button>
        ))}
      </div>

      {/* Không gian 2 cột: Nhập thông số (Trái) + Kết quả và Quy đổi đơn vị (Phải) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Cột trái (3/5): Biểu mẫu nhập thông số */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          {calcMode === 'mass' && (
            <>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                Thông số pha chế dung dịch
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ Mol mong muốn (M)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={molarityVal}
                      onChange={e => setMolarityVal(e.target.value)}
                      className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold"
                    />
                    <select
                      value={molarityUnit}
                      onChange={e => setMolarityUnit(e.target.value)}
                      className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold"
                    >
                      <option value="M">M (mol/L)</option>
                      <option value="mM">mM</option>
                      <option value="uM">µM</option>
                      <option value="nM">nM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-semibold text-slate-600">Khối lượng mol phân tử — MW (g/mol)</label>
                    <button type="button" onClick={() => setShowLibrary(true)} className="text-emerald-700 font-bold hover:underline">
                      Chọn từ thư viện →
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={mw}
                      onChange={e => setMw(e.target.value)}
                      className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-mono font-bold"
                    />
                    <span className="shrink-0 px-3 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-bold">g/mol</span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích dung dịch cần pha (V)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={volVal}
                      onChange={e => setVolVal(e.target.value)}
                      className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold"
                    />
                    <select
                      value={volUnit}
                      onChange={e => setVolUnit(e.target.value)}
                      className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold"
                    >
                      <option value="L">Lít (L)</option>
                      <option value="mL">mL</option>
                      <option value="uL">µL</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {calcMode === 'molarity' && (
            <>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                Tính nồng độ Mol từ số mol chất tan
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Số mol chất tan (n)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={molesVal}
                      onChange={e => setMolesVal(e.target.value)}
                      className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold"
                    />
                    <select
                      value={molesUnit}
                      onChange={e => setMolesUnit(e.target.value)}
                      className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold"
                    >
                      <option value="mol">mol</option>
                      <option value="mmol">mmol</option>
                      <option value="umol">µmol</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích dung dịch (V)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={volVal}
                      onChange={e => setVolVal(e.target.value)}
                      className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold"
                    />
                    <select
                      value={volUnit}
                      onChange={e => setVolUnit(e.target.value)}
                      className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold"
                    >
                      <option value="L">Lít (L)</option>
                      <option value="mL">mL</option>
                      <option value="uL">µL</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {calcMode === 'conc' && (
            <>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">
                Quy đổi Nồng độ khối lượng sang Nồng độ Mol
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ khối lượng (c)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={concVal}
                      onChange={e => setConcVal(e.target.value)}
                      className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold"
                    />
                    <select
                      value={concUnit}
                      onChange={e => setConcUnit(e.target.value)}
                      className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold"
                    >
                      <option value="g/L">g/L</option>
                      <option value="mg/mL">mg/mL</option>
                      <option value="ug/mL">µg/mL</option>
                      <option value="ng/uL">ng/µL</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-semibold text-slate-600">Khối lượng mol phân tử — MW (g/mol)</label>
                    <button type="button" onClick={() => setShowLibrary(true)} className="text-emerald-700 font-bold hover:underline">
                      Chọn từ thư viện →
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={mw}
                      onChange={e => setMw(e.target.value)}
                      className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-mono font-bold"
                    />
                    <span className="shrink-0 px-3 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-bold">g/mol</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Cột phải (2/5): Bảng kết quả hiển thị đa đơn vị */}
        <div className="lg:col-span-2 bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-bold opacity-85">Kết quả tính toán</span>
              <select
                value={decimals}
                onChange={e => setDecimals(e.target.value === 'sci' ? 'sci' : Number(e.target.value))}
                className="bg-black/20 text-white text-[11px] font-bold px-2 py-1 rounded-lg outline-none"
              >
                <option value={2} className="text-slate-900">Làm tròn 2 số</option>
                <option value={3} className="text-slate-900">Làm tròn 3 số</option>
                <option value={4} className="text-slate-900">Làm tròn 4 số</option>
                <option value="sci" className="text-slate-900">Số mũ khoa học</option>
              </select>
            </div>

            {calcMode === 'mass' && (
              <div className="space-y-2 pt-1">
                <div>
                  <span className="text-xs opacity-80 block">Khối lượng cần cân (gram):</span>
                  <div className="text-4xl font-extrabold font-mono mt-0.5">
                    {formatNum(massInGrams)} <span className="text-base font-sans font-normal">g</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/15 text-xs space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="font-sans opacity-85">Quy đổi miligram:</span>
                    <strong>{formatNum(massInGrams * 1000)} mg</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans opacity-85">Quy đổi microgram:</span>
                    <strong>{formatNum(massInGrams * 1e6)} µg</strong>
                  </div>
                </div>
              </div>
            )}

            {calcMode === 'molarity' && (
              <div className="space-y-2 pt-1">
                <div>
                  <span className="text-xs opacity-80 block">Nồng độ Mol dung dịch:</span>
                  <div className="text-4xl font-extrabold font-mono mt-0.5">
                    {formatNum(molarFromMoles)} <span className="text-base font-sans font-normal">M</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/15 text-xs space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="font-sans opacity-85">Millimolar (mM):</span>
                    <strong>{formatNum(molarFromMoles * 1000)} mM</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans opacity-85">Micromolar (µM):</span>
                    <strong>{formatNum(molarFromMoles * 1e6)} µM</strong>
                  </div>
                </div>
              </div>
            )}

            {calcMode === 'conc' && (
              <div className="space-y-2 pt-1">
                <div>
                  <span className="text-xs opacity-80 block">Nồng độ Mol tương đương:</span>
                  <div className="text-4xl font-extrabold font-mono mt-0.5">
                    {formatNum(molarFromConc * 1000)} <span className="text-base font-sans font-normal">mM</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/15 text-xs space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="font-sans opacity-85">Molar (M):</span>
                    <strong>{formatNum(molarFromConc)} M</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans opacity-85">Micromolar (µM):</span>
                    <strong>{formatNum(molarFromConc * 1e6)} µM</strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleSaveCalc}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            <Plus size={14} /> Lưu công thức này lên Cloud
          </button>
        </div>
      </div>

      {/* Lịch sử công thức đã lưu */}
      {savedCalcs.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Công thức pha chế đã lưu ({savedCalcs.length})</h3>
          <div className="space-y-2">
            {savedCalcs.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <span className="font-semibold text-slate-800">{item.summary}</span>
                <button onClick={() => deleteDoc(doc(db, 'molarity_logs', item.id))} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TRẠM PHA LOÃNG và DÃY PHA LOÃNG BẬC THANG (DILUTION STUDIO) ==================== */
function DilutionWorkspace({ user }) {
  const unitGroups = {
    molar: [
      { id: 'M', label: 'M', toBase: 1 },
      { id: 'mM', label: 'mM', toBase: 1e-3 },
      { id: 'uM', label: 'µM', toBase: 1e-6 },
      { id: 'nM', label: 'nM', toBase: 1e-9 },
    ],
    massConc: [
      { id: 'g/L', label: 'g/L', toBase: 1 },
      { id: 'mg/mL', label: 'mg/mL', toBase: 1 },
      { id: 'ug/mL', label: 'µg/mL', toBase: 1e-3 },
      { id: 'ng/uL', label: 'ng/µL', toBase: 1e-3 },
      { id: 'ng/mL', label: 'ng/mL', toBase: 1e-6 },
    ],
    fold: [
      { id: 'X', label: 'X (Lần)', toBase: 1 },
      { id: '%', label: '%', toBase: 1 },
    ]
  };

  const allConcUnits = [...unitGroups.molar, ...unitGroups.massConc, ...unitGroups.fold];
  const volUnits = [
    { id: 'L', label: 'L', toMl: 1000 },
    { id: 'mL', label: 'mL', toMl: 1 },
    { id: 'uL', label: 'µL', toMl: 1e-3 },
    { id: 'nL', label: 'nL', toMl: 1e-6 },
  ];

  const [mode, setMode] = useState('simple'); // 'simple' | 'serial' | 'reverse' | 'solid'
  const [decimals, setDecimals] = useState(3);

  // Mode 1: Pha loãng đơn (C1 * V1 = C2 * V2)
  const [c1Val, setC1Val] = useState('10');
  const [c1Unit, setC1Unit] = useState('mM');
  const [c2Val, setC2Val] = useState('1');
  const [c2Unit, setC2Unit] = useState('mM');
  const [v2Val, setV2Val] = useState('10');
  const [v2Unit, setV2Unit] = useState('mL');

  // Mode 2: Pha loãng bậc thang (Serial Dilution)
  const [serialStartVal, setSerialStartVal] = useState('100');
  const [serialStartUnit, setSerialStartUnit] = useState('mM');
  const [serialFactor, setSerialFactor] = useState('10'); // 1 : factor
  const [serialSteps, setSerialSteps] = useState(5);
  const [transferVol, setTransferVol] = useState('100');
  const [transferUnit, setTransferUnit] = useState('uL');
  const [customStepMode, setCustomStepMode] = useState(false);
  const [stepFactors, setStepFactors] = useState([10, 10, 10, 10, 10]);

  // Mode 3: Pha loãng ngược (Reverse Dilution)
  const [revC1Val, setRevC1Val] = useState('10');
  const [revC1Unit, setRevC1Unit] = useState('mM');
  const [revStockVol, setRevStockVol] = useState('1');
  const [revStockUnit, setRevStockUnit] = useState('mL');
  const [revSolventVol, setRevSolventVol] = useState('9');
  const [revSolventUnit, setRevSolventUnit] = useState('mL');

  // Mode 4: Pha từ hóa chất rắn (Make Solution)
  const [solidMw, setSolidMw] = useState('180.16');
  const [solidTargetVal, setSolidTargetVal] = useState('50');
  const [solidTargetUnit, setSolidTargetUnit] = useState('mM');
  const [solidVolVal, setSolidVolVal] = useState('500');
  const [solidVolUnit, setSolidVolUnit] = useState('mL');

  const [savedDilutions, setSavedDilutions] = useState([]);

  useEffect(() => {
    if (!user) { setSavedDilutions([]); return; }
    const q = query(collection(db, 'dilution_logs'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedDilutions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const fmt = (n) => {
    if (!isFinite(n) || n < 0) return '—';
    if (n === 0) return '0';
    if (n < 0.0001 || n >= 1e6) return n.toExponential(2);
    return Number(n.toFixed(decimals)).toString();
  };

  const getConcScale = (uId) => allConcUnits.find(u => u.id === uId)?.toBase || 1;
  const getVolMl = (val, uId) => (parseFloat(val) || 0) * (volUnits.find(u => u.id === uId)?.toMl || 1);

  // --- TÍNH TOÁN MODE 1: PHA LOÃNG ĐƠN ---
  const c1Base = (parseFloat(c1Val) || 0) * getConcScale(c1Unit);
  const c2Base = (parseFloat(c2Val) || 0) * getConcScale(c2Unit);
  const v2InMl = getVolMl(v2Val, v2Unit);
  const v1InMl = c1Base > 0 ? (c2Base * v2InMl) / c1Base : 0;
  const solventInMl = Math.max(0, v2InMl - v1InMl);
  const isInvalidSimple = c2Base > c1Base && c1Base > 0;

  const formatSmartVol = (ml) => {
    if (!isFinite(ml) || ml <= 0) return '0 mL';
    if (ml < 1) return `${fmt(ml * 1000)} µL`;
    return `${fmt(ml)} mL`;
  };

  // --- TÍNH TOÁN MODE 2: PHA LOÃNG BẬC THANG ---
  const handleStepsCountChange = (count) => {
    const safeCount = Math.min(10, Math.max(1, Number(count) || 1));
    setSerialSteps(safeCount);
    setStepFactors(prev => {
      const next = [...prev];
      while (next.length < safeCount) next.push(parseFloat(serialFactor) || 10);
      return next.slice(0, safeCount);
    });
  };

  const activeFactors = Array.from({ length: serialSteps }).map((_, i) =>
    customStepMode ? (parseFloat(stepFactors[i]) || 10) : (parseFloat(serialFactor) || 10)
  );

  const tVol = parseFloat(transferVol) || 0;
  let runningConc = parseFloat(serialStartVal) || 0;
  let cumulativeDilution = 1;

  const serialTubes = activeFactors.map((fac, idx) => {
    const safeFac = fac > 1 ? fac : 10;
    runningConc = runningConc / safeFac;
    cumulativeDilution *= safeFac;
    const diluentVol = tVol * (safeFac - 1);
    return {
      step: idx + 1,
      factor: safeFac,
      cumFactor: cumulativeDilution,
      conc: runningConc,
      diluentVol
    };
  });

  const totalDiluentNeeded = serialTubes.reduce((sum, t) => sum + t.diluentVol, 0);
  const finalSerialConc = serialTubes.length > 0 ? serialTubes[serialTubes.length - 1].conc : runningConc;

  // --- TÍNH TOÁN MODE 3: PHA LOÃNG NGƯỢC ---
  const revV1Ml = getVolMl(revStockVol, revStockUnit);
  const revSolMl = getVolMl(revSolventVol, revSolventUnit);
  const revTotalMl = revV1Ml + revSolMl;
  const revFinalC2 = revTotalMl > 0 ? ((parseFloat(revC1Val) || 0) * revV1Ml) / revTotalMl : 0;

  // --- TÍNH TOÁN MODE 4: PHA TỪ CHẤT RẮN ---
  const solidMolar = (parseFloat(solidTargetVal) || 0) * getConcScale(solidTargetUnit);
  const solidLiters = getVolMl(solidVolVal, solidVolUnit) / 1000;
  const solidMassGrams = solidMolar * (parseFloat(solidMw) || 0) * solidLiters;

  const buildSummary = () => {
    if (mode === 'simple') {
      return `Pha ${v2Val} ${v2Unit} (${c2Val} ${c2Unit}) từ gốc ${c1Val} ${c1Unit}: Hút ${formatSmartVol(v1InMl)} gốc + ${formatSmartVol(solventInMl)} dung môi`;
    }
    if (mode === 'serial') {
      return `Pha loãng bậc thang ${serialSteps} bước từ ${serialStartVal} ${serialStartUnit} → Ống cuối: ${fmt(finalSerialConc)} ${serialStartUnit} (Tổng dung môi: ${fmt(totalDiluentNeeded)} ${transferUnit})`;
    }
    if (mode === 'reverse') {
      return `Trộn ${revStockVol} ${revStockUnit} (${revC1Val} ${revC1Unit}) + ${revSolventVol} ${revSolventUnit} dung môi → Nồng độ cuối: ${fmt(revFinalC2)} ${revC1Unit}`;
    }
    return `Cân ${fmt(solidMassGrams)} g (MW ${solidMw}) pha thành ${solidVolVal} ${solidVolUnit} nồng độ ${solidTargetVal} ${solidTargetUnit}`;
  };

  const saveCalculation = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu công thức pha loãng lên Cloud!');
    await addDoc(collection(db, 'dilution_logs'), {
      uid: user.uid,
      summary: buildSummary(),
      createdAt: serverTimestamp()
    });
    alert('Đã lưu công thức pha loãng lên Cloud!');
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Droplets className="text-emerald-600" /> Trạm tính Pha loãng và Dãy pha loãng bậc thang
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Tính nhanh thể tích hút pipet, dãy pha loãng nhiều ống và lượng chất rắn cần cân.</p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-semibold">Làm tròn:</span>
          {[2, 3, 4].map(d => (
            <button
              key={d}
              onClick={() => setDecimals(d)}
              className={`px-2.5 py-1 rounded-lg border font-bold ${
                decimals === d ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600'
              }`}
            >
              {d} số
            </button>
          ))}
        </div>
      </div>

      {/* 4 Thẻ chọn chế độ pha loãng */}
      <div className="grid grid-cols-2 lg:grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'simple', title: 'Pha loãng đơn', sub: 'C₁V₁ = C₂V₂' },
          { id: 'serial', title: 'Pha loãng bậc thang', sub: 'Dãy ống 1:10, 1:2...' },
          { id: 'reverse', title: 'Pha loãng ngược', sub: 'Tính C₂ sau khi thêm nước' },
          { id: 'solid', title: 'Pha từ chất rắn', sub: 'Tính gam cần cân' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setMode(t.id)}
            className={`p-3.5 rounded-2xl border-2 text-left transition ${
              mode === t.id ? 'border-emerald-600 bg-emerald-50/70 shadow-sm' : 'border-slate-200 bg-white hover:border-emerald-300'
            }`}
          >
            <strong className={`text-xs block ${mode === t.id ? 'text-emerald-900' : 'text-slate-800'}`}>{t.title}</strong>
            <span className="text-[11px] text-slate-500">{t.sub}</span>
          </button>
        ))}
      </div>

      {/* Không gian 2 cột: Nhập thông số (Trái) + Kết quả và Sơ đồ ống nghiệm (Phải) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Cột trái (3/5): Thông số đầu vào */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          {mode === 'simple' && (
            <>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">Thông số pha loãng từ dung dịch gốc</h3>
              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ dung dịch gốc (C₁)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={c1Val} onChange={e => setC1Val(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={c1Unit} onChange={e => setC1Unit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {allConcUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ mong muốn (C₂)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={c2Val} onChange={e => setC2Val(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={c2Unit} onChange={e => setC2Unit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {allConcUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích cuối cùng cần pha (V₂)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={v2Val} onChange={e => setV2Val(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={v2Unit} onChange={e => setV2Unit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {volUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {mode === 'serial' && (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="font-bold text-sm text-slate-900">Thiết lập dãy pha loãng bậc thang</h3>
                <label className="flex items-center gap-1.5 font-semibold text-emerald-700 cursor-pointer">
                  <input type="checkbox" checked={customStepMode} onChange={e => setCustomStepMode(e.target.checked)} className="accent-emerald-600" />
                  Tùy chỉnh từng ống
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ ống ban đầu (Stock)</label>
                  <div className="flex items-center gap-1.5">
                    <input type="number" step="any" value={serialStartVal} onChange={e => setSerialStartVal(e.target.value)} className="flex-1 min-w-0 p-2 border rounded-xl text-sm font-bold" />
                    <select value={serialStartUnit} onChange={e => setSerialStartUnit(e.target.value)} className="shrink-0 p-2 border rounded-xl bg-slate-50 font-bold">
                      {allConcUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích hút chuyển mỗi bước</label>
                  <div className="flex items-center gap-1.5">
                    <input type="number" step="any" value={transferVol} onChange={e => setTransferVol(e.target.value)} className="flex-1 min-w-0 p-2 border rounded-xl text-sm font-bold" />
                    <select value={transferUnit} onChange={e => setTransferUnit(e.target.value)} className="shrink-0 p-2 border rounded-xl bg-slate-50 font-bold">
                      {volUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Số bước pha loãng (1–10 ống)</label>
                  <input type="number" min="1" max="10" value={serialSteps} onChange={e => handleStepsCountChange(e.target.value)} className="w-full p-2 border rounded-xl text-sm font-bold" />
                </div>

                {!customStepMode && (
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Hệ số pha loãng mỗi bước (1 : n)</label>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold">1 :</span>
                      <input type="number" min="2" step="any" value={serialFactor} onChange={e => setSerialFactor(e.target.value)} className="flex-1 min-w-0 p-2 border rounded-xl text-sm font-bold" />
                    </div>
                  </div>
                )}
              </div>

              {customStepMode && (
                <div className="space-y-1.5 pt-2 max-h-44 overflow-y-auto pr-1">
                  {serialTubes.map((t, idx) => (
                    <div key={t.step} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border">
                      <span className="font-bold text-slate-700">Ống #{t.step}:</span>
                      <div className="flex items-center gap-1">
                        <span>1 :</span>
                        <input
                          type="number"
                          min="1.1"
                          step="any"
                          value={stepFactors[idx] || 10}
                          onChange={e => {
                            const next = [...stepFactors];
                            next[idx] = e.target.value;
                            setStepFactors(next);
                          }}
                          className="w-20 p-1 border rounded bg-white text-center font-bold"
                        />
                      </div>
                      <span className="text-slate-500">Dung môi: <strong>{fmt(t.diluentVol)} {transferUnit}</strong></span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {mode === 'reverse' && (
            <>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">Tính nồng độ sau khi trộn dung dịch gốc và dung môi</h3>
              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ dung dịch gốc ban đầu (C₁)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={revC1Val} onChange={e => setRevC1Val(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={revC1Unit} onChange={e => setRevC1Unit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {allConcUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích dung dịch gốc đã lấy (V₁)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={revStockVol} onChange={e => setRevStockVol(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={revStockUnit} onChange={e => setRevStockUnit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {volUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích dung môi thêm vào (V dung môi)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={revSolventVol} onChange={e => setRevSolventVol(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={revSolventUnit} onChange={e => setRevSolventUnit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {volUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {mode === 'solid' && (
            <>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">Pha dung dịch từ hóa chất dạng bột / tinh thể</h3>
              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Khối lượng mol phân tử — MW (g/mol)</label>
                  <input type="number" step="any" value={solidMw} onChange={e => setSolidMw(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm font-mono font-bold" />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ mục tiêu</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={solidTargetVal} onChange={e => setSolidTargetVal(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={solidTargetUnit} onChange={e => setSolidTargetUnit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {unitGroups.molar.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích dung dịch cuối cùng</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={solidVolVal} onChange={e => setSolidVolVal(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={solidVolUnit} onChange={e => setSolidVolUnit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {volUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Cột phải (2/5): Bảng kết quả và Minh họa ống nghiệm */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl shadow-sm space-y-3">
            <span className="text-xs uppercase tracking-wider font-bold opacity-85">Hướng dẫn thao tác pha chế</span>

            {mode === 'simple' && (
              isInvalidSimple ? (
                <div className="p-3 rounded-xl bg-rose-500/90 text-xs font-bold">
                  ⚠ Nồng độ đích (C₂) đang lớn hơn nồng độ gốc (C₁). Không thể pha loãng!
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-white/15">
                    <span className="text-[11px] opacity-85 block">1. Hút dung dịch gốc (V₁):</span>
                    <strong className="text-2xl font-mono font-extrabold">{formatSmartVol(v1InMl)}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-white/15">
                    <span className="text-[11px] opacity-85 block">2. Bổ sung dung môi (V dung môi):</span>
                    <strong className="text-2xl font-mono font-extrabold">{formatSmartVol(solventInMl)}</strong>
                  </div>
                </div>
              )
            )}

            {mode === 'serial' && (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-white/15">
                  <span className="text-[11px] opacity-85 block">Nồng độ ống cuối cùng (Ống #{serialSteps}):</span>
                  <strong className="text-2xl font-mono font-extrabold">{fmt(finalSerialConc)} {serialStartUnit}</strong>
                </div>
                <div className="p-3 rounded-xl bg-white/15 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="opacity-85">Mỗi bước hút chuyển:</span>
                    <strong>{transferVol} {transferUnit}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-85">Tổng dung môi cần dùng:</span>
                    <strong>{fmt(totalDiluentNeeded)} {transferUnit}</strong>
                  </div>
                </div>
              </div>
            )}

            {mode === 'reverse' && (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-white/15">
                  <span className="text-[11px] opacity-85 block">Nồng độ sau khi pha loãng (C₂):</span>
                  <strong className="text-2xl font-mono font-extrabold">{fmt(revFinalC2)} {revC1Unit}</strong>
                </div>
                <div className="p-3 rounded-xl bg-white/15 text-xs flex justify-between">
                  <span className="opacity-85">Tổng thể tích thu được (V₂):</span>
                  <strong>{formatSmartVol(revTotalMl)}</strong>
                </div>
              </div>
            )}

            {mode === 'solid' && (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-white/15">
                  <span className="text-[11px] opacity-85 block">Khối lượng chất rắn cần cân:</span>
                  <strong className="text-2xl font-mono font-extrabold">{fmt(solidMassGrams)} g</strong>
                  <span className="text-xs opacity-80 block mt-0.5">({fmt(solidMassGrams * 1000)} mg)</span>
                </div>
                <p className="text-[11px] opacity-90">
                  Hòa tan vào khoảng 70% dung môi, chỉnh pH (nếu cần) rồi định mức đủ tới {solidVolVal} {solidVolUnit}.
                </p>
              </div>
            )}

            <button
              onClick={saveCalculation}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Lưu công thức lên Cloud
            </button>
          </div>

          {/* Minh họa trực quan dãy ống nghiệm khi chọn Serial Dilution */}
          {mode === 'serial' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Sơ đồ dãy ống nghiệm bậc thang
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {serialTubes.map(t => {
                  const opacity = Math.max(0.15, 1 - t.step * 0.14);
                  return (
                    <div key={t.step} className="min-w-[82px] p-2 rounded-xl border border-slate-200 bg-slate-50/70 text-center shrink-0">
                      <div className="w-6 h-12 mx-auto rounded-b-full border-2 border-slate-400 overflow-x-auto flex flex-col justify-end bg-white">
                        <div className="w-full h-3/4 bg-emerald-500" style={{ opacity }} />
                      </div>
                      <strong className="text-[11px] text-slate-900 block mt-1.5">1:{t.cumFactor}</strong>
                      <span className="text-[10px] font-mono text-emerald-700 font-bold block">{fmt(t.conc)} {serialStartUnit}</span>
                      <span className="text-[9px] text-slate-400 block">+{fmt(t.diluentVol)} {transferUnit}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lịch sử công thức pha loãng đã lưu */}
      {savedDilutions.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Công thức pha loãng đã lưu ({savedDilutions.length})</h3>
          <div className="space-y-2">
            {savedDilutions.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <span className="font-semibold text-slate-800">{item.summary}</span>
                <button onClick={() => deleteDoc(doc(db, 'dilution_logs', item.id))} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 14. BỘ ĐẾM ĐA MỤC TIÊU (COUNTER) ==================== */
function TallyCounterTool() {
  const [counters, setCounters] = useState([
    { id: 1, label: 'Ong nhiễm Nosema (+)', count: 0, limit: 100 },
    { id: 2, label: 'Ong khỏe mạnh (-)', count: 0, limit: 100 },
  ]);

  const updateCount = (id, delta) => {
    setCounters(counters.map(c => {
      if (c.id !== id) return c;
      const next = Math.max(0, c.count + delta);
      if (c.limit > 0 && next > c.limit) return c;
      return { ...c, count: next };
    }));
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Hash className="text-indigo-600" /> Bộ đếm cơ học đa mục tiêu
        </h2>
        <button onClick={() => setCounters([...counters, { id: Date.now(), label: `Mục tiêu ${counters.length + 1}`, count: 0, limit: 100 }])} className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-xl flex items-center gap-1">
          <Plus size={14} /> Thêm bộ đếm
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {counters.map(c => (
          <div key={c.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70">
            <div className="flex justify-between items-center mb-2">
              <input value={c.label} onChange={e => setCounters(counters.map(item => item.id === c.id ? { ...item, label: e.target.value } : item))} className="font-bold text-sm bg-transparent border-b border-transparent focus:border-slate-300 outline-none" />
              <button onClick={() => setCounters(counters.filter(item => item.id !== c.id))} className="text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
            </div>
            <div className="text-4xl font-extrabold text-center my-3 text-slate-900">
              {c.count} <span className="text-xs font-normal text-slate-400">/ {c.limit}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => updateCount(c.id, -1)} className="px-4 py-2 bg-white border rounded-xl font-bold hover:bg-slate-100">-1</button>
              <button onClick={() => updateCount(c.id, 1)} className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">+1 Đếm</button>
              <button onClick={() => setCounters(counters.map(item => item.id === c.id ? { ...item, count: 0 } : item))} className="px-3 py-2 bg-white border rounded-xl text-xs"><RotateCcw size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== TRẠM QUẢN LÝ THỜI GIAN THÍ NGHIỆM (MULTI-TIMER STUDIO) ==================== */

function ZolabAlarmPicker() {
  const [selected, setSelected] = React.useState(() => {
    try { return localStorage.getItem('zolab_alarm_sound') || 'radar'; } catch { return 'radar'; }
  });
  const sounds = (typeof window !== 'undefined' && window.__ZOLAB_ALARM_SOUNDS) || [
    { id: 'radar', name: 'Radar (iPhone - Mặc định)' }
  ];
  const handleSelect = (id) => {
    setSelected(id);
    try { localStorage.setItem('zolab_alarm_sound', id); } catch {}
    if (window.__zolabPreviewAlarm) window.__zolabPreviewAlarm(id);
  };
  return (
    <div className="mt-4 p-3 rounded-2xl border border-slate-200/80 bg-white/90 shadow-xs">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold text-slate-700">Chuông báo hết giờ</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => window.__zolabPreviewAlarm && window.__zolabPreviewAlarm(selected)}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-medium hover:bg-emerald-700 active:scale-95 transition"
          >
            Nghe thử
          </button>
          <button
            type="button"
            onClick={() => window.__zolabStopAlarm && window.__zolabStopAlarm()}
            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-medium hover:bg-slate-200 active:scale-95 transition"
          >
            Dừng
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {sounds.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => handleSelect(s.id)}
            className={`text-left px-3 py-2 rounded-xl border text-xs transition ${
              selected === s.id
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold'
                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function MultiTimerWorkspace() {
  const [subTab, setSubTab] = useState('timers'); // 'timers' | 'stopwatch' | 'alarms'
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [remindInterval, setRemindInterval] = useState(0); // 0 = Tắt, hoặc số phút (5, 10, 15, 30)
  const [showSettings, setShowSettings] = useState(false);

  // 1. STATE ĐẾM NGƯỢC ĐA LUỒNG (MULTI-TIMERS)
  const colorBadges = [
    { name: 'Xanh ngọc', border: 'border-emerald-300 bg-emerald-50/70', bar: 'bg-emerald-500', dot: 'bg-emerald-500' },
    { name: 'Xanh dương', border: 'border-sky-300 bg-sky-50/70', bar: 'bg-sky-500', dot: 'bg-sky-500' },
    { name: 'Hổ phách', border: 'border-amber-300 bg-amber-50/70', bar: 'bg-amber-500', dot: 'bg-amber-500' },
    { name: 'Hồng đỏ', border: 'border-rose-300 bg-rose-50/70', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    { name: 'Tím than', border: 'border-indigo-300 bg-indigo-50/70', bar: 'bg-indigo-500', dot: 'bg-indigo-500' },
  ];

  const [newLabel, setNewLabel] = useState('');
  const [hrs, setHrs] = useState(0);
  const [mins, setMins] = useState(5);
  const [secs, setSecs] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [timers, setTimers] = useState([
    { id: 1, label: 'Ủ mẫu enzyme (37°C)', totalSec: 900, leftSec: 900, running: false, colorIdx: 0 },
    { id: 2, label: 'Ly tâm tách pha', totalSec: 300, leftSec: 300, running: false, colorIdx: 1 },
  ]);

  // 2. STATE BẤM GIỜ và GHI MỐC (STOPWATCH)
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [laps, setLaps] = useState([]);

  // 3. STATE BÁO THỨC THEO GIỜ THỰC (ALARMS)
  const [alarmTime, setAlarmTime] = useState('08:00');
  const [alarmNote, setAlarmNote] = useState('');
  const [alarms, setAlarms] = useState([]);

  const playAlert = (msg) => {
    if (soundEnabled) {
      try { window.__zolabPlayAlarm && window.__zolabPlayAlarm(18000); } catch (e) {}
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('ZoLab Timer', { body: msg });
    }
  };

  // Vòng lặp cập nhật đồng hồ đếm ngược mỗi giây
  useEffect(() => {
    const iv = setInterval(() => {
      setTimers(prev => prev.map(t => {
        if (!t.running) return t;
        if (t.leftSec <= 1) {
          playAlert(`Đã hết giờ: ${t.label}`);
          return { ...t, leftSec: 0, running: false };
        }
        const nextLeft = t.leftSec - 1;
        const elapsed = t.totalSec - nextLeft;
        if (remindInterval > 0 && elapsed > 0 && elapsed % (remindInterval * 60) === 0) {
          playAlert(`Nhắc nhở (${t.label}): Còn ${Math.ceil(nextLeft / 60)} phút`);
        }
        return { ...t, leftSec: nextLeft };
      }));
    }, 1000);
    return () => clearInterval(iv);
  }, [soundEnabled, remindInterval]);

  // Vòng lặp bấm giờ (Stopwatch)
  useEffect(() => {
    if (!swRunning) return;
    const start = Date.now() - swMs;
    const iv = setInterval(() => setSwMs(Date.now() - start), 30);
    return () => clearInterval(iv);
  }, [swRunning]);

  // Kiểm tra báo thức theo giờ thực mỗi 5 giây
  useEffect(() => {
    const iv = setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setAlarms(prev => prev.map(a => {
        if (a.active && !a.triggered && a.time === hhmm && now.getSeconds() < 6) {
          playAlert(`Báo thức ${a.time}: ${a.note || 'Đến giờ thao tác thí nghiệm'}`);
          return { ...a, triggered: true, active: false };
        }
        return a;
      }));
    }, 5000);
    return () => clearInterval(iv);
  }, [soundEnabled]);

  const formatHMS = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return h > 0
      ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const formatStopwatch = (ms) => {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    const centi = Math.floor((ms % 1000) / 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(centi).padStart(2, '0')}`;
  };

  const applyQuickPreset = (totalSeconds) => {
    setHrs(Math.floor(totalSeconds / 3600));
    setMins(Math.floor((totalSeconds % 3600) / 60));
    setSecs(totalSeconds % 60);
  };

  const handleAddTimer = (e) => {
    e.preventDefault();
    const total = (Number(hrs) || 0) * 3600 + (Number(mins) || 0) * 60 + (Number(secs) || 0);
    if (total <= 0) return;
    setTimers([
      {
        id: Date.now(),
        label: newLabel.trim() || `Bộ đếm #${timers.length + 1}`,
        totalSec: total,
        leftSec: total,
        running: true,
        colorIdx
      },
      ...timers
    ]);
    setNewLabel('');
    setColorIdx((colorIdx + 1) % colorBadges.length);
  };

  const recordLap = () => {
    const prevTotal = laps.length > 0 ? laps[0].totalMs : 0;
    setLaps([{ id: Date.now(), index: laps.length + 1, totalMs: swMs, splitMs: swMs - prevTotal }, ...laps]);
  };

  const handleAddAlarm = (e) => {
    e.preventDefault();
    if (!alarmTime) return;
    setAlarms([...alarms, { id: Date.now(), time: alarmTime, note: alarmNote.trim() || 'Kiểm tra mẫu thí nghiệm', active: true, triggered: false }]);
    setAlarmNote('');
  };

  const requestNotifPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(res => {
        if (res === 'granted') alert('Đã bật thông báo trình duyệt thành công!');
      });
    }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Thanh điều hướng chế độ và Cài đặt */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Timer className="text-emerald-600" /> Trạm quản lý thời gian thí nghiệm
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Chạy song song nhiều đồng hồ ủ mẫu, bấm giờ đo tốc độ phản ứng và hẹn giờ báo thức.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setSubTab('timers')}
              className={`px-3 py-1.5 rounded-lg transition ${subTab === 'timers' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
            >
              Đếm ngược ({timers.length})
            </button>
            <button
              onClick={() => setSubTab('stopwatch')}
              className={`px-3 py-1.5 rounded-lg transition ${subTab === 'stopwatch' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
            >
              Bấm giờ (Stopwatch)
            </button>
            <button
              onClick={() => setSubTab('alarms')}
              className={`px-3 py-1.5 rounded-lg transition ${subTab === 'alarms' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
            >
              Báo thức ({alarms.filter(a => a.active).length})
            </button>
          </div>

          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              showSettings ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Cài đặt chuông
          </button>
        </div>
      </div>

      {/* Bảng cài đặt âm thanh và nhắc nhở định kỳ */}
      {showSettings && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-600">Nhắc định kỳ khi đang đếm:</span>
            {[0, 5, 10, 15, 30].map(m => (
              <button
                key={m}
                onClick={() => setRemindInterval(m)}
                className={`px-2.5 py-1 rounded-lg border font-bold ${
                  remindInterval === m ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700'
                }`}
              >
                {m === 0 ? 'Tắt' : `${m} phút`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
              <input type="checkbox" checked={soundEnabled} onChange={e => setSoundEnabled(e.target.checked)} className="accent-emerald-600 w-4 h-4" />
              Âm báo khi hết giờ
            </label>
            <button onClick={requestNotifPermission} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg font-bold">
              Bật thông báo nền
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: ĐẾM NGƯỢC ĐA LUỒNG */}
      {subTab === 'timers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Cột trái (1/3): Tạo bộ đếm mới */}
          <form onSubmit={handleAddTimer} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 h-fit">
            <h3 className="font-bold text-sm text-slate-900">+ Tạo bộ đếm thời gian mới</h3>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Giờ</label>
                <input type="number" min="0" max="23" value={hrs} onChange={e => setHrs(e.target.value)} className="w-full p-2.5 border rounded-xl font-mono text-xl font-bold text-center bg-slate-50" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Phút</label>
                <input type="number" min="0" max="59" value={mins} onChange={e => setMins(e.target.value)} className="w-full p-2.5 border rounded-xl font-mono text-xl font-bold text-center bg-slate-50" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Giây</label>
                <input type="number" min="0" max="59" value={secs} onChange={e => setSecs(e.target.value)} className="w-full p-2.5 border rounded-xl font-mono text-xl font-bold text-center bg-slate-50" />
              </div>
            </div>

            {/* Các mốc thời gian chọn nhanh */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '30 giây', s: 30 },
                { label: '1 phút', s: 60 },
                { label: '2 phút', s: 120 },
                { label: '5 phút', s: 300 },
                { label: '10 phút', s: 600 },
                { label: '15 phút', s: 900 },
                { label: '30 phút', s: 1800 },
                { label: '1 giờ', s: 3600 },
              ].map(p => (
                <button
                  type="button"
                  key={p.s}
                  onClick={() => applyQuickPreset(p.s)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-xs font-semibold text-slate-600 transition"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <input
                value={newLabel}
                onChange={e => setNewLabel(e.target.value)}
                placeholder="Tên bước (VD: Ủ nhiệt 56°C, Rửa cột...)"
                className="w-full p-2.5 border rounded-xl text-xs font-medium"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-500 font-medium">Màu thẻ:</span>
                <div className="flex gap-1.5">
                  {colorBadges.map((cb, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setColorIdx(idx)}
                      className={`w-5 h-5 rounded-full ${cb.dot} ${colorIdx === idx ? 'ring-2 ring-offset-2 ring-slate-900' : 'opacity-50'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition">
              <Play size={14} /> Bắt đầu đếm ngay
            </button>
          </form>

          {/* Cột phải (2/3): Danh sách đồng hồ đang chạy */}
          <div className="lg:col-span-2 space-y-3">
            {timers.length === 0 ? (
              <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-400 text-sm">
                Chưa có bộ đếm nào. Hãy chọn thời gian ở khung bên trái để bắt đầu.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {timers.map(t => {
                  const theme = colorBadges[t.colorIdx % colorBadges.length];
                  const pct = t.totalSec > 0 ? Math.round((t.leftSec / t.totalSec) * 100) : 0;
                  const isFinished = t.leftSec === 0;
                  return (
                    <div
                      key={t.id}
                      className={`p-5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 ${
                        isFinished ? 'border-rose-500 bg-rose-50 animate-pulse' : theme.border
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-slate-900 truncate">{t.label}</span>
                        <button onClick={() => setTimers(timers.filter(item => item.id !== t.id))} className="text-slate-400 hover:text-rose-600">
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className={`text-4xl font-mono font-extrabold tracking-tight ${isFinished ? 'text-rose-600' : 'text-slate-900'}`}>
                        {formatHMS(t.leftSec)}
                      </div>

                      <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-500 ${isFinished ? 'bg-rose-500' : theme.bar}`} style={{ width: `${pct}%` }} />
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setTimers(timers.map(item => item.id === t.id ? { ...item, running: !item.running } : item))}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 ${
                              t.running ? 'bg-amber-500 text-white' : 'bg-slate-900 text-white'
                            }`}
                          >
                            {t.running ? <><Pause size={12} /> Tạm dừng</> : <><Play size={12} /> Chạy tiếp</>}
                          </button>
                          <button
                            onClick={() => setTimers(timers.map(item => item.id === t.id ? { ...item, leftSec: item.totalSec, running: false } : item))}
                            className="p-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600"
                            title="Đặt lại từ đầu"
                          >
                            <RotateCcw size={14} />
                          </button>
                        </div>

                        <button
                          onClick={() => setTimers(timers.map(item => item.id === t.id ? { ...item, totalSec: item.totalSec + 60, leftSec: item.leftSec + 60 } : item))}
                          className="px-2.5 py-1.5 bg-white/90 hover:bg-white border border-slate-200 rounded-xl text-[11px] font-bold text-slate-700"
                        >
                          +1 phút
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BẤM GIỜ THỂ THAO và GHI MỐC (STOPWATCH) */}
      {subTab === 'stopwatch' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl mx-auto text-center space-y-5">
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Đồng hồ bấm giờ phản ứng</span>
            <div className="text-5xl sm:text-6xl font-mono font-extrabold text-slate-900 my-3">
              {formatStopwatch(swMs)}
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setSwRunning(!swRunning)}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 text-white shadow-sm ${
                  swRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {swRunning ? <><Pause size={16} /> Tạm dừng</> : <><Play size={16} /> Bắt đầu</>}
              </button>
              <button
                onClick={recordLap}
                disabled={swMs === 0}
                className="px-4 py-2.5 rounded-xl text-sm font-bold bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800"
              >
                Ghi mốc (Lap)
              </button>
              <button
                onClick={() => { setSwRunning(false); setSwMs(0); setLaps([]); }}
                className="px-3.5 py-2.5 rounded-xl text-sm font-bold bg-rose-50 text-rose-600 hover:bg-rose-100"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>

          {laps.length > 0 && (
            <div className="text-left border rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-2.5">Mốc số</th>
                    <th className="p-2.5">Khoảng chênh (Split)</th>
                    <th className="p-2.5 text-right">Tổng thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {laps.map(l => (
                    <tr key={l.id}>
                      <td className="p-2.5 font-sans font-bold text-slate-700">Mốc #{l.index}</td>
                      <td className="p-2.5 text-emerald-700">+{formatStopwatch(l.splitMs)}</td>
                      <td className="p-2.5 text-right font-bold text-slate-900">{formatStopwatch(l.totalMs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BÁO THỨC THEO GIỜ THỰC */}
      {subTab === 'alarms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <form onSubmit={handleAddAlarm} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Đặt lịch báo thức trong ngày</h3>
            <input
              type="time"
              value={alarmTime}
              onChange={e => setAlarmTime(e.target.value)}
              className="w-full p-3 border rounded-xl text-3xl font-mono font-extrabold text-center bg-slate-50"
            />
            <input
              value={alarmNote}
              onChange={e => setAlarmNote(e.target.value)}
              placeholder="Nội dung nhắc nhở (VD: Lấy đĩa thạch khỏi tủ ấm)..."
              className="w-full p-2.5 border rounded-xl text-xs"
            />
            <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">
              + Thêm báo thức ({alarmTime})
            </button>
          </form>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900">Danh sách báo thức ({alarms.length})</h3>
            {alarms.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">Chưa có báo thức nào được đặt.</p>
            ) : (
              alarms.map(a => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50">
                  <div>
                    <span className="text-xl font-mono font-extrabold text-slate-900 mr-2">{a.time}</span>
                    <span className="text-xs text-slate-600">{a.note}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={a.active}
                      onChange={e => setAlarms(alarms.map(item => item.id === a.id ? { ...item, active: e.target.checked, triggered: false } : item))}
                      className="w-4 h-4 accent-emerald-600"
                    />
                    <button onClick={() => setAlarms(alarms.filter(item => item.id !== a.id))} className="text-slate-400 hover:text-rose-600">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
/* ==================== TRẠM ĐIỀU PHỐI và LẬP KẾ HOẠCH THÍ NGHIỆM (LAB SCHEDULER) ==================== */
function LabCalendarWorkspace({ user }) {
  const categories = {
    experiment: { label: "Thí nghiệm", dot: "#059669" },
    booking: { label: "Đặt thiết bị", dot: "#0284c7" },
    prep: { label: "Chuẩn bị mẫu", dot: "#d97706" },
    event: { label: "Họp / Seminar", dot: "#4f46e5" },
  };

  const [viewMode, setViewMode] = useState("month"); // list | week | month | year
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [showComposer, setShowComposer] = useState(false);
  const [category, setCategory] = useState("experiment");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("08:00");
  const [note, setNote] = useState("");

  const [events, setEvents] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("zolab_lab_calendar") || "null");
      return Array.isArray(saved) ? saved : [];
    } catch (e) { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem("zolab_lab_calendar", JSON.stringify(events)); } catch (e) {}
  }, [events]);

  const addEvent = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item = { id: Date.now(), title: title.trim(), category, date, time, note: note.trim(), done: false };
    setEvents((prev) => [item, ...prev].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)));
    setTitle(""); setNote(""); setShowComposer(false);
  };

  const toggleDone = (id) => setEvents((prev) => prev.map((ev) => (ev.id === id ? { ...ev, done: !ev.done } : ev)));
  const removeEvent = (id) => setEvents((prev) => prev.filter((ev) => ev.id !== id));

  const todayStr = new Date().toISOString().split("T")[0];
  const curYear = anchorDate.getFullYear();
  const curMonth = anchorDate.getMonth();

  const shiftMonth = (delta) => setAnchorDate(new Date(curYear, curMonth + delta, 1));
  const shiftYear = (delta) => setAnchorDate(new Date(curYear + delta, curMonth, 1));

  // Dữ liệu 7 ngày tới
  const weekEvents = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx);
    const ds = d.toISOString().split("T")[0];
    return {
      dateStr: ds,
      label: d.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit" }),
      items: events.filter((ev) => ev.date === ds),
    };
  });

  // Dữ liệu lưới tháng
  const firstDay = new Date(curYear, curMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Thứ 2 = 0
  const daysInMonth = new Date(curYear, curMonth + 1, 0).getDate();
  const monthCells = Array.from({ length: startOffset + daysInMonth }).map((_, idx) => {
    if (idx < startOffset) return null;
    const dayNum = idx - startOffset + 1;
    const ds = curYear + "-" + String(curMonth + 1).padStart(2, "0") + "-" + String(dayNum).padStart(2, "0");
    return { dayNum, dateStr: ds, items: events.filter((ev) => ev.date === ds) };
  });

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
          {[
            { id: "list", label: "DS" },
            { id: "week", label: "7 ngày" },
            { id: "month", label: "Tháng" },
            { id: "year", label: "Năm" },
          ].map((tab) => {
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={"flex-1 py-2 rounded-xl text-xs font-semibold transition " + (active ? "text-white shadow-sm" : "text-slate-600 dark:text-slate-300")}
                style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setShowComposer((v) => !v)}
          className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-white shrink-0 active:scale-95 transition"
          style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
        >
          {showComposer ? "Đóng" : "+ Thêm"}
        </button>
      </div>

      {showComposer && (
        <form onSubmit={addEvent} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3 shadow-sm">
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nội dung lịch..." className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(categories).map(([key, cfg]) => {
              const active = category === key;
              return (
                <button key={key} type="button" onClick={() => setCategory(key)} className={"px-3 py-1.5 rounded-full text-xs font-semibold border transition " + (active ? "text-white border-transparent" : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700")} style={active ? { backgroundColor: cfg.dot } : undefined}>
                  {cfg.label}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
          </div>
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú ngắn..." className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white" />
          <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-semibold text-white" style={{ backgroundColor: "var(--zolab-accent, #059669)" }}>Lưu lịch trình</button>
        </form>
      )}

      {viewMode === "month" && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => shiftMonth(-1)} className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200">‹</button>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Tháng {curMonth + 1} / {curYear}</div>
            <button type="button" onClick={() => shiftMonth(1)} className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200">›</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400">
            {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthCells.map((cell, idx) => {
              if (!cell) return <div key={"e" + idx} />;
              const isToday = cell.dateStr === todayStr;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => { setDate(cell.dateStr); setShowComposer(true); }}
                  className={"min-h-[46px] rounded-xl p-1 flex flex-col items-center justify-start border text-xs transition " + (isToday ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 font-bold" : "border-slate-100 dark:border-slate-800")}
                >
                  <span className="text-slate-800 dark:text-slate-100">{cell.dayNum}</span>
                  <div className="flex flex-wrap justify-center gap-0.5 mt-1">
                    {cell.items.slice(0, 3).map((ev) => (
                      <span key={ev.id} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: (categories[ev.category] || categories.experiment).dot }} />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === "year" && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => shiftYear(-1)} className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200">‹</button>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Năm {curYear}</div>
            <button type="button" onClick={() => shiftYear(1)} className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200">›</button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 12 }).map((_, mIdx) => {
              const prefix = curYear + "-" + String(mIdx + 1).padStart(2, "0");
              const count = events.filter((ev) => ev.date.startsWith(prefix)).length;
              const isCur = new Date().getFullYear() === curYear && new Date().getMonth() === mIdx;
              return (
                <button
                  key={mIdx}
                  type="button"
                  onClick={() => { setAnchorDate(new Date(curYear, mIdx, 1)); setViewMode("month"); }}
                  className={"rounded-xl p-3 border text-center transition " + (isCur ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30" : "border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40")}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Tháng {mIdx + 1}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{count > 0 ? count + " lịch" : "Trống"}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === "list" && (
        events.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center text-sm text-slate-500">Chưa có lịch nào. Bấm <b>+ Thêm</b> để tạo mới.</div>
        ) : (
          <div className="space-y-2.5">
            {events.map((ev) => {
              const cfg = categories[ev.category] || categories.experiment;
              return (
                <div key={ev.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 flex items-start gap-3 shadow-sm">
                  <button type="button" onClick={() => toggleDone(ev.id)} className="mt-0.5 w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center text-[10px] text-white" style={{ borderColor: cfg.dot, backgroundColor: ev.done ? cfg.dot : "transparent" }}>{ev.done ? "✓" : ""}</button>
                  <div className="flex-1 min-w-0">
                    <div className={"text-sm font-bold text-slate-900 dark:text-white break-words " + (ev.done ? "line-through opacity-50" : "")}>{ev.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span>{ev.date === todayStr ? "Hôm nay" : ev.date} · {ev.time}</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">{cfg.label}</span>
                    </div>
                    {ev.note && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{ev.note}</div>}
                  </div>
                  <button type="button" onClick={() => removeEvent(ev.id)} className="text-slate-400 hover:text-rose-500 text-xs px-1">✕</button>
                </div>
              );
            })}
          </div>
        )
      )}

      {viewMode === "week" && (
        <div className="space-y-2.5">
          {weekEvents.map((day) => (
            <div key={day.dateStr} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{day.dateStr === todayStr ? "Hôm nay — " : ""}{day.label}</div>
              {day.items.length === 0 ? <div className="text-xs text-slate-400">Trống</div> : day.items.map((ev) => {
                const cfg = categories[ev.category] || categories.experiment;
                return (
                  <div key={ev.id} className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-100">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cfg.dot }} />
                    <span className="font-mono text-xs text-slate-500 shrink-0">{ev.time}</span>
                    <span className={"break-words " + (ev.done ? "line-through opacity-50" : "")}>{ev.title}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== 17 và 18. SỔ TAY PROTOCOL và GHI CHÚ ĐỒNG BỘ CLOUD ==================== */
function CloudNotesTool({ user, type, title, placeholder }) {
  const [items, setItems] = useState([]);
  const [heading, setHeading] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!user) { setItems([]); return; }
    const q = query(collection(db, type), where("uid", "==", user.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setItems(list);
    });
    return () => unsub();
  }, [user, type]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return alert("Bạn hãy bấm 'Đăng nhập Google' ở góc dưới bên trái để lưu dữ liệu lên Cloud nhé!");
    if (!heading.trim()) return;
    await addDoc(collection(db, type), {
      uid: user.uid,
      heading,
      content,
      createdAt: serverTimestamp()
    });
    setHeading('');
    setContent('');
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-3xl">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      {!user && (
        <div className="p-3 mb-4 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl">
          Bạn chưa đăng nhập. Hãy đăng nhập Google ở thanh bên trái để lưu và đồng bộ dữ liệu giữa Máy tính và Điện thoại.
        </div>
      )}
      <form onSubmit={handleSave} className="space-y-3 mb-6">
        <input value={heading} onChange={e => setHeading(e.target.value)} placeholder={placeholder} className="w-full p-2.5 border rounded-xl text-sm font-semibold" />
        <textarea rows="4" value={content} onChange={e => setContent(e.target.value)} placeholder="Nội dung chi tiết các bước pha chế, thông số máy, kết quả quan sát..." className="w-full p-2.5 border rounded-xl text-sm" />
        <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5">
          <Plus size={16} /> Lưu lên Cloud
        </button>
      </form>

      <div className="space-y-3">
        {items.map(item => (
          <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
            <div className="flex justify-between items-start gap-2">
              <h3 className="font-bold text-slate-900">{item.heading}</h3>
              <button onClick={() => deleteDoc(doc(db, type, item.id))} className="text-slate-400 hover:text-rose-600">
                <Trash2 size={15} />
              </button>
            </div>
            <p className="text-sm text-slate-600 whitespace-pre-line mt-2">{item.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== GIAO DIỆN XEM TRƯỚC THU NHỎ KHI HOVER ==================== */
function ToolPreviewMockup({ id }) {
  switch (id) {
    case 'nanodrop':
      case 'qpcr':
      case 'plate':
      case 'curve':
      case 'gel':
      case 'buffer':
      case 'blood':
      case 'culture':
      case 'neubauer':
      case 'colony':
      case 'measurer':
      case 'molarity':
      case 'dilution':
      case 'counter':
      case 'timer':
      case 'calendar':
      case 'protocols':
      case 'notes':
      case 'converter':
      case 'equation': {
        const previewMap = {
          nanodrop: <NanoDropTool />,
          qpcr: <QpcrTool />,
          plate: <PlateLabellingWorkspace user={null} />,
          curve: <CalibrationCurveWorkspace user={null} />,
          gel: <GelLadderWorkspace user={null} />,
          buffer: <BufferRecipeWorkspace user={null} />,
          blood: <BloodCellWorkspace user={null} />,
          culture: <CellCultureWorkspace user={null} />,
          neubauer: <NeubauerWorkspace user={null} />,
          colony: <ColonyWorkspace user={null} />,
          measurer: <ImageMeasurerWorkspace user={null} />,
          molarity: <MolarityWorkspace user={null} />,
          dilution: <DilutionWorkspace user={null} />,
          counter: <MultiCounterWorkspace user={null} />,
          timer: (<><MultiTimerWorkspace /><div className="max-w-3xl mx-auto px-4 pb-24"><ZolabAlarmPicker /></div></>),
          calendar: <LabCalendarWorkspace user={null} />,
          protocols: <ProtocolsWorkspace user={null} />,
          notes: <LabNotesWorkspace user={null} />,
          converter: <UnitConverterWorkspace />,
          equation: <CustomEquationWorkspace />,
        };
        return (
          <div className="relative w-full h-[155px] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            <div
              className="pointer-events-none select-none origin-top-left p-4"
              style={{
                width: "900px",
                transform: "scale(0.32)",
                transformOrigin: "top left",
              }}
            >
              {previewMap[id] || null}
            </div>
          </div>
        );
      }
      default:
      return (
        <div className="space-y-1 text-[10px]">
          <div className="bg-white border border-slate-200 p-1.5 rounded font-bold text-slate-800">ZoLab Lab Assistant</div>
          <div className="text-emerald-600 font-semibold text-right">✓ Sẵn sàng sử dụng</div>
        </div>
      );
  }
}

/* ==================== TRÌNH QUẢN LÝ và CHẠY QUY TRÌNH TƯƠNG TÁC (PROTOCOLS) ==================== */
function ProtocolsWorkspace({ user }) {
  const [protocols, setProtocols] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  // State tạo / chỉnh sửa quy trình
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [allowNegativeTimer, setAllowNegativeTimer] = useState(false);
  const [steps, setSteps] = useState([
    { id: 1, kind: 'step', text: '', minutes: 0, done: false }
  ]);
  const [reagents, setReagents] = useState([
    { id: 1, name: '', checked: false }
  ]);

  // State AI chuyển văn bản thành quy trình
  const [showAiBox, setShowAiBox] = useState(false);
  const [rawNotes, setRawNotes] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  // Đồng hồ đếm ngược gắn trực tiếp vào từng bước khi chạy (hỗ trợ đếm âm nếu allowNegativeTimer = true)
  const [activeTimerStepId, setActiveTimerStepId] = useState(null);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);

  useEffect(() => {
    if (!user) { setProtocols([]); return; }
    const q = query(collection(db, 'protocols_v2'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setProtocols(list);
    });
  }, [user]);

  useEffect(() => {
    if (!activeTimerStepId) return;
    const interval = setInterval(() => {
      setTimerSecondsLeft(prev => {
        if (prev === 1) {
          try { new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play(); } catch (e) {}
        }
        if (prev <= 1 && !allowNegativeTimer) {
          setActiveTimerStepId(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTimerStepId, allowNegativeTimer]);

  const startStepTimer = (step) => {
    if (activeTimerStepId === step.id) {
      setActiveTimerStepId(null);
      return;
    }
    setActiveTimerStepId(step.id);
    setTimerSecondsLeft(Math.round((parseFloat(step.minutes) || 1) * 60));
  };

  const formatSec = (s) => {
    const isNeg = s < 0;
    const abs = Math.abs(s);
    const m = Math.floor(abs / 60);
    const sec = abs % 60;
    return `${isNeg ? '-' : ''}${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const loadSampleTemplate = () => {
    setIsCreating(true);
    setSelectedId(null);
    setTitle('Tách chiết RNA tổng số (Trizol / Cột lọc)');
    setDescription('Quy trình tách chiết RNA độ tinh sạch cao phục vụ phản ứng One-step Real-time RT-PCR.');
    setSteps([
      { id: 10, kind: 'group', text: 'Giai đoạn 1: Ly giải mô và Tách pha', minutes: 0, done: false },
      { id: 1, kind: 'step', text: 'Nghiền đồng nhất 30–50 mg mẫu mô trong 500 µL dung dịch ly giải, ủ ở nhiệt độ phòng.', minutes: 5, done: false },
      { id: 2, kind: 'step', text: 'Thêm 100 µL Chloroform, vortex mạnh 15 giây, ủ yên rồi ly tâm 12.000 rpm ở 4°C.', minutes: 15, done: false },
      { id: 11, kind: 'group', text: 'Giai đoạn 2: Rửa cột và Thu hồi RNA', minutes: 0, done: false },
      { id: 3, kind: 'step', text: 'Hút pha nổi trong suốt sang tube mới, thêm Ethanol 70% tỷ lệ 1:1 và nạp lên cột lọc.', minutes: 2, done: false },
      { id: 4, kind: 'step', text: 'Rửa cột 2 lần bằng đệm Wash Buffer, ly tâm khô cột 2 phút và thu hồi RNA bằng 30 µL nước không RNase.', minutes: 3, done: false },
    ]);
    setReagents([
      { id: 1, name: 'Dung dịch ly giải RNA / Trizol', checked: false },
      { id: 2, name: 'Chloroform tinh khiết và Ethanol 70%', checked: false },
      { id: 3, name: 'Cột lọc RNA và Tube 1.5 mL không RNase', checked: false },
      { id: 4, name: 'Nuclease-free Water (làm lạnh)', checked: false },
    ]);
  };

  const handleAiParseProtocol = async () => {
    const activeKey = (import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('zolab_gemini_key') || '').trim();
    if (!activeKey) return alert('Vui lòng cấu hình Gemini API Key ở mục Cài đặt hoặc Đếm khuẩn lạc trước.');
    if (!rawNotes.trim()) return;

    setIsParsing(true);
    try {
      const prompt = `Trích xuất đoạn mô tả thí nghiệm sau thành cấu trúc quy trình phòng lab chuẩn.
Trả về DUY NHẤT JSON hợp lệ (không markdown) theo định dạng:
{
  "title": "Tên quy trình ngắn gọn",
  "description": "Mục tiêu quy trình 1 câu",
  "steps": [{"kind": "step", "text": "Mô tả chi tiết bước 1", "minutes": 5}],
  "reagents": ["Hóa chất hoặc dụng cụ 1", "Hóa chất 2"]
}
Nếu bước nào không có thời gian chờ/ủ/ly tâm, để "minutes": 0.
Văn bản đầu vào:
${rawNotes}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${getActiveAiConfig().model}:generateContent?key=${activeKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.2 }
          })
        }
      );
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

      setIsCreating(true);
      setSelectedId(null);
      setTitle(parsed.title || 'Quy trình mới từ AI');
      setDescription(parsed.description || '');
      setSteps((parsed.steps || []).map((s, i) => ({
        id: Date.now() + i,
        kind: s.kind === 'group' ? 'group' : 'step',
        text: s.text || '',
        minutes: Number(s.minutes) || 0,
        done: false
      })));
      setReagents((parsed.reagents || []).map((r, i) => ({
        id: Date.now() + 100 + i,
        name: r,
        checked: false
      })));
      setShowAiBox(false);
      setRawNotes('');
    } catch (err) {
      alert('Không thể phân tích quy trình: ' + err.message);
    } finally {
      setIsParsing(false);
    }
  };

  const handleSaveProtocol = async () => {
    if (!user) return alert('Bạn hãy đăng nhập Google để lưu quy trình lên Cloud!');
    if (!title.trim()) return alert('Vui lòng nhập tên quy trình.');
    await addDoc(collection(db, 'protocols_v2'), {
      uid: user.uid,
      title,
      description,
      allowNegativeTimer,
      steps: steps.filter(s => s.text.trim()),
      reagents: reagents.filter(r => r.name.trim()),
      createdAt: serverTimestamp()
    });
    setIsCreating(false);
  };

  const openSavedProtocol = (p) => {
    setSelectedId(p.id);
    setIsCreating(false);
    setTitle(p.title);
    setDescription(p.description || '');
    setAllowNegativeTimer(!!p.allowNegativeTimer);
    setSteps((p.steps || []).map((s, i) => ({ ...s, id: s.id || i + 1, kind: s.kind || 'step', done: false })));
    setReagents((p.reagents || []).map((r, i) => ({ ...r, id: r.id || i + 1, checked: false })));
  };

  const actionableSteps = steps.filter(s => s.kind !== 'group');
  const completedSteps = actionableSteps.filter(s => s.done).length;
  const progressPct = actionableSteps.length > 0 ? Math.round((completedSteps / actionableSteps.length) * 100) : 0;

  let stepCounter = 0;

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Thanh tiêu đề và Nút hành động */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="text-emerald-600" /> Quy trình thí nghiệm tương tác (SOPs)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Thiết kế từng bước theo nhóm giai đoạn, chạy đồng hồ đếm ngược và bảng kiểm vật tư.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowAiBox(!showAiBox)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 transition"
          >
            ✨ Tạo nhanh từ văn bản (AI)
          </button>
          <button
            onClick={loadSampleTemplate}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
          >
            + Quy trình mẫu
          </button>
          <button
            onClick={() => {
              setIsCreating(true);
              setSelectedId(null);
              setTitle('');
              setDescription('');
              setSteps([{ id: 1, kind: 'step', text: '', minutes: 0, done: false }]);
              setReagents([{ id: 1, name: '', checked: false }]);
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus size={15} /> Tạo quy trình mới
          </button>
        </div>
      </div>

      {/* Khung AI chuyển ghi chú thô thành quy trình */}
      {showAiBox && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-5 rounded-2xl border border-emerald-200 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-emerald-950">Dán đoạn mô tả quy trình từ bài báo / giáo trình / ghi chú tay:</h3>
            <button onClick={() => setShowAiBox(false)} className="text-xs text-slate-500 hover:text-slate-800">Đóng</button>
          </div>
          <textarea
            rows="3"
            value={rawNotes}
            onChange={e => setRawNotes(e.target.value)}
            placeholder="Ví dụ: Lấy 100 µL dịch mẫu cho vào ống Eppendorf, thêm 20 µL Proteinase K, ủ ở 56°C trong 30 phút..."
            className="w-full p-3 rounded-xl border border-emerald-200 bg-white text-sm"
          />
          <button
            onClick={handleAiParseProtocol}
            disabled={isParsing}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold"
          >
            {isParsing ? 'AI đang tách bước và vật tư...' : 'Tự động chia bước và danh sách hóa chất'}
          </button>
        </div>
      )}

      {/* Không gian làm việc 2 cột */}
      {(isCreating || selectedId) ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Cột trái (2/3): Các bước thao tác */}
          <div className="lg:col-span-2 bg-white p-5 md:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <button
                onClick={() => { setIsCreating(false); setSelectedId(null); setActiveTimerStepId(null); }}
                className="text-xs font-semibold text-slate-500 hover:text-emerald-700"
              >
                ← Quay lại danh sách
              </button>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  Tiến độ: {completedSteps}/{actionableSteps.length} ({progressPct}%)
                </span>
                <button
                  onClick={() => window.print()}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                >
                  In / PDF
                </button>
                {isCreating && (
                  <button onClick={handleSaveProtocol} className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">
                    Lưu Cloud
                  </button>
                )}
              </div>
            </div>

            {isCreating ? (
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Nhập tên quy trình (VD: Chạy PCR khuếch đại gen 16S)..."
                className="w-full text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 outline-none focus:border-emerald-500"
              />
            ) : (
              <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            )}

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progressPct}%` }} />
            </div>

            <div className="space-y-3 pt-1">
              {steps.map((step) => {
                if (step.kind === 'group') {
                  return (
                    <div key={step.id} className="pt-2">
                      <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-900 text-white text-xs font-bold">
                        {isCreating ? (
                          <input
                            value={step.text}
                            onChange={e => setSteps(steps.map(s => s.id === step.id ? { ...s, text: e.target.value } : s))}
                            placeholder="Tên nhóm giai đoạn (VD: Giai đoạn 1 - Chuẩn bị mẫu)..."
                            className="bg-transparent outline-none flex-1 text-white placeholder:text-emerald-300"
                          />
                        ) : (
                          <span>{step.text}</span>
                        )}
                        {isCreating && (
                          <button onClick={() => setSteps(steps.filter(s => s.id !== step.id))} className="text-emerald-300 hover:text-white">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                stepCounter += 1;
                const isTiming = activeTimerStepId === step.id;
                const isOvertime = isTiming && timerSecondsLeft < 0;

                return (
                  <div
                    key={step.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      step.done ? 'bg-emerald-50/50 border-emerald-200' : isTiming ? 'bg-amber-50/70 border-amber-300 shadow-sm' : 'bg-slate-50/60 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={!!step.done}
                        onChange={e => setSteps(steps.map(s => s.id === step.id ? { ...s, done: e.target.checked } : s))}
                        className="mt-1 w-4 h-4 accent-emerald-600 cursor-pointer"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Bước {stepCounter}</span>
                          {isCreating ? (
                            <div className="flex items-center gap-1.5 text-xs">
                              <span className="text-slate-500">Phút:</span>
                              <input
                                type="number"
                                step="0.5"
                                value={step.minutes}
                                onChange={e => setSteps(steps.map(s => s.id === step.id ? { ...s, minutes: e.target.value } : s))}
                                className="w-14 p-1 border rounded bg-white text-center font-semibold"
                              />
                              <button onClick={() => setSteps(steps.filter(s => s.id !== step.id))} className="text-slate-400 hover:text-rose-500 ml-1">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ) : (
                            step.minutes > 0 && (
                              <button
                                onClick={() => startStepTimer(step)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition ${
                                  isOvertime
                                    ? 'bg-rose-600 text-white animate-pulse'
                                    : isTiming
                                    ? 'bg-amber-500 text-white animate-pulse'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:border-emerald-400'
                                }`}
                              >
                                <Timer size={12} /> {isTiming ? formatSec(timerSecondsLeft) : `${step.minutes} phút`}
                              </button>
                            )
                          )}
                        </div>

                        {isCreating ? (
                          <textarea
                            rows="2"
                            value={step.text}
                            onChange={e => setSteps(steps.map(s => s.id === step.id ? { ...s, text: e.target.value } : s))}
                            placeholder="Nhập thao tác chi tiết của bước này..."
                            className="w-full p-2 border rounded-lg text-sm bg-white"
                          />
                        ) : (
                          <p className={`text-sm leading-relaxed ${step.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                            {step.text}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {isCreating && (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={() => setSteps([...steps, { id: Date.now(), kind: 'step', text: '', minutes: 0, done: false }])}
                  className="py-2.5 border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-xl text-xs font-bold text-slate-600 hover:text-emerald-700 transition"
                >
                  + Thêm bước thao tác
                </button>
                <button
                  onClick={() => setSteps([...steps, { id: Date.now(), kind: 'group', text: 'Giai đoạn mới', minutes: 0, done: false }])}
                  className="py-2.5 border-2 border-dashed border-emerald-300 hover:border-emerald-500 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50/40 transition"
                >
                  + Thêm nhóm bước (Group)
                </button>
              </div>
            )}
          </div>

          {/* Cột phải (1/3): Ghi chú, Cài đặt Timer và Bảng kiểm vật tư */}
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Ghi chú và Cài đặt</h4>
              {isCreating ? (
                <textarea
                  rows="3"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Lưu ý nhiệt độ, tốc độ ly tâm hoặc cảnh báo an toàn..."
                  className="w-full p-2.5 border rounded-xl text-xs"
                />
              ) : (
                <p className="text-xs text-slate-600 leading-relaxed">{description || 'Không có ghi chú bổ sung.'}</p>
              )}

              <label className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs cursor-pointer">
                <div>
                  <span className="font-bold text-slate-800 block">Cho phép đếm âm giờ</span>
                  <span className="text-[10px] text-slate-400">Tiếp tục đếm quá mốc 00:00 để biết thời gian ủ lố</span>
                </div>
                <input
                  type="checkbox"
                  checked={allowNegativeTimer}
                  onChange={e => setAllowNegativeTimer(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Hóa chất và Vật tư cần chuẩn bị</h4>
              <div className="space-y-2">
                {reagents.map(r => (
                  <div key={r.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!r.checked}
                      onChange={e => setReagents(reagents.map(item => item.id === r.id ? { ...item, checked: e.target.checked } : item))}
                      className="w-4 h-4 accent-emerald-600"
                    />
                    {isCreating ? (
                      <>
                        <input
                          value={r.name}
                          onChange={e => setReagents(reagents.map(item => item.id === r.id ? { ...item, name: e.target.value } : item))}
                          placeholder="Tên hóa chất / dụng cụ..."
                          className="flex-1 p-1.5 border rounded-lg text-xs"
                        />
                        <button onClick={() => setReagents(reagents.filter(item => item.id !== r.id))} className="text-slate-400 hover:text-rose-500">
                          <Trash2 size={13} />
                        </button>
                      </>
                    ) : (
                      <span className={`text-xs ${r.checked ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}`}>{r.name}</span>
                    )}
                  </div>
                ))}
              </div>
              {isCreating && (
                <button
                  onClick={() => setReagents([...reagents, { id: Date.now(), name: '', checked: false }])}
                  className="mt-3 text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
                >
                  <Plus size={13} /> Thêm hóa chất / vật tư
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Danh sách quy trình đã lưu */
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          {!user && (
            <div className="p-3 mb-4 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl">
              Bạn chưa đăng nhập. Hãy đăng nhập Google để lưu và đồng bộ dữ liệu giữa Máy tính và Điện thoại.
            </div>
          )}

          {protocols.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <FileText size={24} />
              </div>
              <h3 className="font-bold text-slate-900">Chưa có quy trình nào được lưu</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Viết quy trình một lần, chạy từng bước có đồng hồ đếm ngược ngay tại bàn thí nghiệm.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <button onClick={loadSampleTemplate} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
                  Dùng thử quy trình mẫu
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {protocols.map(p => (
                <div key={p.id} className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-300 bg-slate-50/50 flex flex-col justify-between gap-3 transition">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-slate-900">{p.title}</h3>
                      <button onClick={() => deleteDoc(doc(db, 'protocols_v2', p.id))} className="text-slate-400 hover:text-rose-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{p.description || 'Quy trình thực hành chuẩn'}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                    <span className="text-[11px] text-slate-500 font-medium">
                      {(p.steps || []).filter(s => s.kind !== 'group').length} bước • {(p.reagents || []).length} vật tư
                    </span>
                    <button
                      onClick={() => openSavedProtocol(p)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Play size={12} /> Chạy quy trình
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ==================== TRUNG TÂM TÀI KHOẢN và CÀI ĐẶT (DESKTOP và MOBILE) ==================== */
function MobileSettingsWorkspace({ user, handleLogin, handleLogout }) {
  const [customName, setCustomName] = useState(
    () => localStorage.getItem("zolab_display_name") || user?.displayName || "Thành viên ZoLab"
  );
  
  // ZOLAB_SETTINGS_AVATAR: Đổi và đồng bộ ảnh đại diện trong trang Cài đặt
  const [settingsAvatar, setSettingsAvatar] = useState(() => {
    try { return localStorage.getItem("zolab_custom_avatar") || ""; } catch { return ""; }
  });
  const settingsAvatarInputRef = useRef(null);

  useEffect(() => {
    const syncAv = () => {
      try { setSettingsAvatar(localStorage.getItem("zolab_custom_avatar") || ""); } catch {}
    };
    window.addEventListener("zolab-profile-updated", syncAv);
    window.addEventListener("storage", syncAv);
    return () => {
      window.removeEventListener("zolab-profile-updated", syncAv);
      window.removeEventListener("storage", syncAv);
    };
  }, []);

  const handleSettingsAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP...).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        setSettingsAvatar(dataUrl);
        try { localStorage.setItem("zolab_custom_avatar", dataUrl); } catch {}
        window.dispatchEvent(new Event("zolab-profile-updated"));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const [editingName, setEditingName] = useState(false);
  const [uiTheme, setUiTheme] = useState(
    () => localStorage.getItem("zolab_ui_theme") || "light"
  );
  const [accentTheme, setAccentTheme] = useState(
    () => localStorage.getItem("zolab_accent_theme") || "emerald"
  );
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", uiTheme || "light");
    root.setAttribute("data-accent", accentTheme || "emerald");
    root.classList.toggle("dark", uiTheme === "dim");
    localStorage.setItem("zolab_ui_theme", uiTheme);
    localStorage.setItem("zolab_accent_theme", accentTheme);
  }, [uiTheme, accentTheme]);

  const [hapticEnabled, setHapticEnabled] = useState(
    () => localStorage.getItem("zolab_haptic") !== "false"
  );
  const [timerVibrate, setTimerVibrate] = useState(
    () => localStorage.getItem("zolab_timer_vibrate") !== "false"
  );
  const [selectedSound, setSelectedSound] = useState(
    () => localStorage.getItem("zolab_timer_sound") || "chime"
  );
  const [keepAwake, setKeepAwake] = useState(false);
  const [cloudSyncEnabled, setCloudSyncEnabled] = useState(
    () => localStorage.getItem("zolab_cloud_sync") !== "false"
  );
  const [savedToast, setSavedToast] = useState("");

  useEffect(() => {
    if (user?.displayName && !localStorage.getItem("zolab_display_name")) {
      setCustomName(user.displayName);
    }
  }, [user]);

  useEffect(() => {
    let lock = null;
    if (keepAwake && "wakeLock" in navigator) {
      navigator.wakeLock.request("screen").then(l => { lock = l; }).catch(() => {});
    }
    return () => { if (lock) lock.release().catch(() => {}); };
  }, [keepAwake]);

  const toast = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(""), 1800);
  };

  const toggleHaptic = () => {
    const next = !hapticEnabled;
    setHapticEnabled(next);
    localStorage.setItem("zolab_haptic", String(next));
    if (next && navigator.vibrate) navigator.vibrate(15);
  };

  const toggleTimerVibrate = () => {
    const next = !timerVibrate;
    setTimerVibrate(next);
    localStorage.setItem("zolab_timer_vibrate", String(next));
  };

  const toggleCloudSync = () => {
    const next = !cloudSyncEnabled;
    setCloudSyncEnabled(next);
    localStorage.setItem("zolab_cloud_sync", String(next));
    toast(next ? "Đã bật đồng bộ Cloud" : "Đã tắt đồng bộ Cloud");
  };

  const saveDisplayName = () => {
    const clean = customName.trim() || "Thành viên ZoLab";
    setCustomName(clean);
    localStorage.setItem("zolab_display_name", clean); window.dispatchEvent(new Event("zolab-profile-updated"));
    setEditingName(false);
    toast("Đã lưu tên hiển thị");
  };

  const exportLocalData = () => {
    try {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("zolab_")) data[k] = localStorage.getItem(k);
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "zolab-backup-" + new Date().toISOString().split("T")[0] + ".json";
      a.click();
      URL.revokeObjectURL(url);
      toast("Đã xuất file sao lưu .json");
    } catch (e) {
      toast("Không thể xuất dữ liệu");
    }
  };

  const accents = [
    { id: "emerald", color: "#059669", label: "Ngọc lục" },
    { id: "blue", color: "#2563eb", label: "Xanh dương" },
    { id: "indigo", color: "#4f46e5", label: "Chàm" },
    { id: "amber", color: "#d97706", label: "Hổ phách" },
    { id: "rose", color: "#e11d48", label: "Hồng đỏ" },
  ];

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      onClick={onChange}
      className={"w-12 h-7 rounded-full p-0.5 transition-colors flex items-center " + (checked ? "justify-end" : "justify-start bg-slate-300 dark:bg-slate-700")}
      style={checked ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
    >
      <span className="w-6 h-6 rounded-full bg-white shadow-sm block" />
    </button>
  );

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-5">
      {savedToast && (
        <div
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-lg"
          style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
        >
          {savedToast}
        </div>
      )}

      {/* Hồ sơ gọn */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 flex items-center gap-3.5 shadow-sm">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 overflow-hidden"
          style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
        >
          {settingsAvatar ? <img src={settingsAvatar} alt="avatar" className="w-full h-full rounded-full object-cover" /> : (customName || "Z")[0].toUpperCase()}
        </div>
            <input ref={settingsAvatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleSettingsAvatarChange} />
            <button
              type="button"
              onClick={() => settingsAvatarInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0"
            >
              Thay ảnh
            </button>
        <div className="flex-1 min-w-0">
          {editingName ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="flex-1 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white"
              />
              <button
                onClick={saveDisplayName}
                className="px-3 py-1 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
              >
                Lưu
              </button>
            </div>
          ) : (
            <>
              <div className="text-base font-bold text-slate-900 dark:text-white break-words">{customName}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user?.email || "Chế độ ngoại tuyến (chưa đăng nhập)"}
              </div>
            </>
          )}
        </div>
        {!editingName && (
          <button
            onClick={() => setEditingName(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            Sửa
          </button>
        )}
      </div>

      {/* Nhóm 1: Giao diện và Cá nhân hóa */}
      <div className="space-y-2">
        <div className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Giao diện và Cá nhân hóa
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 space-y-2.5">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">Chế độ hiển thị</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "light", label: "Sáng" },
                { id: "dim", label: "Dịu mắt" },
                { id: "contrast", label: "Tương phản" },
              ].map((t) => {
                const active = uiTheme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setUiTheme(t.id)}
                    className={
                      "py-2 rounded-xl text-xs font-semibold border transition " +
                      (active
                        ? "text-white border-transparent"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700")
                    }
                    style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">Màu điểm nhấn</span>
            <div className="flex items-center gap-2.5">
              {accents.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAccentTheme(a.id)}
                  aria-label={a.label}
                  className={"w-7 h-7 rounded-full transition-transform " + (accentTheme === a.id ? "scale-110 ring-2 ring-offset-2 ring-slate-400" : "opacity-80")}
                  style={{ backgroundColor: a.color }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Nhóm 2: Thao tác và Hẹn giờ */}
      <div className="space-y-2">
        <div className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Thao tác và Hẹn giờ
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Phản hồi rung (Haptic)</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Rung nhẹ khi chạm đếm và thao tác</div>
            </div>
            <Toggle checked={hapticEnabled} onChange={toggleHaptic} />
          </div>
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Rung khi hết giờ (Timer)</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Báo rung khi bộ đếm thời gian kết thúc</div>
            </div>
            <Toggle checked={timerVibrate} onChange={toggleTimerVibrate} />
          </div>
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">Âm báo Timer</div>
            <select
              value={selectedSound}
              onChange={(e) => { const __v = e.target.value; try { localStorage.setItem('zolab_alarm_sound', __v); } catch {} if (window.__zolabPreviewAlarm) window.__zolabPreviewAlarm(__v); 
                setSelectedSound(e.target.value);
                localStorage.setItem("zolab_timer_sound", e.target.value);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="radar">Radar (iPhone - Mặc định)</option>
                          <option value="marimba">Marimba (Êm dịu)</option>
                          <option value="lab">Bíp phòng Lab (Cổ điển)</option>
                          <option value="siren">Siren (Khẩn cấp)</option>
                          <option value="ping">Ping (Tối giản)</option>
            </select>
          </div>
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Giữ màn hình luôn sáng</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Hữu ích khi đang canh giờ ủ mẫu</div>
            </div>
            <Toggle checked={keepAwake} onChange={() => setKeepAwake((v) => !v)} />
          </div>
        </div>
      </div>

      {/* Nhóm 3: Dữ liệu và Tài khoản */}
      <div className="space-y-2">
        <div className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Dữ liệu và Tài khoản
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Đồng bộ Cloud</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Tự động lưu ghi chú và lịch thí nghiệm</div>
            </div>
            <Toggle checked={cloudSyncEnabled} onChange={toggleCloudSync} />
          </div>
          <button
            type="button"
            onClick={exportLocalData}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
          >
            <span className="text-sm font-semibold text-slate-900 dark:text-white">Xuất bản sao lưu (.json)</span>
            <span className="text-xs font-semibold" style={{ color: "var(--zolab-accent, #059669)" }}>Tải về</span>
          </button>
          <div className="p-4">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl text-sm font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900"
              >
                Đăng xuất ({user.email})
              </button>
            ) : (
              <button
                onClick={handleLogin}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
              >
                Đăng nhập Google để đồng bộ
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 pt-2">
        ZoLab v1.0 · Trợ lý phòng thí nghiệm
      </div>
    </div>
  );

/* ==================== SỔ TAY GHI CHÚ THÍ NGHIỆM ĐIỆN TỬ (ELN WORKSPACE) ==================== */
}

function LabNotesWorkspace({ user }) {
  const [notes, setNotes] = useState([]);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTag, setFilterTag] = useState("Tất cả");
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("Sinh học phân tử");
  const [expDate, setExpDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [blocks, setBlocks] = useState([{ id: 1, type: "text", content: "" }]);

  const tags = ["Sinh học phân tử", "Vi sinh", "Huyết học", "Hóa sinh", "Khác"];

  useEffect(() => {
    if (!user) { setNotes([]); return; }
    const q = query(collection(db, "notes_v2"), where("uid", "==", user.uid));
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      setNotes(list);
    });
  }, [user]);

  const startNewNote = () => {
    setActiveNoteId("new");
    setTitle("");
    setTag("Sinh học phân tử");
    setExpDate(new Date().toISOString().split("T")[0]);
    setBlocks([
      { id: Date.now(), type: "heading", content: "1. Mục tiêu và Mẫu thí nghiệm" },
      { id: Date.now() + 1, type: "text", content: "" },
      { id: Date.now() + 2, type: "heading", content: "2. Kết quả quan sát và Thông số đo" },
      { id: Date.now() + 3, type: "callout", content: "" },
    ]);
  };

  const openNote = (n) => {
    setActiveNoteId(n.id);
    setTitle(n.title || "");
    setTag(n.tag || "Sinh học phân tử");
    setExpDate(n.expDate || new Date().toISOString().split("T")[0]);
    setBlocks(n.blocks && n.blocks.length > 0 ? n.blocks : [{ id: 1, type: "text", content: "" }]);
  };

  const saveNote = async () => {
    if (!user) {
      alert("Vui lòng đăng nhập trong mục Cài đặt để lưu ghi chú lên Cloud.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        uid: user.uid,
        title: title.trim() || "Ghi chú chưa đặt tên",
        tag,
        expDate,
        blocks,
        updatedAt: Date.now(),
      };
      if (activeNoteId === "new") {
        const ref = await addDoc(collection(db, "notes_v2"), payload);
        setActiveNoteId(ref.id);
      } else if (activeNoteId) {
        await updateDoc(doc(db, "notes_v2", activeNoteId), payload);
      }
      if (navigator.vibrate) navigator.vibrate(15);
    } catch (e) {
      alert("Không thể lưu ghi chú: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteNote = async (id) => {
    if (!user || !id || id === "new") { setActiveNoteId(null); return; }
    try {
      await deleteDoc(doc(db, "notes_v2", id));
      setActiveNoteId(null);
    } catch (e) {
      alert("Lỗi khi xóa ghi chú: " + e.message);
    }
  };

  const addBlock = (type) => {
    const content = type === "timestamp"
      ? "[" + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) + " - " + new Date().toLocaleDateString("vi-VN") + "] "
      : "";
    setBlocks((prev) => [...prev, { id: Date.now() + Math.random(), type: type === "timestamp" ? "text" : type, content }]);
  };

  const updateBlock = (id, content) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, content } : b)));
  };

  const removeBlock = (id) => {
    setBlocks((prev) => (prev.length <= 1 ? prev : prev.filter((b) => b.id !== id)));
  };

  const filteredNotes = notes.filter((n) => {
    const matchTag = filterTag === "Tất cả" || n.tag === filterTag;
    const q = searchQuery.trim().toLowerCase();
    const matchText = !q || (n.title || "").toLowerCase().includes(q) || (n.blocks || []).some((b) => (b.content || "").toLowerCase().includes(q));
    return matchTag && matchText;
  });

  if (activeNoteId !== null) {
    return (
      <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setActiveNoteId(null)}
            className="px-3 py-2 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            ← Danh sách
          </button>
          <div className="flex items-center gap-2">
            {activeNoteId !== "new" && (
              <button
                onClick={() => deleteNote(activeNoteId)}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40"
              >
                Xóa
              </button>
            )}
            <button
              onClick={saveNote}
              disabled={saving}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white active:scale-95 transition"
              style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
            >
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3 shadow-sm">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề ghi chú thí nghiệm..."
            className="w-full text-lg font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {tags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input
              type="date"
              value={expDate}
              onChange={(e) => setExpDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {blocks.map((b) => (
            <div
              key={b.id}
              className={
                "rounded-2xl border p-3 flex items-start gap-2 " +
                (b.type === "callout"
                  ? "bg-amber-50/60 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-900/60"
                  : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800")
              }
            >
              {b.type === "heading" ? (
                <input
                  type="text"
                  value={b.content}
                  onChange={(e) => updateBlock(b.id, e.target.value)}
                  placeholder="Tiêu đề mục..."
                  className="flex-1 bg-transparent font-bold text-sm text-slate-900 dark:text-white focus:outline-none"
                />
              ) : (
                <textarea
                  rows={2}
                  value={b.content}
                  onChange={(e) => updateBlock(b.id, e.target.value)}
                  placeholder={b.type === "callout" ? "Kết luận / Lưu ý quan trọng..." : "Nhập nội dung ghi chú..."}
                  className="flex-1 bg-transparent text-sm text-slate-800 dark:text-slate-100 focus:outline-none resize-none leading-relaxed"
                />
              )}
              <button
                type="button"
                onClick={() => removeBlock(b.id)}
                className="text-slate-400 hover:text-rose-500 text-xs px-1.5 py-0.5"
                aria-label="Xóa dòng"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Thanh công cụ thêm block nhanh */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { type: "text", label: "+ Văn bản" },
            { type: "heading", label: "+ Tiêu đề" },
            { type: "callout", label: "+ Lưu ý" },
            { type: "timestamp", label: "+ Chèn giờ" },
          ].map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => addBlock(item.type)}
              className="shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 active:scale-95 transition"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm ghi chú, tên mẫu..."
          className="flex-1 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
        />
        <button
          onClick={startNewNote}
          className="px-4 py-2.5 rounded-2xl text-sm font-semibold text-white shrink-0 active:scale-95 transition"
          style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
        >
          + Tạo
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {["Tất cả", ...tags].map((t) => {
          const active = filterTag === t;
          return (
            <button
              key={t}
              onClick={() => setFilterTag(t)}
              className={
                "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition " +
                (active
                  ? "text-white border-transparent"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700")
              }
              style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
            >
              {t}
            </button>
          );
        })}
      </div>

      {!user ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 text-center text-sm text-slate-500">
          Đăng nhập trong tab <b>Cài đặt</b> để đồng bộ và lưu ghi chú thí nghiệm.
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          Chưa có ghi chú nào. Bấm <b>+ Tạo</b> để bắt đầu ghi nhật ký thí nghiệm.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredNotes.map((n) => {
            const preview = (n.blocks || []).map((b) => b.content).filter(Boolean).join(" · ");
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => openNote(n)}
                className="w-full text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5 shadow-sm active:scale-[0.99] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{n.title || "Ghi chú chưa đặt tên"}</div>
                  <span className="text-[11px] text-slate-400 shrink-0">{n.expDate || ""}</span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{preview || "Trống"}</div>
                <div className="pt-1">
                  <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {n.tag || "Khác"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}


/* ==================== TRẠM ĐẾM KHUẨN LẠC AI và PHÂN TÍCH CFU (COLONY STUDIO) ==================== */
function ColonyWorkspace({ user }) {
  const [imageSrc, setImageSrc] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [points, setPoints] = useState([]);

  // Cài đặt hiển thị và API Key
  const [apiKey, setApiKey] = useState(
    () => import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('zolab_gemini_key') || ''
  );
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [showMarkers, setShowMarkers] = useState(true);
  const [dotSize, setDotSize] = useState(12);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiStatus, setAiStatus] = useState('');

  // Thông số vi sinh và Lưu trữ
  const [plateName, setPlateName] = useState('Đĩa mẫu #01');
  const [dilutionExp, setDilutionExp] = useState('-4');
  const [platedVol, setPlatedVol] = useState('0.1');
  const [savedPlates, setSavedPlates] = useState([]);
  const imgRef = useRef(null);

  useEffect(() => {
    if (!user) { setSavedPlates([]); return; }
    const q = query(collection(db, 'colony_counts'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedPlates(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const handleSaveKey = (val) => {
    setApiKey(val);
    localStorage.setItem('zolab_gemini_key', val.trim());
  };

  const processFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setImageSrc(URL.createObjectURL(file));
    setImageMime(file.type || 'image/jpeg');
    setPoints([]);
    setAiStatus('');

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result.split(',')[1]);
    };
    reader.readAsDataURL(file);
  };

  // Tạo đĩa Petri mẫu bằng Canvas để người dùng thử nghiệm ngay
  const loadExamplePlate = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 600, 600);

    // Đĩa thạch
    ctx.beginPath();
    ctx.arc(300, 300, 260, 0, Math.PI * 2);
    ctx.fillStyle = '#fef3c7';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    // Vẽ ngẫu nhiên 42 khuẩn lạc rõ nét
    const seedCoords = [
      [180, 190], [220, 150], [270, 140], [330, 155], [390, 185], [430, 230],
      [150, 250], [200, 230], [250, 210], [310, 200], [360, 225], [410, 275],
      [140, 310], [190, 290], [240, 275], [295, 265], [345, 285], [400, 330],
      [165, 365], [215, 345], [265, 330], [320, 340], [375, 370], [425, 390],
      [205, 410], [255, 395], [305, 405], [355, 425], [240, 455], [315, 460],
      [280, 180], [340, 185], [175, 220], [230, 315], [385, 255], [285, 370]
    ];

    seedCoords.forEach(([x, y], i) => {
      ctx.beginPath();
      ctx.arc(x, y, i % 3 === 0 ? 7 : 5, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fde68a';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#d97706';
      ctx.stroke();
    });

    const dataUrl = canvas.toDataURL('image/png');
    setImageSrc(dataUrl);
    setImageMime('image/png');
    setImageBase64(dataUrl.split(',')[1]);
    setPlateName('Đĩa mẫu thử nghiệm (Demo)');
    setPoints([]);
    setAiStatus('Đã nạp đĩa mẫu thử nghiệm. Bạn có thể bấm "Đếm tự động bằng AI" hoặc chấm trực tiếp lên đĩa.');
  };

  const handleImageClick = (e) => {
    if (!showMarkers) setShowMarkers(true);
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const hitIdx = points.findIndex(pt => Math.hypot(pt.x - x, pt.y - y) < 1.8);
    if (hitIdx !== -1) {
      setPoints(points.filter((_, i) => i !== hitIdx));
    } else {
      setPoints([...points, { x, y, source: 'manual' }]);
    }
  };

  const runAiColonyDetect = async () => {
    if (!imageBase64) return;
    const activeKey = (import.meta.env.VITE_GEMINI_API_KEY || apiKey).trim();
    if (!activeKey) {
      setShowKeyInput(true);
      setAiStatus('Vui lòng dán Gemini API Key miễn phí bên trên để kích hoạt AI.');
      return;
    }

    setIsAnalyzing(true);
    setShowMarkers(true);
    setAiStatus('AI đang quét bề mặt thạch và xác định tọa độ từng khuẩn lạc...');

    try {
      const prompt = `Bạn là trợ lý phòng thí nghiệm vi sinh. Hãy tìm tất cả các khuẩn lạc (colonies) nhìn thấy rõ trên đĩa Petri trong ảnh này. Bỏ qua viền đĩa, bọt khí hoặc chữ viết trên nắp đĩa.
Trả về DUY NHẤT một mảng JSON hợp lệ (không giải thích, không markdown) gồm tọa độ phần trăm (x, y từ 0 đến 100 tính từ góc trên bên trái ảnh) của tâm mỗi khuẩn lạc:
[{"x": 45.2, "y": 31.8}, {"x": 52.0, "y": 60.4}]`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${getActiveAiConfig().model}:generateContent?key=${activeKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: imageMime, data: imageBase64 } }
              ]
            }],
            generationConfig: { temperature: 0.1 }
          })
        }
      );

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const cleanedJson = rawText.replace(/```json|```/g, '').trim();
      const detected = JSON.parse(cleanedJson);

      if (Array.isArray(detected)) {
        const formatted = detected
          .filter(p => typeof p.x === 'number' && typeof p.y === 'number')
          .map(p => ({ x: p.x, y: p.y, source: 'ai' }));
        setPoints(formatted);
        setAiStatus(`Hoàn tất: AI đã nhận diện ${formatted.length} khuẩn lạc. Bấm vào ảnh để thêm/bớt điểm nếu cần.`);
      }
    } catch (err) {
      setAiStatus('Lỗi nhận diện AI: ' + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Thống kê tách bạch AI vs Thủ công và Tính CFU/mL
  const aiCount = points.filter(p => p.source === 'ai').length;
  const manualCount = points.filter(p => p.source === 'manual').length;
  const totalCount = points.length;

  const exp = parseFloat(dilutionExp);
  const vol = parseFloat(platedVol);
  const cfuPerMl = (totalCount > 0 && isFinite(exp) && vol > 0)
    ? totalCount / (vol * Math.pow(10, exp))
    : 0;

  const isStandardRange = totalCount >= 30 && totalCount <= 300;

  const savePlateResult = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu kết quả lên Cloud!');
    await addDoc(collection(db, 'colony_counts'), {
      uid: user.uid,
      plateName,
      count: totalCount,
      dilutionExp,
      platedVol,
      cfuPerMl: cfuPerMl.toExponential(2),
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu kết quả "${plateName}" lên Cloud!`);
  };

  const exportCsv = () => {
    const header = 'Ten dia,So khuan lac,He so pha loang (10^x),The tich cay (mL),Mat do (CFU/mL)\n';
    const rows = savedPlates.map(p =>
      `"${p.plateName}",${p.count},${p.dilutionExp},${p.platedVol},${p.cfuPerMl}`
    ).join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ZoLab_KetQua_KhuanLac.csv';
    a.click();
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Thanh tiêu đề studio */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Camera className="text-emerald-600" /> Trạm đếm khuẩn lạc AI và Phân tích CFU
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Nhận diện tự động bằng Gemini Vision, hiệu chỉnh thủ công và quy đổi mật độ vi sinh.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!import.meta.env.VITE_GEMINI_API_KEY && (
            <button
              onClick={() => setShowKeyInput(!showKeyInput)}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
            >
              {apiKey ? '✓ API Key cá nhân' : 'Cài đặt API Key'}
            </button>
          )}
          <button
            onClick={loadExamplePlate}
            className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-xl transition"
          >
            + Nạp đĩa mẫu thử nghiệm
          </button>
        </div>
      </div>

      {/* Ô nhập Key dự phòng */}
      {showKeyInput && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-2">
          <input
            type="password"
            value={apiKey}
            onChange={e => handleSaveKey(e.target.value)}
            placeholder="Dán Gemini API Key (AIzaSy...) vào đây..."
            className="flex-1 p-2 border rounded-xl text-xs font-mono"
          />
          <button onClick={() => setShowKeyInput(false)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
            Xong
          </button>
        </div>
      )}

      {/* Bố cục 2 cột: Khung soi ảnh bên trái + Bảng chỉ số bên phải */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Cột trái (2/3): Vùng ảnh và công cụ chấm */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          {!imageSrc ? (
            <label
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
              }}
              className={`min-h-[380px] border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition ${
                isDragging ? 'border-emerald-500 bg-emerald-50/70' : 'border-slate-300 hover:border-emerald-400 hover:bg-slate-50/60'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mb-3">
                <Upload size={26} />
              </div>
              <h3 className="font-bold text-slate-900">Kéo thả ảnh đĩa Petri vào đây hoặc bấm để chọn</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Hỗ trợ ảnh chụp từ điện thoại, kính lúp soi nổi hoặc máy chụp gel (JPG, PNG, WEBP).
              </p>
              <input type="file" accept="image/*" onChange={e => processFile(e.target.files[0])} className="hidden" />
            </label>
          ) : (
            <div className="space-y-4">
              {/* Thanh công cụ phía trên ảnh */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <button
                  onClick={runAiColonyDetect}
                  disabled={isAnalyzing}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                >
                  <Dna size={15} /> {isAnalyzing ? 'AI đang quét ảnh...' : 'Đếm tự động bằng AI'}
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setShowMarkers(!showMarkers)}
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 hover:bg-slate-100 rounded-lg font-medium"
                  >
                    {showMarkers ? 'Ẩn chấm' : 'Hiện chấm'}
                  </button>
                  {points.length > 0 && (
                    <>
                      <button onClick={() => setPoints(points.slice(0, -1))} className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 hover:bg-slate-100 rounded-lg">
                        Hoàn tác
                      </button>
                      <button onClick={() => setPoints([])} className="px-2.5 py-1.5 text-xs bg-rose-50 text-rose-600 border border-rose-200 rounded-lg">
                        Xóa hết
                      </button>
                    </>
                  )}
                  <label className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer font-medium">
                    Đổi ảnh
                    <input type="file" accept="image/*" onChange={e => processFile(e.target.files[0])} className="hidden" />
                  </label>
                </div>
              </div>

              {aiStatus && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-xl">
                  {aiStatus}
                </div>
              )}

              {/* Khung ảnh tương tác */}
              <div className="flex justify-center bg-slate-900/95 rounded-2xl p-3 overflow-hidden">
                <div className="relative inline-block cursor-crosshair select-none">
                  <img ref={imgRef} src={imageSrc} alt="Petri dish" onClick={handleImageClick} className="max-h-[440px] w-auto rounded-lg block" />
                  {showMarkers && points.map((pt, idx) => (
                    <span
                      key={idx}
                      style={{
                        left: `${pt.x}%`,
                        top: `${pt.y}%`,
                        width: `${dotSize}px`,
                        height: `${dotSize}px`,
                        marginLeft: `-${dotSize / 2}px`,
                        marginTop: `-${dotSize / 2}px`
                      }}
                      className={`absolute border-2 border-white rounded-full shadow pointer-events-none transition-transform ${
                        pt.source === 'ai' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Thanh chỉnh kích thước điểm chấm và chú thích */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                <div>
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1" /> AI nhận diện ({aiCount})
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-500 ml-3 mr-1" /> Chấm thủ công ({manualCount})
                </div>
                <div className="flex items-center gap-2">
                  <span>Cỡ chấm:</span>
                  <input type="range" min="8" max="20" value={dotSize} onChange={e => setDotSize(Number(e.target.value))} className="w-20 accent-emerald-600" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Cột phải (1/3): Bảng chỉ số thời gian thực và Tính CFU/mL */}
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white">
              <span className="text-xs uppercase tracking-wider opacity-85 font-semibold">Tổng số khuẩn lạc</span>
              <div className="text-4xl font-extrabold mt-1">{totalCount} <span className="text-sm font-normal opacity-90">CFU</span></div>
              {totalCount > 0 && (
                <p className="text-[11px] mt-2 bg-white/15 px-2.5 py-1 rounded-lg inline-block">
                  {isStandardRange ? '✓ Nằm trong khoảng đếm chuẩn (30–300)' : '⚠ Ngoài ngưỡng 30–300 khuẩn lạc'}
                </p>
              )}
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Tên mẫu / Ký hiệu đĩa</label>
                <input value={plateName} onChange={e => setPlateName(e.target.value)} className="w-full p-2 border rounded-xl text-sm font-semibold" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Độ pha loãng (10ˣ)</label>
                  <input type="number" value={dilutionExp} onChange={e => setDilutionExp(e.target.value)} className="w-full p-2 border rounded-xl text-sm font-bold text-center" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích cấy (mL)</label>
                  <input type="number" step="0.01" value={platedVol} onChange={e => setPlatedVol(e.target.value)} className="w-full p-2 border rounded-xl text-sm font-bold text-center" />
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block">Mật độ vi sinh ước tính:</span>
                <strong className="text-lg text-emerald-700 font-mono mt-0.5 block">
                  {cfuPerMl > 0 ? `${cfuPerMl.toExponential(2)} CFU/mL` : '0.00 CFU/mL'}
                </strong>
              </div>

              <button
                onClick={savePlateResult}
                disabled={totalCount === 0}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Plus size={15} /> Lưu kết quả đĩa lên Cloud
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bảng lịch sử các đĩa đã đếm + Xuất CSV */}
      {savedPlates.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm text-slate-900">Bảng tổng hợp kết quả đĩa Petri ({savedPlates.length})</h3>
            <button onClick={exportCsv} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-xl text-xs font-bold">
              Xuất file Excel (.CSV)
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="p-2.5 rounded-tl-lg">Tên đĩa</th>
                  <th className="p-2.5">Số khuẩn lạc</th>
                  <th className="p-2.5">Pha loãng</th>
                  <th className="p-2.5">Thể tích cấy</th>
                  <th className="p-2.5 text-emerald-800 bg-emerald-50">Mật độ (CFU/mL)</th>
                  <th className="p-2.5 w-8 rounded-tr-lg"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {savedPlates.map(p => (
                  <tr key={p.id}>
                    <td className="p-2.5 font-bold text-slate-900">{p.plateName}</td>
                    <td className="p-2.5 font-semibold">{p.count}</td>
                    <td className="p-2.5">10^{p.dilutionExp}</td>
                    <td className="p-2.5">{p.platedVol} mL</td>
                    <td className="p-2.5 font-mono font-bold text-emerald-700 bg-emerald-50/40">{p.cfuPerMl}</td>
                    <td className="p-2.5 text-center">
                      <button onClick={() => deleteDoc(doc(db, 'colony_counts', p.id))} className="text-slate-400 hover:text-rose-600">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TRẠM ĐẾM và PHÂN LOẠI TẾ BÀO MÁU (HEMATOLOGY STUDIO) ==================== */
function BloodCellWorkspace({ user }) {
  const presets = {
    differential: {
      label: 'Công thức bạch cầu (Differential)',
      groups: [
        { id: 'NEU (Seg)', name: 'Bạch cầu trung tính đoạn', key: '1', dot: 'bg-rose-500', card: 'bg-rose-50 border-rose-200 text-rose-800', isNrbc: false },
        { id: 'NEU (Band)', name: 'Bạch cầu trung tính đũa', key: '2', dot: 'bg-orange-500', card: 'bg-orange-50 border-orange-200 text-orange-800', isNrbc: false },
        { id: 'LYM', name: 'Bạch cầu lympho', key: '3', dot: 'bg-sky-500', card: 'bg-sky-50 border-sky-200 text-sky-800', isNrbc: false },
        { id: 'MONO', name: 'Bạch cầu mono', key: '4', dot: 'bg-emerald-500', card: 'bg-emerald-50 border-emerald-200 text-emerald-800', isNrbc: false },
        { id: 'EOS', name: 'Bạch cầu ưa axit', key: '5', dot: 'bg-amber-500', card: 'bg-amber-50 border-amber-200 text-amber-800', isNrbc: false },
        { id: 'BASO', name: 'Bạch cầu ưa bazơ', key: '6', dot: 'bg-purple-500', card: 'bg-purple-50 border-purple-200 text-purple-800', isNrbc: false },
        { id: 'nRBC', name: 'Hồng cầu có nhân', key: '7', dot: 'bg-pink-600', card: 'bg-pink-50 border-pink-200 text-pink-800', isNrbc: true },
      ]
    },
    basic: {
      label: 'Tế bào máu cơ bản (RBC / WBC / PLT)',
      groups: [
        { id: 'RBC', name: 'Hồng cầu', key: '1', dot: 'bg-red-500', card: 'bg-red-50 border-red-200 text-red-800', isNrbc: false },
        { id: 'WBC', name: 'Bạch cầu', key: '2', dot: 'bg-indigo-500', card: 'bg-indigo-50 border-indigo-200 text-indigo-800', isNrbc: false },
        { id: 'PLT', name: 'Tiểu cầu', key: '3', dot: 'bg-amber-500', card: 'bg-amber-50 border-amber-200 text-amber-800', isNrbc: false },
      ]
    }
  };

  const [mode, setMode] = useState('manual');
  const [presetKey, setPresetKey] = useState('differential');
  const [groups, setGroups] = useState(presets.differential.groups);
  const [counts, setCounts] = useState({});
  const [history, setHistory] = useState([]);
  const [targetLimit, setTargetLimit] = useState(100);
  const [sampleName, setSampleName] = useState('Tiêu bản máu #01');
  const [newGroupName, setNewGroupName] = useState('');

  const [imageSrc, setImageSrc] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [activeGroupId, setActiveGroupId] = useState('NEU (Seg)');
  const [markers, setMarkers] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiStatus, setAiStatus] = useState('');
  const [savedLogs, setSavedLogs] = useState([]);
  const imgRef = useRef(null);

  useEffect(() => {
    if (!user) { setSavedLogs([]); return; }
    const q = query(collection(db, 'blood_counts'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const switchPreset = (key) => {
    setPresetKey(key);
    setGroups(presets[key].groups);
    setCounts({});
    setHistory([]);
    setMarkers([]);
    setActiveGroupId(presets[key].groups[0].id);
  };

  const wbcTotal = groups
    .filter(g => !g.isNrbc)
    .reduce((sum, g) => sum + (counts[g.id] || 0), 0);

  const nrbcCount = counts['nRBC'] || 0;

  const incrementCell = (groupId) => {
    const grp = groups.find(g => g.id === groupId);
    if (!grp) return;
    if (!grp.isNrbc && targetLimit > 0 && wbcTotal >= targetLimit) return;

    const nextWbc = grp.isNrbc ? wbcTotal : wbcTotal + 1;
    if (!grp.isNrbc && targetLimit > 0 && nextWbc === targetLimit) {
      try { new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play(); } catch (e) {}
    }

    setCounts(prev => ({ ...prev, [groupId]: (prev[groupId] || 0) + 1 }));
    setHistory(prev => [...prev, groupId]);
  };

  const undoLast = () => {
    if (history.length === 0) return;
    const lastId = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setCounts(prev => ({ ...prev, [lastId]: Math.max(0, (prev[lastId] || 0) - 1) }));
    if (mode === 'image' && markers.length > 0) {
      setMarkers(markers.slice(0, -1));
    }
  };

  const resetAll = () => {
    setCounts({});
    setHistory([]);
    setMarkers([]);
    setAiStatus('');
  };

  useEffect(() => {
    if (mode !== 'manual') return;
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const found = groups.find(g => g.key === e.key);
      if (found) incrementCell(found.id);
      if (e.key === 'Backspace' || e.key === 'z') undoLast();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const addCustomGroup = (e) => {
    e.preventDefault();
    if (!newGroupName.trim() || groups.length >= 9) return;
    const id = 'CUST_' + Date.now();
    const palette = [
      { dot: 'bg-teal-500', card: 'bg-teal-50 border-teal-200 text-teal-800' },
      { dot: 'bg-cyan-500', card: 'bg-cyan-50 border-cyan-200 text-cyan-800' },
      { dot: 'bg-lime-600', card: 'bg-lime-50 border-lime-200 text-lime-800' },
    ];
    const pick = palette[groups.length % palette.length];
    setGroups([
      ...groups,
      { id, name: newGroupName.trim(), key: String(groups.length + 1), dot: pick.dot, card: pick.card, isNrbc: false }
    ]);
    setNewGroupName('');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageSrc(URL.createObjectURL(file));
    setImageMime(file.type || 'image/jpeg');
    resetAll();

    const reader = new FileReader();
    reader.onloadend = () => setImageBase64(reader.result.split(',')[1]);
    reader.readAsDataURL(file);
  };

  const handleImageClick = (e) => {
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const hitIdx = markers.findIndex(m => Math.hypot(m.x - x, m.y - y) < 1.8);
    if (hitIdx !== -1) {
      const removed = markers[hitIdx];
      setMarkers(markers.filter((_, i) => i !== hitIdx));
      setCounts(prev => ({ ...prev, [removed.groupId]: Math.max(0, (prev[removed.groupId] || 0) - 1) }));
    } else {
      setMarkers([...markers, { x, y, groupId: activeGroupId }]);
      incrementCell(activeGroupId);
    }
  };

  const runAiBloodDetect = async () => {
    if (!imageBase64) return;
    const activeKey = (import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('zolab_gemini_key') || '').trim();
    if (!activeKey) return alert('Vui lòng cấu hình Gemini API Key ở mục Đếm khuẩn lạc hoặc biến môi trường trước.');

    setIsAnalyzing(true);
    setAiStatus('AI đang phân tích tiêu bản máu và phân loại tế bào...');

    try {
      const validIds = groups.map(g => g.id).join(', ');
      const prompt = `Bạn là chuyên viên xét nghiệm huyết học. Hãy xác định tọa độ phần trăm (x, y từ 0 đến 100) của các tế bào bạch cầu (hoặc hồng cầu có nhân) rõ nét trong ảnh vi trường lam máu này, và phân loại chúng vào một trong các mã nhóm sau: [${validIds}].
Trả về DUY NHẤT mảng JSON hợp lệ (không markdown):
[{"x": 34.5, "y": 48.2, "type": "NEU (Seg)"}, {"x": 61.0, "y": 22.4, "type": "LYM"}]`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${getActiveAiConfig().model}:generateContent?key=${activeKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: imageMime, data: imageBase64 } }
              ]
            }],
            generationConfig: { temperature: 0.1 }
          })
        }
      );

      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const detected = JSON.parse(raw.replace(/```json|```/g, '').trim());

      if (Array.isArray(detected)) {
        const nextCounts = {};
        const nextMarkers = [];
        detected.forEach(item => {
          const matched = groups.find(g => g.id === item.type) || groups[0];
          if (typeof item.x === 'number' && typeof item.y === 'number') {
            nextMarkers.push({ x: item.x, y: item.y, groupId: matched.id });
            nextCounts[matched.id] = (nextCounts[matched.id] || 0) + 1;
          }
        });
        setMarkers(nextMarkers);
        setCounts(nextCounts);
        setAiStatus(`AI đã phân loại ${nextMarkers.length} tế bào trên vi trường. Bấm vào tế bào để chỉnh sửa nếu cần.`);
      }
    } catch (err) {
      setAiStatus('Lỗi nhận diện AI: ' + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveBloodResult = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu kết quả huyết học lên Cloud!');
    const summary = groups
      .filter(g => (counts[g.id] || 0) > 0)
      .map(g => `${g.id}: ${counts[g.id]} (${!g.isNrbc && wbcTotal > 0 ? ((counts[g.id] / wbcTotal) * 100).toFixed(1) + '%' : 'ngoài 100 WBC'})`)
      .join(' | ');

    await addDoc(collection(db, 'blood_counts'), {
      uid: user.uid,
      sampleName,
      total: wbcTotal,
      summary,
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu kết quả "${sampleName}" lên Cloud!`);
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HeartPulse className="text-emerald-600" /> Trạm đếm và phân loại tế bào máu
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Đếm công thức bạch cầu bằng phím tắt khi soi kính hoặc phân loại tự động trên ảnh lam máu.</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setMode('manual')}
            className={`px-3.5 py-1.5 rounded-lg transition ${mode === 'manual' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
          >
            Bàn phím kính hiển vi
          </button>
          <button
            onClick={() => setMode('image')}
            className={`px-3.5 py-1.5 rounded-lg transition ${mode === 'image' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
          >
            Đếm trên ảnh lam máu (AI)
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-500">Bộ chỉ tiêu:</span>
          {Object.entries(presets).map(([k, val]) => (
            <button
              key={k}
              onClick={() => switchPreset(k)}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition ${
                presetKey === k ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {val.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-500">Mốc dừng:</span>
          {[100, 200, 0].map(m => (
            <button
              key={m}
              onClick={() => setTargetLimit(m)}
              className={`px-2.5 py-1 rounded-lg border font-bold ${
                targetLimit === m ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600'
              }`}
            >
              {m === 0 ? 'Không giới hạn' : `${m} TB`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {mode === 'manual'
                ? 'Nhấn phím số [1–9] trên bàn phím hoặc bấm trực tiếp vào từng ô tế bào:'
                : 'Chọn nhóm tế bào bên dưới rồi chấm lên ảnh, hoặc bấm AI nhận diện tự động:'}
            </span>
            <div className="flex items-center gap-2">
              {history.length > 0 && (
                <button onClick={undoLast} className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg font-medium">
                  Hoàn tác (-1)
                </button>
              )}
              <button onClick={resetAll} className="px-2.5 py-1 text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg flex items-center gap-1 font-medium">
                <RotateCcw size={12} /> Đặt lại 0
              </button>
            </div>
          </div>

          {mode === 'manual' ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {groups.map(g => {
                  const val = counts[g.id] || 0;
                  const pct = !g.isNrbc && wbcTotal > 0 ? ((val / wbcTotal) * 100).toFixed(1) : null;
                  return (
                    <button
                      key={g.id}
                      onClick={() => incrementCell(g.id)}
                      className={`p-4 rounded-2xl border-2 text-left active:scale-95 transition flex flex-col justify-between ${g.card}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold">{g.id}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/80 border border-current/20">
                          Phím {g.key}
                        </span>
                      </div>
                      <div className="my-2 flex items-baseline justify-between">
                        <span className="text-3xl font-extrabold text-slate-900">{val}</span>
                        {pct !== null ? (
                          <span className="text-xs font-bold">{pct}%</span>
                        ) : (
                          <span className="text-[10px] font-semibold">/ {wbcTotal} WBC</span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium opacity-85 truncate">{g.name}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={addCustomGroup} className="pt-3 border-t border-slate-100 flex gap-2">
                <input
                  value={newGroupName}
                  onChange={e => setNewGroupName(e.target.value)}
                  placeholder="Thêm dòng tế bào khác (VD: Blast, Nguyên hồng cầu)..."
                  className="flex-1 p-2 border rounded-xl text-xs"
                />
                <button type="submit" className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold flex items-center gap-1">
                  <Plus size={14} /> Thêm nhóm
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {groups.map(g => (
                  <button
                    key={g.id}
                    onClick={() => setActiveGroupId(g.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
                      activeGroupId === g.id ? 'ring-2 ring-emerald-500 bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${g.dot}`} />
                    {g.id} ({counts[g.id] || 0})
                  </button>
                ))}
              </div>

              {!imageSrc ? (
                <label className="min-h-[300px] border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition">
                  <Upload size={28} className="text-slate-400 mb-2" />
                  <span className="text-sm font-bold text-slate-800">Tải ảnh vi trường lam máu lên (PNG, JPG)</span>
                  <span className="text-xs text-slate-400 mt-1">Hỗ trợ ảnh chụp qua thị kính hiển vi</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl border">
                    <button
                      onClick={runAiBloodDetect}
                      disabled={isAnalyzing}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      <Dna size={14} /> {isAnalyzing ? 'AI đang phân loại...' : 'Phân loại tế bào bằng AI'}
                    </button>
                    <label className="px-2.5 py-1.5 text-xs bg-white border rounded-lg cursor-pointer font-medium">
                      Đổi ảnh khác
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>

                  {aiStatus && <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-xl">{aiStatus}</div>}

                  <div className="flex justify-center bg-slate-900 rounded-2xl p-3">
                    <div className="relative inline-block cursor-crosshair select-none">
                      <img ref={imgRef} src={imageSrc} alt="Blood smear" onClick={handleImageClick} className="max-h-[400px] w-auto rounded-lg block" />
                      {markers.map((m, i) => {
                        const grp = groups.find(g => g.id === m.groupId);
                        return (
                          <span
                            key={i}
                            style={{ left: `${m.x}%`, top: `${m.y}%` }}
                            className={`absolute w-3.5 h-3.5 -ml-1.5 -mt-1.5 border-2 border-white rounded-full shadow pointer-events-none ${grp ? grp.dot : 'bg-emerald-500'}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white">
            <span className="text-xs uppercase tracking-wider opacity-85 font-semibold">
              {presetKey === 'differential' ? 'Tổng bạch cầu đã đếm' : 'Tổng tế bào đã đếm'}
            </span>
            <div className="text-4xl font-extrabold mt-1">
              {wbcTotal} {targetLimit > 0 && <span className="text-base font-normal opacity-80">/ {targetLimit}</span>}
            </div>
            {nrbcCount > 0 && (
              <p className="text-xs mt-2 bg-white/15 px-2.5 py-1 rounded-lg inline-block">
                nRBC: <strong>{nrbcCount}</strong> / {wbcTotal} WBC
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            {groups.map(g => {
              const val = counts[g.id] || 0;
              const pct = !g.isNrbc && wbcTotal > 0 ? ((val / wbcTotal) * 100).toFixed(1) : '0.0';
              return (
                <div key={g.id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${g.dot}`} />
                    <span className="font-semibold text-slate-700">{g.id}</span>
                  </div>
                  <div className="font-mono">
                    <strong className="text-slate-900 mr-2">{val}</strong>
                    {!g.isNrbc && <span className="text-emerald-700 font-bold">({pct}%)</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-2.5 pt-2">
            <input
              value={sampleName}
              onChange={e => setSampleName(e.target.value)}
              placeholder="Tên bệnh nhân / Mã tiêu bản..."
              className="w-full p-2 border rounded-xl text-xs font-semibold"
            />
            <button
              onClick={saveBloodResult}
              disabled={wbcTotal === 0}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Lưu kết quả huyết học lên Cloud
            </button>
          </div>
        </div>
      </div>

      {savedLogs.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Kết quả tiêu bản đã lưu ({savedLogs.length})</h3>
          <div className="space-y-2">
            {savedLogs.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <strong className="text-slate-900 mr-2">{item.sampleName}</strong>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold mr-2">Tổng: {item.total}</span>
                  <span className="text-slate-600">{item.summary}</span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'blood_counts', item.id))} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== LINH VẬT CÁO GÓP Ý, BÁO LỖI và HỘP THƯ ADMIN (FOX FEEDBACK) ==================== */
function FoxFeedbackWidget({ activeTab, tools, user }) {
  // Thay đúng địa chỉ Gmail quản trị của bạn tại đây:
  const ADMIN_EMAIL = 'dungdanghoc2004@gmail.com';
  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const [usersView, setUsersView] = useState(false);
  const [usersList, setUsersList] = useState([]);
  const [nowTick, setNowTick] = useState(Date.now());

  // Heartbeat: cập nhật trạng thái hoạt động của người dùng đã đăng nhập
  useEffect(() => {
    if (!user?.uid) return;
    const ping = () => {
      setDoc(doc(db, 'zolab_users', user.uid), {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || user.email?.split('@')[0] || 'Người dùng',
        photoURL: user.photoURL || '',
        lastTab: activeTab || 'home',
        lastActiveAt: Date.now(),
        updatedAt: serverTimestamp(),
      }, { merge: true }).catch(() => {});
    };
    ping();
    const timer = setInterval(ping, 60000);
    return () => clearInterval(timer);
  }, [user?.uid, user?.email, activeTab]);

  // Chỉ Admin: lắng nghe danh sách người dùng realtime
  useEffect(() => {
    if (!isAdmin) return;
    const qUsers = query(collection(db, 'zolab_users'));
    const unsub = onSnapshot(qUsers, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.lastActiveAt || 0) - (a.lastActiveAt || 0));
      setUsersList(list);
    }, () => {});
    const tick = setInterval(() => setNowTick(Date.now()), 30000);
    return () => { unsub(); clearInterval(tick); };
  }, [isAdmin]);

  const onlineCount = usersList.filter(u => (nowTick - (u.lastActiveAt || 0)) < 120000).length;
  const formatLastSeen = (ts) => {
    if (!ts) return 'Chưa rõ';
    const diff = Math.floor((nowTick - ts) / 1000);
    if (diff < 120) return 'Đang online';
    if (diff < 3600) return Math.floor(diff / 60) + ' phút trước';
    if (diff < 86400) return Math.floor(diff / 3600) + ' giờ trước';
    return new Date(ts).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
  };

  const [isOpen, setIsOpen] = useState(false);
  const [adminView, setAdminView] = useState(false);
  const [category, setCategory] = useState('feature'); // 'feature' | 'bug' | 'support'
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [feedbackList, setFeedbackList] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('zolab_read_feedback_ids') || '[]'); } catch { return []; }
  });
  const unreadCount = feedbackList.filter(item => !readIds.includes(item.id)).length;
  const markRead = (id) => {
    setReadIds(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try { localStorage.setItem('zolab_read_feedback_ids', JSON.stringify(next)); } catch {}
      return next;
    });
  };
  useEffect(() => {
    if (adminView && unreadCount > 0 && unreadCount > 0) {
      markAllRead();
    }
  }, [adminView, feedbackList.length]);

  const markAllRead = () => {
    const allIds = feedbackList.map(i => i.id).filter(Boolean);
    setReadIds(allIds);
    try { localStorage.setItem('zolab_read_feedback_ids', JSON.stringify(allIds)); } catch {}
  };

  // Tự động lắng nghe danh sách phản hồi từ Firestore nếu là tài khoản Admin
  useEffect(() => {
    if (!isAdmin) {
      setFeedbackList([]);
      return;
    }
    const q = query(collection(db, 'zolab_feedback'));
    return onSnapshot(q, (snap) => {
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setFeedbackList(items);
    });
  }, [isAdmin]);

  const currentTool = tools.find(t => t.id === activeTab);
  const currentToolName = currentTool ? currentTool.name : 'Trang chủ';

  const placeholders = {
    feature: `Bạn muốn ZoLab bổ sung tính năng gì cho mục "${currentToolName}"?`,
    bug: `Mô tả lỗi hoặc điểm chưa hoạt động đúng tại mục "${currentToolName}"...`,
    support: 'Nhập câu hỏi hướng dẫn sử dụng hoặc yêu cầu hỗ trợ...'
  };

  const categoryBadges = {
    feature: { label: 'Tính năng', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    bug: { label: 'Báo lỗi', cls: 'bg-rose-100 text-rose-800 border-rose-200' },
    support: { label: 'Hỗ trợ', cls: 'bg-sky-100 text-sky-800 border-sky-200' },
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'zolab_feedback'), {
        uid: user ? user.uid : 'guest',
        userEmail: user ? user.email : 'Khách (chưa đăng nhập)',
        userName: user ? user.displayName : 'Khách',
        toolId: activeTab,
        toolName: currentToolName,
        category,
        message: message.trim(),
        createdAt: serverTimestamp()
      });
      setMessage('');
      setSentSuccess(true);
      setTimeout(() => {
        setSentSuccess(false);
        if (!isAdmin) setIsOpen(false);
      }, 1500);
    } catch (err) {
      alert('Không thể gửi phản hồi lúc này: ' + err.message);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (ts) => {
    if (!ts?.seconds) return 'Vừa xong';
    const d = new Date(ts.seconds * 1000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} • ${d.getDate()}/${d.getMonth() + 1}`;
  };

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 md:right-5 z-50 flex flex-col items-end">
      {/* Hộp thoại bật lên khi bấm vào chú cáo */}
      {isOpen && (
        <div className={`mb-3 ${(adminView || usersView) && isAdmin ? 'w-96' : 'w-80'} bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 space-y-3 transition-all`}>
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h4 className="font-bold text-sm text-slate-900">
                {usersView && isAdmin ? `Người dùng (${onlineCount} online / ${usersList.length})` : (adminView && isAdmin ? `Hộp thư phản hồi (${unreadCount})` : 'Gửi tin nhắn cho ZoLab')}
              </h4>
              {!adminView && (
                <span className="text-[11px] text-emerald-700 font-semibold">
                  Đang ở: {currentToolName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {/* Nút chuyển sang Hộp thư chỉ hiện với tài khoản Admin */}
              {isAdmin && (
                  <button
                    onClick={() => { setUsersView(v => !v); setAdminView(false); }}
                    className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold transition-colors"
                  >
                    {usersView ? 'Đóng DS' : `Online (${onlineCount})`}
                  </button>
                )}
                {isAdmin && (
                <button
                  onClick={() => setAdminView(!adminView)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                    adminView
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {adminView ? '← Soạn tin' : `Hộp thư (${unreadCount})`}
                </button>
              )}

              <button
                onClick={() => setIsOpen(false)}
                className="w-6 h-6 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* CHẾ ĐỘ XEM HỘP THƯ DÀNH RIÊNG CHO ADMIN */}
          {usersView && isAdmin ? (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {usersList.length === 0 ? (
                  <div className="text-center text-xs text-slate-400 py-6">Chưa có người dùng nào được ghi nhận.</div>
                ) : (
                  usersList.map(u => {
                    const isOnline = (nowTick - (u.lastActiveAt || 0)) < 120000;
                    return (
                      <div key={u.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                            <span className="text-xs font-bold text-slate-800 truncate">{u.displayName || 'Người dùng'}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">{u.email || '(Không có email)'}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">Tab: {u.lastTab || 'home'}</div>
                        </div>
                        <span className={`text-[10px] font-semibold shrink-0 px-2 py-0.5 rounded-full ${isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                          {formatLastSeen(u.lastActiveAt)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            ) : adminView && isAdmin ? (
            <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1">
              {feedbackList.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">Chưa có phản hồi nào từ người dùng.</p>
              ) : (
                feedbackList.map(item => {
                  const badge = categoryBadges[item.category] || categoryBadges.feature;
                  return (
                    <div key={item.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/80 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className="font-bold text-slate-700 truncate max-w-[130px]">{item.toolName}</span>
                        </div>
                        <button
                          onClick={() => deleteDoc(doc(db, 'zolab_feedback', item.id))}
                          title="Xóa phản hồi này"
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <p className="text-slate-800 whitespace-pre-line leading-relaxed bg-white p-2 rounded-lg border border-slate-100">
                        {item.message}
                      </p>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                        <span className="truncate max-w-[180px]" title={item.userEmail}>
                          {item.userName} ({item.userEmail})
                        </span>
                        <span>{formatTime(item.createdAt)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : sentSuccess ? (
            <div className="py-8 text-center space-y-1.5">
              <CheckCircle2 size={28} className="text-emerald-600 mx-auto" />
              <p className="text-sm font-bold text-slate-900">Đã gửi phản hồi thành công!</p>
              <p className="text-xs text-slate-500">Cảm ơn bạn đã giúp ZoLab hoàn thiện hơn.</p>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-3">
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                {[
                  { id: 'feature', label: 'Tính năng' },
                  { id: 'bug', label: 'Báo lỗi' },
                  { id: 'support', label: 'Hỗ trợ' },
                ].map(tab => (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => setCategory(tab.id)}
                    className={`py-1.5 rounded-lg transition ${
                      category === tab.id
                        ? 'bg-white text-emerald-700 shadow-sm border border-emerald-200'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <textarea
                rows="3"
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder={placeholders[category]}
                className="w-full p-2.5 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-emerald-500 resize-none"
              />

              <button
                type="submit"
                disabled={sending || !message.trim()}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-sm transition"
              >
                {sending ? 'Đang gửi...' : 'Gửi phản hồi'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Nút linh vật Cáo ở góc dưới phải (kèm huy hiệu đếm số thư nếu là Admin) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title={isAdmin ? `Hộp thư phản hồi (${unreadCount})` : 'Góp ý tính năng / Báo lỗi cho ZoLab'}
        className="group relative w-14 h-14 rounded-full bg-white border-2 border-emerald-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
      >
        {isAdmin && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
            {unreadCount}
          </span>
        )}

        <svg viewBox="0 0 80 80" className="w-12 h-12">
          <polygon points="16,32 22,10 36,24" fill="#ea580c" />
          <polygon points="21,28 24,15 32,24" fill="#fed7aa" />
          <polygon points="64,32 58,10 44,24" fill="#ea580c" />
          <polygon points="59,28 56,15 48,24" fill="#fed7aa" />
          <ellipse cx="40" cy="44" rx="24" ry="20" fill="#f97316" />
          <path d="M16,44 Q24,62 40,63 Q28,54 26,42 Z" fill="#ffffff" />
          <path d="M64,44 Q56,62 40,63 Q52,54 54,42 Z" fill="#ffffff" />
          <ellipse cx="40" cy="54" rx="11" ry="9" fill="#ffffff" />
          <circle cx="31" cy="42" r="2.8" fill="#0f172a" />
          <circle cx="30" cy="41" r="0.9" fill="#ffffff" />
          <circle cx="49" cy="42" r="2.8" fill="#0f172a" />
          <circle cx="48" cy="41" r="0.9" fill="#ffffff" />
          <ellipse cx="40" cy="51" rx="3.2" ry="2.2" fill="#0f172a" />
          <path d="M36,55 Q40,58 44,55" fill="none" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="24" y="26" width="13" height="7" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
          <rect x="43" y="26" width="13" height="7" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
          <line x1="37" y1="29.5" x2="43" y2="29.5" stroke="#059669" strokeWidth="1.5" />
        </svg>
      </button>
    </div>
  );
}

/* ==================== 19. CHUYỂN ĐỔI ĐƠN VỊ LAB và LY TÂM (UNIT CONVERTER) ==================== */
function UnitConverterWorkspace() {
  const [category, setCategory] = useState("volume"); // volume | mass | conc | molar | pct | temp | centrifuge
  const [inputVal, setInputVal] = useState("100");
  const [fromUnit, setFromUnit] = useState("uL");
  const [toUnit, setToUnit] = useState("mL");
  const [copied, setCopied] = useState(false);

  // State riêng cho quy đổi rpm <-> RCF
  const [rotorRadius, setRotorRadius] = useState(() => localStorage.getItem("zolab_rotor_r") || "8.5");
  const [rpmVal, setRpmVal] = useState("12000");
  const [rcfVal, setRcfVal] = useState("13684");

  const rotorPresets = [
    { label: "Nhỏ (12 × 1.5 mL) — 8.5 cm", r: "8.5" },
    { label: "Vừa (24 × 1.5 mL) — 9.5 cm", r: "9.5" },
    { label: "Lớn (Falcon 15/50 mL) — 12.0 cm", r: "12.0" },
    { label: "Swinging bucket (50 mL) — 15.0 cm", r: "15.0" },
  ];

  const categories = [
    { id: "volume", label: "Thể tích" },
    { id: "mass", label: "Khối lượng" },
    { id: "conc", label: "Nồng độ" },
    { id: "molar", label: "Mol" },
    { id: "pct", label: "% / ppm" },
    { id: "temp", label: "Nhiệt độ" },
    { id: "centrifuge", label: "RPM ↔ RCF" },
  ];

  const unitTables = {
    volume: {
      units: { L: 1, mL: 1e-3, uL: 1e-6, nL: 1e-9 },
      labels: { L: "L", mL: "mL", uL: "µL", nL: "nL" },
    },
    mass: {
      units: { g: 1, mg: 1e-3, ug: 1e-6, ng: 1e-9 },
      labels: { g: "g", mg: "mg", ug: "µg", ng: "ng" },
    },
    conc: {
      units: {
        "g/L": 1, "mg/mL": 1, "ug/uL": 1,
        "mg/L": 1e-3, "ug/mL": 1e-3, "ng/uL": 1e-3,
        "ug/L": 1e-6, "ng/mL": 1e-6,
        "g/mL": 1e3, "mg/uL": 1e3, "g/uL": 1e6, "ng/L": 1e-9,
      },
      labels: {
        "ng/uL": "ng/µL", "ug/uL": "µg/µL", "mg/mL": "mg/mL", "g/L": "g/L",
        "ug/mL": "µg/mL", "ng/mL": "ng/mL", "mg/L": "mg/L", "ug/L": "µg/L",
        "g/mL": "g/mL", "ng/L": "ng/L", "mg/uL": "mg/µL", "g/uL": "g/µL",
      },
    },
    molar: {
      units: { M: 1, mM: 1e-3, uM: 1e-6, nM: 1e-9, pM: 1e-12 },
      labels: { M: "M", mM: "mM", uM: "µM", nM: "nM", pM: "pM" },
    },
    pct: {
      units: { "% w/v": 10000, "%": 10000, ppm: 1 },
      labels: { "% w/v": "% w/v", "%": "%", ppm: "ppm" },
    },
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setCopied(false);
    if (cat === "volume") { setFromUnit("mL"); setToUnit("uL"); }
    else if (cat === "mass") { setFromUnit("mg"); setToUnit("g"); }
    else if (cat === "conc") { setFromUnit("mg/mL"); setToUnit("mg/L"); }
    else if (cat === "molar") { setFromUnit("mM"); setToUnit("uM"); }
    else if (cat === "pct") { setFromUnit("% w/v"); setToUnit("ppm"); }
    else if (cat === "temp") { setFromUnit("C"); setToUnit("F"); }
  };

  const swapUnits = () => {
    const prevFrom = fromUnit;
    setFromUnit(toUnit);
    setToUnit(prevFrom);
  };

  const computeConverted = () => {
    const val = parseFloat(inputVal);
    if (isNaN(val)) return "—";
    if (category === "temp") {
      if (fromUnit === toUnit) return val.toFixed(2).replace(/\.00$/, "");
      let c = val;
      if (fromUnit === "F") c = (val - 32) * (5 / 9);
      if (fromUnit === "K") c = val - 273.15;
      const out = toUnit === "C" ? c : toUnit === "F" ? c * 1.8 + 32 : c + 273.15;
      return out.toFixed(2).replace(/\.00$/, "");
    }
    const table = unitTables[category]?.units;
    if (!table || !table[fromUnit] || !table[toUnit]) return "—";
    const result = (val * table[fromUnit]) / table[toUnit];
    if (result === 0) return "0";
    return result >= 0.001 && result < 1e7 ? Number(result.toPrecision(6)).toString() : result.toExponential(3);
  };

  const updateFromRpm = (newRpm, rad = rotorRadius) => {
    setRpmVal(newRpm);
    const r = parseFloat(rad);
    const rpm = parseFloat(newRpm);
    if (r > 0 && rpm >= 0 && newRpm !== "") {
      setRcfVal(Math.round(1.118e-5 * r * rpm * rpm).toString());
    }
  };

  const updateFromRcf = (newRcf, rad = rotorRadius) => {
    setRcfVal(newRcf);
    const r = parseFloat(rad);
    const rcf = parseFloat(newRcf);
    if (r > 0 && rcf >= 0 && newRcf !== "") {
      setRpmVal(Math.round(Math.sqrt(rcf / (1.118e-5 * r))).toString());
    }
  };

  const handleCopy = (text) => {
    if (!text || text === "—") return;
    navigator.clipboard?.writeText(text).catch(() => {});
    if (navigator.vibrate) navigator.vibrate(15);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const resultStr = computeConverted();
  const displayUnit = category === "temp" ? (toUnit === "K" ? "K" : "°" + toUnit) : (unitTables[category]?.labels?.[toUnit] || toUnit);
  const unitKeys = category === "temp" ? ["C", "F", "K"] : Object.keys(unitTables[category]?.units || {});
  const isCompactChips = unitKeys.length <= 5;

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      {/* Thanh chọn nhóm đơn vị vuốt ngang 1 dòng */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((c) => {
          const active = category === c.id;
          return (
            <button
              key={c.id}
              onClick={() => handleCategoryChange(c.id)}
              className={
                "shrink-0 px-3.5 py-2 rounded-full text-sm font-medium transition-all border " +
                (active
                  ? "text-white border-transparent shadow-sm"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700")
              }
              style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {category !== "centrifuge" ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-4 shadow-sm">
          {/* Giá trị nhập */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Giá trị cần đổi
            </label>
            <input
              type="number"
              inputMode="decimal"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="0"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-lg font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "var(--zolab-accent, #059669)" }}
            />
          </div>

          {/* Chọn đơn vị Từ -> Sang */}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Từ đơn vị</div>
              {isCompactChips ? (
                <div className="flex flex-wrap gap-2">
                  {unitKeys.map((u) => {
                    const active = fromUnit === u;
                    const label = category === "temp" ? (u === "K" ? "K" : "°" + u) : (unitTables[category]?.labels?.[u] || u);
                    return (
                      <button
                        key={u}
                        onClick={() => setFromUnit(u)}
                        className={
                          "px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all " +
                          (active
                            ? "text-white border-transparent"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700")
                        }
                        style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  {unitKeys.map((u) => (
                    <option key={u} value={u}>{unitTables[category]?.labels?.[u] || u}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex justify-center">
              <button
                onClick={swapUnits}
                aria-label="Đảo chiều đơn vị"
                className="w-10 h-10 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 active:scale-95 transition"
                style={{ color: "var(--zolab-accent, #059669)" }}
              >
                ⇅
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Sang đơn vị</div>
              {isCompactChips ? (
                <div className="flex flex-wrap gap-2">
                  {unitKeys.map((u) => {
                    const active = toUnit === u;
                    const label = category === "temp" ? (u === "K" ? "K" : "°" + u) : (unitTables[category]?.labels?.[u] || u);
                    return (
                      <button
                        key={u}
                        onClick={() => setToUnit(u)}
                        className={
                          "px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all " +
                          (active
                            ? "text-white border-transparent"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700")
                        }
                        style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  {unitKeys.map((u) => (
                    <option key={u} value={u}>{unitTables[category]?.labels?.[u] || u}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Thẻ kết quả — chạm để sao chép */}
          <button
            type="button"
            onClick={() => handleCopy(resultStr + " " + displayUnit)}
            className="w-full text-left rounded-2xl p-4 border transition active:scale-[0.99]"
            style={{
              backgroundColor: "color-mix(in srgb, var(--zolab-accent, #059669) 10%, transparent)",
              borderColor: "color-mix(in srgb, var(--zolab-accent, #059669) 28%, transparent)",
            }}
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Kết quả chuyển đổi</span>
              <span style={{ color: "var(--zolab-accent, #059669)" }}>
                {copied ? "✓ Đã sao chép" : "Chạm để chép"}
              </span>
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {resultStr} <span className="text-lg font-semibold text-slate-600 dark:text-slate-300">{displayUnit}</span>
            </div>
            {category === "pct" && (
              <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Quy ước nhanh cho dung dịch loãng nước: 1% = 10.000 ppm.
              </div>
            )}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-4 shadow-sm">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Chọn nhanh rotor (cm)
            </label>
            <select
              value={rotorPresets.some((p) => p.r === rotorRadius) ? rotorRadius : "custom"}
              onChange={(e) => {
                if (e.target.value !== "custom") {
                  setRotorRadius(e.target.value);
                  localStorage.setItem("zolab_rotor_r", e.target.value);
                  updateFromRpm(rpmVal, e.target.value);
                }
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              {rotorPresets.map((p) => (
                <option key={p.r} value={p.r}>{p.label}</option>
              ))}
              <option value="custom">Tự nhập bán kính…</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Bán kính rotor r (cm)
            </label>
            <input
              type="number"
              inputMode="decimal"
              value={rotorRadius}
              onChange={(e) => {
                setRotorRadius(e.target.value);
                localStorage.setItem("zolab_rotor_r", e.target.value);
                updateFromRpm(rpmVal, e.target.value);
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base font-semibold text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Tốc độ quay (RPM)</label>
              <input
                type="number"
                inputMode="numeric"
                value={rpmVal}
                onChange={(e) => updateFromRpm(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-lg font-bold text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Lực ly tâm RCF (×g)</label>
              <input
                type="number"
                inputMode="numeric"
                value={rcfVal}
                onChange={(e) => updateFromRcf(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-lg font-bold text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div
            className="rounded-xl p-3 text-xs font-mono text-slate-600 dark:text-slate-300 border"
            style={{
              backgroundColor: "color-mix(in srgb, var(--zolab-accent, #059669) 8%, transparent)",
              borderColor: "color-mix(in srgb, var(--zolab-accent, #059669) 24%, transparent)",
            }}
          >
            RCF = 1.118 × 10⁻⁵ × r × RPM² &nbsp;|&nbsp; RPM = √(RCF / (1.118 × 10⁻⁵ × r))
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 20. CÔNG THỨC TÙY CHỈNH và MÁY TÍNH KHOA HỌC ==================== */
function CustomEquationWorkspace() {
  const [mode, setMode] = useState("quick"); // quick (fx-580) | formulas
  const [expr, setExpr] = useState("");
  const [displayRes, setDisplayRes] = useState("0");
  const [ans, setAns] = useState("0");
  const [shift, setShift] = useState(false);
  const [angleMode, setAngleMode] = useState("DEG"); // DEG | RAD
  const [copied, setCopied] = useState(false);
  const [lockedVars, setLockedVars] = useState({});

  const [savedFormulas, setSavedFormulas] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("zolab_custom_formulas") || "null");
      return saved && saved.length > 0 ? saved : [
        { id: 1, name: "Mật độ CFU/mL đĩa khuẩn lạc", formula: "(N * D) / V", desc: "N: số khuẩn lạc, D: hệ số pha loãng, V: thể tích cấy (mL)", vars: { N: 45, D: 1000, V: 0.1 } },
        { id: 2, name: "Hiệu suất thu hồi chiết xuất (%)", formula: "(m_thu / m_mau) * 100", desc: "m_thu: khối lượng cao chiết (g), m_mau: khối lượng mẫu khô (g)", vars: { m_thu: 4.2, m_mau: 50 } },
        { id: 3, name: "Nồng độ DNA từ OD260 (ng/µL)", formula: "OD260 * 50 * DF", desc: "OD260: độ hấp thụ ở 260nm, DF: hệ số pha loãng", vars: { OD260: 0.42, DF: 10 } },
      ];
    } catch (e) { return []; }
  });

  const [selectedFormulaId, setSelectedFormulaId] = useState(() => (savedFormulas[0]?.id || 1));
  const [newName, setNewName] = useState("");
  const [newFormula, setNewFormula] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const persistFormulas = (list) => {
    setSavedFormulas(list);
    try { localStorage.setItem("zolab_custom_formulas", JSON.stringify(list)); } catch (e) {}
  };

  const evalFx580 = (raw, ansVal = ans, modeAng = angleMode) => {
    try {
      if (!String(raw || "").trim()) return "0";
      const toRad = (x) => (modeAng === "DEG" ? (x * Math.PI) / 180 : x);
      const fromRad = (x) => (modeAng === "DEG" ? (x * 180) / Math.PI : x);
      const _sin = (x) => Math.sin(toRad(x));
      const _cos = (x) => Math.cos(toRad(x));
      const _tan = (x) => Math.tan(toRad(x));
      const _asin = (x) => fromRad(Math.asin(x));
      const _acos = (x) => fromRad(Math.acos(x));
      const _atan = (x) => fromRad(Math.atan(x));

      let s = String(raw)
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-")
        .replace(/π/g, "(" + Math.PI + ")")
        .replace(/Ans/g, "(" + (parseFloat(ansVal) || 0) + ")")
        .replace(/×10\^/g, "*10**")
        .replace(/\^/g, "**")
        .replace(/√\(/g, "Math.sqrt(")
        .replace(/asin\(/g, "_asin(")
        .replace(/acos\(/g, "_acos(")
        .replace(/atan\(/g, "_atan(")
        .replace(/(?<![a-z_])sin\(/g, "_sin(")
        .replace(/(?<![a-z_])cos\(/g, "_cos(")
        .replace(/(?<![a-z_])tan\(/g, "_tan(")
        .replace(/log\(/g, "Math.log10(")
        .replace(/ln\(/g, "Math.log(")
        .replace(/\be\b/g, "(" + Math.E + ")");

      // eslint-disable-next-line no-new-func
      const fn = Function("_sin", "_cos", "_tan", "_asin", "_acos", "_atan", `"use strict"; return (${s})`);
      const res = fn(_sin, _cos, _tan, _asin, _acos, _atan);
      if (typeof res !== "number" || !isFinite(res)) return "Math ERROR";
      if (Math.abs(res) < 1e-12) return "0";
      return Math.abs(res) >= 1e10 || (Math.abs(res) < 1e-5 && res !== 0)
        ? res.toExponential(6).replace(/\.?0+e/, "e")
        : Number(res.toPrecision(10)).toString();
    } catch (e) {
      return "Syntax ERROR";
    }
  };

  const haptic = () => {
    if (localStorage.getItem("zolab_haptic") !== "false" && navigator.vibrate) navigator.vibrate(10);
  };

  const pressKey = (tok) => {
    haptic();
    if (tok === "AC") {
      setExpr("");
      setDisplayRes("0");
      setShift(false);
      return;
    }
    if (tok === "DEL") {
      setExpr((prev) => prev.slice(0, -1));
      return;
    }
    if (tok === "=") {
      const r = evalFx580(expr);
      setDisplayRes(r);
      if (!r.includes("ERROR")) setAns(r);
      setShift(false);
      return;
    }
    setExpr((prev) => prev + tok);
    setShift(false);
  };

  useEffect(() => {
    if (mode !== "quick") return;
    const onKeyDown = (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (/^[0-9.+\-*/()]$/.test(e.key)) {
        e.preventDefault();
        pressKey(e.key === "*" ? "×" : e.key === "/" ? "÷" : e.key === "-" ? "−" : e.key);
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        pressKey("=");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        pressKey("DEL");
      } else if (e.key === "Escape") {
        e.preventDefault();
        pressKey("AC");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const safeEvaluate = (rawExpr, varsObj = {}) => {
    try {
      let cleaned = String(rawExpr || "")
        .replace(/×/g, "*").replace(/÷/g, "/").replace(/\^/g, "**")
        .replace(/sqrt\(/g, "Math.sqrt(").replace(/log10\(/g, "Math.log10(").replace(/ln\(/g, "Math.log(");
      const keys = Object.keys(varsObj).sort((a, b) => b.length - a.length);
      for (const k of keys) {
        const val = parseFloat(varsObj[k]);
        if (isNaN(val)) return "Thiếu biến";
        cleaned = cleaned.replace(new RegExp("\\b" + k + "\\b", "g"), "(" + val + ")");
      }
      if (!/^[0-9+\-*/().\sMathsqrtlog]+$/.test(cleaned)) return "Biểu thức không hợp lệ";
      // eslint-disable-next-line no-new-func
      const res = Function(`"use strict"; return (${cleaned})`)();
      return typeof res === "number" && isFinite(res) ? Number(res.toPrecision(6)).toString() : "Lỗi phép tính";
    } catch (e) { return "Lỗi cú pháp"; }
  };

  const handleCreateFormula = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newFormula.trim()) return;
    const matches = newFormula.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
    const reserved = ["Math", "sqrt", "log10", "ln"];
    const vars = {};
    matches.forEach((m) => { if (!reserved.includes(m)) vars[m] = ""; });
    const created = { id: Date.now(), name: newName.trim(), formula: newFormula.trim(), desc: newDesc.trim(), vars };
    const next = [created, ...savedFormulas];
    persistFormulas(next);
    setSelectedFormulaId(created.id);
    setNewName(""); setNewFormula(""); setNewDesc(""); setShowAddForm(false);
  };

  const handleDeleteFormula = (id) => {
    const next = savedFormulas.filter((f) => f.id !== id);
    persistFormulas(next);
    if (selectedFormulaId === id) setSelectedFormulaId(next[0]?.id || null);
  };

  const selectedFormula = savedFormulas.find((f) => f.id === selectedFormulaId) || savedFormulas[0] || null;

  const updateVar = (key, val) => {
    if (!selectedFormula || lockedVars[selectedFormula.id + ":" + key]) return;
    persistFormulas(savedFormulas.map((f) => f.id === selectedFormula.id ? { ...f, vars: { ...f.vars, [key]: val } } : f));
  };

  const resetUnlockedVars = () => {
    if (!selectedFormula) return;
    const updatedVars = { ...selectedFormula.vars };
    Object.keys(updatedVars).forEach((k) => { if (!lockedVars[selectedFormula.id + ":" + k]) updatedVars[k] = ""; });
    persistFormulas(savedFormulas.map((f) => (f.id === selectedFormula.id ? { ...f, vars: updatedVars } : f)));
  };

  const handleCopy = (text) => {
    if (!text || /ERROR|Thiếu|Lỗi|không hợp lệ/.test(text)) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    haptic();
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const formulaResult = selectedFormula ? safeEvaluate(selectedFormula.formula, selectedFormula.vars) : "—";

  const sciKey = (label, onClick, extraClass = "") => (
    <button
      type="button"
      onClick={onClick}
      className={"h-10 sm:h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs sm:text-sm font-semibold active:scale-95 transition border border-slate-700/80 " + extraClass}
    >
      {label}
    </button>
  );

  const numKey = (label, tok = label, extraClass = "") => (
    <button
      type="button"
      onClick={() => pressKey(tok)}
      className={"h-12 sm:h-13 rounded-xl bg-slate-100 dark:bg-slate-200 hover:bg-white text-slate-900 text-base sm:text-lg font-bold active:scale-95 transition shadow-sm " + extraClass}
    >
      {label}
    </button>
  );

  return (
    <div className="max-w-md mx-auto px-3 sm:px-4 py-4 space-y-4">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
          {[
            { id: "quick", label: "Máy tính fx-580" },
            { id: "formulas", label: "Công thức đã lưu" },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={"flex-1 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all " + (active ? "text-white shadow-sm" : "text-slate-600 dark:text-slate-300")}
                style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {mode === "formulas" && (
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-white shrink-0 active:scale-95 transition"
            style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
          >
            {showAddForm ? "Đóng" : "+ Tạo"}
          </button>
        )}
      </div>

      {mode === "quick" ? (
        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-3.5 sm:p-4 shadow-xl space-y-3 select-none">
          {/* Header giống fx-580VN X */}
          <div className="flex items-center justify-between px-1">
            <div className="text-[11px] font-bold tracking-widest text-slate-300">
              ZoLab <span className="font-normal text-slate-400">fx-580</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold">
              {shift && <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-900">S</span>}
              <button
                type="button"
                onClick={() => setAngleMode((m) => (m === "DEG" ? "RAD" : "DEG"))}
                className="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 border border-slate-700"
              >
                {angleMode}
              </button>
            </div>
          </div>

          {/* Màn hình LCD 2 dòng */}
          <button
            type="button"
            onClick={() => handleCopy(displayRes)}
            className="w-full rounded-2xl bg-[#dce6d5] border-2 border-slate-700 p-3 text-right font-mono shadow-inner min-h-[84px] flex flex-col justify-between"
          >
            <div className="text-sm text-slate-700 overflow-x-auto whitespace-nowrap no-scrollbar">
              {expr || "0"}<span className="animate-pulse">|</span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <span className="text-[10px] font-sans font-semibold text-slate-500">
                {copied ? "✓ Đã chép" : "Chạm để chép"}
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight break-all text-right">
                {displayRes}
              </span>
            </div>
          </button>

          {/* Hàng chức năng phụ: SHIFT, DRG, x², √, xʸ, log */}
          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={() => { haptic(); setShift((v) => !v); }}
              className={"h-9 rounded-full text-[11px] font-bold transition active:scale-95 " + (shift ? "bg-amber-400 text-slate-950" : "bg-amber-500/20 text-amber-300 border border-amber-500/40")}
            >
              SHIFT
            </button>
            {sciKey("(", () => pressKey("("), "!h-9 !rounded-full text-xs")}
            {sciKey(")", () => pressKey(")"), "!h-9 !rounded-full text-xs")}
            {sciKey(shift ? "π" : "√", () => pressKey(shift ? "π" : "√("), "!h-9 !rounded-full text-xs")}
            {sciKey(shift ? "e" : "xʸ", () => pressKey(shift ? "e" : "^"), "!h-9 !rounded-full text-xs")}
          </div>

          {/* Hàng hàm khoa học */}
          <div className="grid grid-cols-5 gap-1.5">
            {sciKey(shift ? "sin⁻¹" : "sin", () => pressKey(shift ? "asin(" : "sin("))}
            {sciKey(shift ? "cos⁻¹" : "cos", () => pressKey(shift ? "acos(" : "cos("))}
            {sciKey(shift ? "tan⁻¹" : "tan", () => pressKey(shift ? "atan(" : "tan("))}
            {sciKey(shift ? "10ˣ" : "log", () => pressKey(shift ? "10^" : "log("))}
            {sciKey(shift ? "eˣ" : "ln", () => pressKey(shift ? "e^" : "ln("))}
          </div>

          {/* Bàn phím số chính */}
          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {numKey("7")}
            {numKey("8")}
            {numKey("9")}
            <button
              type="button"
              onClick={() => pressKey("DEL")}
              className="h-12 sm:h-13 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-sm font-bold active:scale-95 transition"
            >
              DEL
            </button>
            <button
              type="button"
              onClick={() => pressKey("AC")}
              className="h-12 sm:h-13 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold active:scale-95 transition"
            >
              AC
            </button>

            {numKey("4")}
            {numKey("5")}
            {numKey("6")}
            {numKey("×", "×", "!bg-slate-700 !text-white")}
            {numKey("÷", "÷", "!bg-slate-700 !text-white")}

            {numKey("1")}
            {numKey("2")}
            {numKey("3")}
            {numKey("+", "+", "!bg-slate-700 !text-white")}
            {numKey("−", "−", "!bg-slate-700 !text-white")}

            {numKey("0")}
            {numKey(".")}
            <button
              type="button"
              onClick={() => pressKey("×10^")}
              className="h-12 sm:h-13 rounded-xl bg-slate-200 hover:bg-white text-slate-900 text-xs font-bold active:scale-95 transition"
            >
              ×10ˣ
            </button>
            <button
              type="button"
              onClick={() => pressKey("Ans")}
              className="h-12 sm:h-13 rounded-xl bg-slate-200 hover:bg-white text-slate-900 text-xs font-bold active:scale-95 transition"
            >
              Ans
            </button>
            <button
              type="button"
              onClick={() => pressKey("=")}
              className="h-12 sm:h-13 rounded-xl text-white text-xl font-bold active:scale-95 transition shadow-md"
              style={{ backgroundColor: "var(--zolab-accent, #059669)" }}
            >
              =
            </button>
          </div>
          <div className="text-[10px] text-center text-slate-500 pt-0.5">
            Trên máy tính có thể gõ phím trực tiếp · Enter = tính · Esc = AC
          </div>
        </div>
      ) : (
        <>
          {showAddForm && (
            <form onSubmit={handleCreateFormula} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3 shadow-sm">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Thêm công thức mới</div>
              <input type="text" placeholder="Tên công thức" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100" />
              <input type="text" placeholder="Biểu thức (vd: vector_ng * ratio)" value={newFormula} onChange={(e) => setNewFormula(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-slate-100" />
              <input type="text" placeholder="Ghi chú đơn vị / nguồn" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100" />
              <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-semibold text-white" style={{ backgroundColor: "var(--zolab-accent, #059669)" }}>Lưu công thức</button>
            </form>
          )}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {savedFormulas.map((f) => {
              const active = selectedFormula?.id === f.id;
              return (
                <button key={f.id} type="button" onClick={() => setSelectedFormulaId(f.id)} className={"shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition " + (active ? "text-white border-transparent shadow-sm" : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700")} style={active ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}>
                  {f.name}
                </button>
              );
            })}
          </div>
          {selectedFormula ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-base font-bold text-slate-900 dark:text-white truncate">{selectedFormula.name}</div>
                  <div className="mt-1 inline-block px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono text-xs text-slate-700 dark:text-slate-200">{selectedFormula.formula}</div>
                </div>
                <button type="button" onClick={() => handleDeleteFormula(selectedFormula.id)} className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400">Xóa</button>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold uppercase tracking-wide">Giá trị biến</span>
                  <button type="button" onClick={resetUnlockedVars} className="font-medium hover:underline" style={{ color: "var(--zolab-accent, #059669)" }}>Đặt lại biến mở</button>
                </div>
                {Object.keys(selectedFormula.vars || {}).map((k) => {
                  const lockKey = selectedFormula.id + ":" + k;
                  const isLocked = !!lockedVars[lockKey];
                  return (
                    <div key={k} className="flex items-center gap-2">
                      <span className="min-w-[4.5rem] max-w-[38%] font-mono text-sm font-semibold text-slate-700 dark:text-slate-200 break-words">{k}</span>
                      <input type="number" inputMode="decimal" disabled={isLocked} value={selectedFormula.vars[k]} onChange={(e) => updateVar(k, e.target.value)} placeholder="0" className={"flex-1 px-3.5 py-2.5 rounded-xl border text-base font-semibold " + (isLocked ? "bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-400" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100")} />
                      <button type="button" onClick={() => setLockedVars((prev) => ({ ...prev, [lockKey]: !prev[lockKey] }))} className={"w-11 h-11 rounded-xl border flex items-center justify-center text-sm shrink-0 " + (isLocked ? "text-white border-transparent" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500")} style={isLocked ? { backgroundColor: "var(--zolab-accent, #059669)" } : undefined}>{isLocked ? "🔒" : "🔓"}</button>
                    </div>
                  );
                })}
              </div>
              <button type="button" onClick={() => handleCopy(formulaResult)} className="w-full text-left rounded-2xl p-4 border transition active:scale-[0.99]" style={{ backgroundColor: "color-mix(in srgb, var(--zolab-accent, #059669) 10%, transparent)", borderColor: "color-mix(in srgb, var(--zolab-accent, #059669) 28%, transparent)" }}>
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>Kết quả tính toán</span>
                  <span style={{ color: "var(--zolab-accent, #059669)" }}>{copied ? "✓ Đã sao chép" : "Chạm để chép"}</span>
                </div>
                <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{formulaResult}</div>
              </button>
              {selectedFormula.desc && <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">{selectedFormula.desc}</div>}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center text-sm text-slate-500">Chưa có công thức nào. Bấm <b>+ Tạo</b> để thêm.</div>
          )}
        </>
      )}
</div>
  );
}



