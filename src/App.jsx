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


function getActiveAiConfig() {
  const userKey = (localStorage.getItem('zolab_gemini_key') || '').trim();
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  const model = localStorage.getItem('zolab_gemini_model') || 'gemini-3.8-flash';
  return {
    apiKey: userKey || envKey,
    isPersonalKey: Boolean(userKey),
    model,
  };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [mobileSearch, setMobileSearch] = useState('');
const [mobileToolFilter, setMobileToolFilter] = useState('all');
  const [heroSlide, setHeroSlide] = useState(0);
  const heroScrollRef = useRef(null);
  const [recentProtocols, setRecentProtocols] = useState([]); // 'all' | 'bio' | 'chem' | 'ops'

  const [openGroups, setOpenGroups] = useState({
    mol: true,
    cell: true,
    chem: false,
    manage: true,
    library: true,
  });

  const toggleSidebarGroup = (groupKey) => {
    setOpenGroups(prev => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const toolGroups = [
    { key: 'mol', label: 'Sinh học phân tử', ids: ['nanodrop', 'qpcr', 'plate', 'curve', 'gel'] },
    { key: 'cell', label: 'Tế bào & Hình ảnh', ids: ['blood', 'culture', 'neubauer', 'colony', 'measurer'] },
    { key: 'chem', label: 'Pha chế & Tính toán', ids: ['buffer', 'molarity', 'dilution', 'converter', 'equation'] },
    { key: 'library', label: 'Thư viện tra cứu', ids: ['amino', 'codon'] },
    { key: 'manage', label: 'Đếm, Hẹn giờ & Sổ tay', ids: ['counter', 'timer', 'calendar', 'protocols', 'notes'] },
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
    { id: 'nanodrop', name: 'Pha mẫu NanoDrop', desc: 'Chuẩn hóa ng/µL & độ tinh sạch DNA/RNA', detail: 'Tính nhanh thể tích mẫu và nước bù cho nhiều mẫu cùng lúc, kèm đánh giá tỷ số A260/A280 và A260/A230.', icon: Microscope, color: 'bg-teal-50 text-teal-600 border-teal-200' },
    { id: 'qpcr', name: 'Master Mix PCR', desc: 'Tính thể tích phản ứng & đánh dấu đã hút', detail: 'Tự động nhân thể tích theo số mẫu, bù hao hụt % và tích chọn từng hóa chất đã hút vào tube.', icon: Dna, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    { id: 'plate', name: 'Sơ đồ khay 96 giếng', desc: 'Bố trí mẫu & đối chứng qPCR / ELISA', detail: 'Chấm màu phân loại mẫu thí nghiệm, đối chứng dương (+), NTC và thang chuẩn trực quan trên khay 8×12.', icon: LayoutGrid, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
    { id: 'curve', name: 'Đường chuẩn (qPCR/OD)', desc: 'Hồi quy tuyến tính, R² & hiệu suất E%', detail: 'Tính phương trình tuyến tính từ các điểm chuẩn, kiểm tra R², hiệu suất E% và suy ra nồng độ mẫu.', icon: TrendingUp, color: 'bg-cyan-50 text-cyan-600 border-cyan-200' },
    { id: 'gel', name: 'Gel Agarose & Ladder', desc: 'Tính cân Agarose & bản đồ thang DNA', detail: 'Tính khối lượng bột Agarose, thể tích thuốc nhuộm và đối chiếu vạch thang chuẩn 100bp / 1kb.', icon: Layers, color: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200' },
    { id: 'buffer', name: 'Pha đệm & Môi trường', desc: 'Công thức TAE, TBE, PBS, môi trường LB', detail: 'Quy đổi tự động khối lượng hóa chất theo thể tích thực tế cần pha cho các dung dịch chuẩn.', icon: Beaker, color: 'bg-green-50 text-green-600 border-green-200' },
    { id: 'blood', name: 'Đếm tế bào máu', desc: 'Phân loại công thức bạch cầu (100 TB)', detail: 'Bấm phím tắt đếm nhanh 5 dòng bạch cầu (Neu, Lym, Mono, Eos, Baso) với giới hạn tự động dừng ở 100 tế bào.', icon: HeartPulse, color: 'bg-red-50 text-red-600 border-red-200' },
    { id: 'culture', name: 'Nuôi cấy tế bào', desc: 'Tính cấy chuyền & mật độ gieo hạt', detail: 'Tính thể tích dịch huyền phù tế bào cần lấy và môi trường mới cần thêm cho đĩa/chai nuôi cấy.', icon: Sprout, color: 'bg-pink-50 text-pink-600 border-pink-200' },
    { id: 'neubauer', name: 'Buồng đếm Neubauer', desc: 'Đếm tế bào / bào tử kính hiển vi', detail: 'Bấm đếm bằng phím số 1–5 và tự động tính mật độ tế bào hoặc bào tử trên mL theo hệ số pha loãng.', icon: Grid, color: 'bg-lime-50 text-lime-600 border-lime-200' },
    { id: 'colony', name: 'Đếm khuẩn lạc', desc: 'Chấm đếm khuẩn lạc trên ảnh đĩa', detail: 'Tải ảnh đĩa Petri và chấm trực tiếp lên từng khuẩn lạc để đếm chính xác không trùng lặp.', icon: Camera, color: 'bg-blue-50 text-blue-600 border-blue-200' },
    { id: 'measurer', name: 'Đo kích thước ảnh', desc: 'Đo vòng kháng khuẩn & băng điện di', detail: 'Hiệu chuẩn thước đo (mm/µm) trên ảnh mẫu vật và kéo đường thẳng để đo đường kính/khoảng cách.', icon: Ruler, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'molarity', name: 'Nồng độ Mol', desc: 'Tính khối lượng chất cần cân', detail: 'Quy đổi khối lượng chất rắn (g/mg) từ khối lượng phân tử MW, nồng độ M/mM/µM và thể tích.', icon: FlaskConical, color: 'bg-orange-50 text-orange-600 border-orange-200' },
    { id: 'dilution', name: 'Pha loãng', desc: 'Công thức C1V1 = C2V2', detail: 'Tính nhanh thể tích dung dịch gốc cần hút và lượng dung môi cần thêm để đạt nồng độ mong muốn.', icon: Droplets, color: 'bg-sky-50 text-sky-600 border-sky-200' },
    { id: 'counter', name: 'Bộ đếm đa mục tiêu', desc: 'Đếm số lượng có đặt ngưỡng giới hạn', detail: 'Tạo nhiều bộ đếm độc lập với giới hạn mục tiêu (Limit) và báo hiệu khi đếm đủ số lượng.', icon: Hash, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
    { id: 'timer', name: 'Multi-Timer', desc: 'Đếm ngược đa nhiệm & báo chuông', detail: 'Chạy song song nhiều bộ đếm thời gian cho các bước ủ enzyme, ly tâm, điện di và phát chuông báo.', icon: Timer, color: 'bg-amber-50 text-amber-600 border-amber-200' },
    { id: 'calendar', name: 'Lịch thí nghiệm', desc: 'Lập kế hoạch & mốc thời gian theo dõi', detail: 'Lên lịch theo dõi thí nghiệm nhiều ngày, đồng bộ trực tiếp lên Cloud theo tài khoản Google.', icon: CalendarDays, color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    { id: 'protocols', name: 'Quy trình (Protocols)', desc: 'Lưu trữ protocol thí nghiệm', detail: 'Lưu trữ các bước quy trình chuẩn trên Cloud để tra cứu nhanh trên cả Máy tính và Điện thoại.', icon: FileText, color: 'bg-violet-50 text-violet-600 border-violet-200' },
    { id: 'notes', name: 'Ghi chú thí nghiệm', desc: 'Sổ tay điện tử đồng bộ Cloud', detail: 'Ghi chép nhật ký thí nghiệm, thông số chạy máy và kết quả quan sát đồng bộ theo tài khoản Google.', icon: BookOpen, color: 'bg-rose-50 text-rose-600 border-rose-200' },
{ id: 'converter', name: 'Đổi đơn vị & Ly tâm', desc: 'Quy đổi µL, mM, °C và rpm ↔ RCF (×g)', detail: 'Chuyển đổi nhanh các đơn vị nồng độ, thể tích, khối lượng và quy đổi tốc độ máy ly tâm rpm sang RCF.', icon: ArrowLeftRight, color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { id: 'equation', name: 'Công thức & Máy tính', desc: 'Máy tính khoa học & lưu công thức riêng', detail: 'Tạo công thức thí nghiệm tùy biến với nhiều biến số và máy tính biểu thức khoa học trực tiếp.', icon: Calculator, color: 'bg-slate-100 text-slate-700 border-slate-300' },
    { id: 'amino', name: 'Thư viện Axit Amin', desc: 'Tra 20 axit amin, pI & tính MW chuỗi', detail: 'Tra cứu ký hiệu 1-3 chữ, pI, phân cực và tính khối lượng phân tử chuỗi peptide tức thì.', icon: Dna, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'codon', name: 'Bảng mã Codon', desc: 'Bảng mã di truyền & dịch mã DNA/RNA', detail: 'Tra cứu 64 bộ ba codon và dịch mã trình tự DNA/mRNA 5′→3′ sang chuỗi axit amin theo 3 khung đọc.', icon: Grid, color: 'bg-purple-50 text-purple-700 border-purple-200' },
  ];

  const toolItemsOnly = tools.filter(t => t.id !== 'home');
  const filteredMobileTools = toolItemsOnly.filter(t =>
    t.name.toLowerCase().includes(mobileSearch.toLowerCase()) ||
    t.desc.toLowerCase().includes(mobileSearch.toLowerCase())
  );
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
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col justify-between shrink-0">
        <div>
          <button
            onClick={() => setActiveTab('home')}
            title="Về Trang chủ"
            className="w-full p-5 flex items-center gap-3 border-b border-slate-100 text-left hover:bg-slate-50/80 transition-colors cursor-pointer group"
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
        {/* THANH TÀI KHOẢN & CÀI ĐẶT Ở GÓC TRÊN BÊN PHẢI (DESKTOP) */}
        <div className="hidden md:flex items-center justify-end gap-2.5 mb-6">
          {user ? (
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl p-1.5 pl-3 shadow-xs">
              <button
                onClick={() => setActiveTab('settings')}
                title="Mở Tài khoản & Cài đặt"
                className="flex items-center gap-2.5 text-left hover:opacity-85 transition cursor-pointer"
              >
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900 leading-tight">{user.displayName}</p>
                  <p className="text-[10px] text-emerald-600 font-semibold flex items-center justify-end gap-1">
                    <CheckCircle2 size={10} /> Tài khoản & Cài đặt
                  </p>
                </div>
                <img src={user.photoURL} alt="avatar" className="w-8 h-8 rounded-xl border border-emerald-300 object-cover" />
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
                      title: 'Biến ghi chú & PDF thành Quy trình!',
                      desc: 'AI tự động tách các bước thao tác, thời gian ủ và danh mục hóa chất.',
                      action: () => setActiveTab('protocols'),
                      icon: FileText,
                      gradient: 'from-emerald-600 via-teal-600 to-cyan-700',
                    },
                    {
                      badge: 'Đồng bộ Cloud',
                      title: 'Phiên bản Web & Mobile liền mạch',
                      desc: 'Toàn bộ quy trình, sơ đồ khay và sổ tay tự động đồng bộ.',
                      action: () => setActiveTab('all_tools'),
                      icon: LayoutGrid,
                      gradient: 'from-teal-700 via-emerald-700 to-slate-800',
                    },
                    {
                      badge: 'AI Vision',
                      title: 'Đếm khuẩn lạc & Đọc bản Gel AI',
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
                              <h3 className="font-extrabold text-base">Quy trình tách chiết & PCR</h3>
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

            {/* Lưới công cụ chỉ hiện trên Desktop (trên Mobile đã có mục Công cụ Lab & Kho công cụ riêng) */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMobileTools.map((t, index) => {
                const Icon = t.icon;
                const isFirstRow = index < 3;

                return (
                  <div key={t.id} className="relative group">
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
                      className={`pointer-events-none opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-200 ease-out absolute z-30 left-1/2 -translate-x-1/2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 ${
                        isFirstRow
                          ? 'top-[calc(100%+10px)] -translate-y-2'
                          : 'bottom-[calc(100%+10px)] translate-y-2'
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
                        className={`w-3 h-3 bg-white border-slate-200 rotate-45 absolute left-1/2 -translate-x-1/2 ${
                          isFirstRow
                            ? '-top-1.5 border-l border-t'
                            : '-bottom-1.5 border-r border-b'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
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
        {activeTab === 'timer' && <MultiTimerWorkspace />}
        {activeTab === 'calendar' && <LabCalendarWorkspace user={user} />}
        {activeTab === 'protocols' && <ProtocolsWorkspace user={user} />}
        {activeTab === 'notes' && <LabNotesWorkspace user={user} />}
	{activeTab === 'converter' && <UnitConverterWorkspace />}
     {activeTab === 'equation' && <CustomEquationWorkspace />}
     {activeTab === 'amino' && <AminoAcidWorkspace />}
     {activeTab === 'codon' && <CodonTableWorkspace />}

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
                { id: 'bio', label: 'SH Phân tử & Tế bào' },
                { id: 'chem', label: 'Hóa chất & Tính toán' },
                { id: 'lib', label: 'Thư viện' },
                { id: 'ops', label: 'Đếm, Giờ & Sổ tay' },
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
                { cat: 'bio', title: 'Tế bào & Phân tích hình ảnh', ids: ['blood', 'culture', 'neubauer', 'colony', 'measurer'] },
                { cat: 'chem', title: 'Pha chế dung dịch & Tính toán', ids: ['buffer', 'molarity', 'dilution', 'converter', 'equation'] },
                { cat: 'lib', title: 'Thư viện tra cứu sinh học', ids: ['amino', 'codon'] },
                { cat: 'ops', title: 'Bộ đếm, Đồng hồ & Quản lý Lab', ids: ['counter', 'timer', 'calendar', 'protocols', 'notes'] },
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
                              className="p-3.5 rounded-2xl border border-slate-200/90 bg-white hover:border-emerald-400 shadow-2xs text-left flex flex-col justify-between gap-2.5 transition active:scale-[0.98]"
                            >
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

        {/* TRANG CÀI ĐẶT & TÀI KHOẢN */}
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

      {/* LINH VẬT CÁO GÓP Ý & HƯỚNG DẪN */}
      <FoxFeedbackWidget activeTab={activeTab} tools={tools} user={user} />
    </div>
  );
}

/* ==================== 0. PHA MẪU DNA/RNA TỪ NANODROP ==================== */
function NanoDropTool() {
  const [sampleType, setSampleType] = useState('RNA');
  const [targetMass, setTargetMass] = useState('500');
  const [maxTemplateVol, setMaxTemplateVol] = useState('8');
  const [a260_280, setA260_280] = useState('2.02');
  const [a260_230, setA260_230] = useState('2.10');
  const [samples, setSamples] = useState([
    { id: 1, name: 'Mẫu 1 (Đối chứng)', conc: '145.6', checked: false },
    { id: 2, name: 'Mẫu 2 (500 ppm)', conc: '82.4', checked: false },
    { id: 3, name: 'Mẫu 3 (1000 ppm)', conc: '54.0', checked: false },
  ]);

  const targetNg = parseFloat(targetMass) || 0;
  const maxVol = parseFloat(maxTemplateVol) || 0;
  const r280 = parseFloat(a260_280) || 0;
  const r230 = parseFloat(a260_230) || 0;

  const ideal280 = sampleType === 'RNA' ? [1.95, 2.15] : [1.75, 1.95];
  const is280Good = r280 >= ideal280[0] && r280 <= ideal280[1];
  const is230Good = r230 >= 1.8 && r230 <= 2.2;

  const updateSample = (id, field, val) => {
    setSamples(samples.map(s => s.id === id ? { ...s, [field]: val } : s));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Microscope className="text-teal-600" /> Chuẩn hóa mẫu DNA / RNA từ NanoDrop
          </h2>
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {['RNA', 'DNA'].map(type => (
              <button
                key={type}
                onClick={() => {
                  setSampleType(type);
                  setA260_280(type === 'RNA' ? '2.02' : '1.85');
                }}
                className={`px-3.5 py-1.5 rounded-lg transition ${sampleType === type ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500'}`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tổng lượng {sampleType} đầu vào cần lấy (ng)</label>
            <input type="number" value={targetMass} onChange={e => setTargetMass(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm font-semibold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Thể tích khuôn mẫu + H₂O tối đa (µL)</label>
            <input type="number" value={maxTemplateVol} onChange={e => setMaxTemplateVol(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm font-semibold" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 text-xs">
                <th className="p-2.5 w-14 text-center rounded-tl-lg">Đã pha</th>
                <th className="p-2.5">Tên / Ký hiệu mẫu</th>
                <th className="p-2.5 w-32">Nồng độ (ng/µL)</th>
                <th className="p-2.5 w-32 bg-teal-50 text-teal-800">Hút mẫu (µL)</th>
                <th className="p-2.5 w-32 bg-sky-50 text-sky-800">Thêm H₂O (µL)</th>
                <th className="p-2.5 w-10 rounded-tr-lg"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {samples.map(s => {
                const c = parseFloat(s.conc) || 0;
                const volSample = c > 0 ? targetNg / c : 0;
                const isOverMax = maxVol > 0 && volSample > maxVol;
                const volWater = maxVol > 0 ? Math.max(0, maxVol - volSample) : 0;

                return (
                  <tr key={s.id} className={s.checked ? 'bg-emerald-50/70' : isOverMax ? 'bg-rose-50/50' : ''}>
                    <td className="p-2 text-center">
                      <input type="checkbox" checked={!!s.checked} onChange={e => updateSample(s.id, 'checked', e.target.checked)} className="w-4 h-4 accent-emerald-600 cursor-pointer" />
                    </td>
                    <td className="p-2">
                      <input value={s.name} onChange={e => updateSample(s.id, 'name', e.target.value)} className={`w-full p-1.5 border rounded-lg text-sm bg-white ${s.checked ? 'line-through text-slate-400' : ''}`} />
                    </td>
                    <td className="p-2">
                      <input type="number" step="0.1" value={s.conc} onChange={e => updateSample(s.id, 'conc', e.target.value)} className="w-full p-1.5 border rounded-lg text-sm font-medium bg-white" />
                    </td>
                    <td className="p-2 font-bold text-teal-700 bg-teal-50/40">
                      {c > 0 ? `${volSample.toFixed(2)} µL` : '—'}
                      {isOverMax && (
                        <span className="block text-[10px] font-normal text-rose-600 flex items-center gap-0.5 mt-0.5">
                          <AlertTriangle size={10} /> Vượt {maxVol} µL
                        </span>
                      )}
                    </td>
                    <td className="p-2 font-bold text-sky-700 bg-sky-50/40">
                      {c > 0 && maxVol > 0 ? `${volWater.toFixed(2)} µL` : '—'}
                    </td>
                    <td className="p-2 text-center">
                      <button onClick={() => setSamples(samples.filter(item => item.id !== s.id))} className="text-slate-400 hover:text-rose-500">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap justify-between items-center gap-3">
          <button
            onClick={() => setSamples([...samples, { id: Date.now(), name: `Mẫu ${samples.length + 1}`, conc: '100', checked: false }])}
            className="px-3.5 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={14} /> Thêm mẫu đo
          </button>
          <p className="text-xs text-slate-500">
            Công thức: <code className="bg-slate-100 px-1.5 py-0.5 rounded">V_mẫu = Lượng cần lấy (ng) / Nồng độ (ng/µL)</code>
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-base text-slate-900 mb-3">Kiểm tra nhanh độ tinh sạch ({sampleType})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={`p-4 rounded-xl border ${is280Good ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-slate-700">Tỷ số A260 / A280</span>
              <input type="number" step="0.01" value={a260_280} onChange={e => setA260_280(e.target.value)} className="w-20 p-1 border rounded-lg text-sm font-bold text-center bg-white" />
            </div>
            <p className="text-xs text-slate-600">
              {is280Good ? `Đạt chuẩn tinh sạch cho ${sampleType}.` : 'Lệch chuẩn: Kiểm tra nguy cơ nhiễm protein hoặc phenol.'}
            </p>
          </div>

          <div className={`p-4 rounded-xl border ${is230Good ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-slate-700">Tỷ số A260 / A230</span>
              <input type="number" step="0.01" value={a260_230} onChange={e => setA260_230(e.target.value)} className="w-20 p-1 border rounded-lg text-sm font-bold text-center bg-white" />
            </div>
            <p className="text-xs text-slate-600">
              {is230Good ? 'Đạt chuẩn (1.8 – 2.2), ít tạp chất muối/dung môi.' : 'Thấp hơn 1.8: Có thể còn sót muối guanidine hoặc ethanol.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 1. MASTER MIX PCR / qPCR ==================== */
function QpcrTool() {
  const [samples, setSamples] = useState(10);
  const [extraPercent, setExtraPercent] = useState(10);
  const [reagents, setReagents] = useState([
    { id: 1, name: '2X Master Mix (SYBR/Probe)', volPerRxn: 10, checked: false },
    { id: 2, name: 'Mồi xuôi (Forward Primer 10µM)', volPerRxn: 0.8, checked: false },
    { id: 3, name: 'Mồi ngược (Reverse Primer 10µM)', volPerRxn: 0.8, checked: false },
    { id: 4, name: 'Nước không nuclease (Nuclease-free H₂O)', volPerRxn: 6.4, checked: false },
  ]);
  const [templateVol, setTemplateVol] = useState(2);

  const multiplier = (parseFloat(samples) || 0) * (1 + (parseFloat(extraPercent) || 0) / 100);
  const totalPerRxn = reagents.reduce((sum, r) => sum + (parseFloat(r.volPerRxn) || 0), 0) + (parseFloat(templateVol) || 0);
  const checkedCount = reagents.filter(r => r.checked).length;

  const updateReagent = (id, field, val) => {
    setReagents(reagents.map(r => r.id === id ? { ...r, [field]: val } : r));
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-3xl">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Dna className="text-emerald-600" /> Bảng tính Master Mix PCR / Real-time RT-PCR
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
            Đã hút: {checkedCount}/{reagents.length}
          </span>
          {checkedCount > 0 && (
            <button onClick={() => setReagents(reagents.map(r => ({ ...r, checked: false })))} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center gap-1">
              <RotateCcw size={12} /> Bỏ tích
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Số lượng phản ứng (mẫu)</label>
          <input type="number" value={samples} onChange={e => setSamples(e.target.value)} className="w-full p-2 border rounded-xl text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Bù hao hụt (%)</label>
          <input type="number" value={extraPercent} onChange={e => setExtraPercent(e.target.value)} className="w-full p-2 border rounded-xl text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Khuôn mẫu (DNA/RNA/cDNA - µL)</label>
          <input type="number" value={templateVol} onChange={e => setTemplateVol(e.target.value)} className="w-full p-2 border rounded-xl text-sm" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-600 text-xs">
              <th className="p-2.5 w-14 text-center rounded-tl-lg">Đã hút</th>
              <th className="p-2.5">Thành phần hóa chất</th>
              <th className="p-2.5 w-32">1 phản ứng (µL)</th>
              <th className="p-2.5 w-36 bg-emerald-50 text-emerald-800">Tổng Master Mix (µL)</th>
              <th className="p-2.5 w-10 rounded-tr-lg"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reagents.map((r) => (
              <tr key={r.id} className={`transition-colors ${r.checked ? 'bg-emerald-50/70' : 'hover:bg-slate-50/50'}`}>
                <td className="p-2 text-center">
                  <input type="checkbox" checked={!!r.checked} onChange={e => updateReagent(r.id, 'checked', e.target.checked)} className="w-4 h-4 accent-emerald-600 rounded cursor-pointer" />
                </td>
                <td className="p-2">
                  <input value={r.name} onChange={e => updateReagent(r.id, 'name', e.target.value)} className={`w-full p-1.5 border rounded-lg text-sm bg-white ${r.checked ? 'line-through text-slate-400 border-emerald-200' : ''}`} />
                </td>
                <td className="p-2">
                  <input type="number" step="0.1" value={r.volPerRxn} onChange={e => updateReagent(r.id, 'volPerRxn', e.target.value)} className={`w-full p-1.5 border rounded-lg text-sm bg-white ${r.checked ? 'text-slate-400 border-emerald-200' : ''}`} />
                </td>
                <td className={`p-2 font-bold bg-emerald-50/40 ${r.checked ? 'text-emerald-600/70' : 'text-emerald-700'}`}>
                  {((parseFloat(r.volPerRxn) || 0) * multiplier).toFixed(2)} µL
                </td>
                <td className="p-2 text-center">
                  <button onClick={() => setReagents(reagents.filter(item => item.id !== r.id))} className="text-slate-400 hover:text-rose-500">
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => setReagents([...reagents, { id: Date.now(), name: 'Thành phần mới', volPerRxn: 0, checked: false }])} className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1">
          <Plus size={14} /> Thêm hóa chất
        </button>
        <div className="text-xs text-slate-600 bg-slate-100 px-3 py-2 rounded-xl">
          Tổng thể tích 1 phản ứng: <strong>{totalPerRxn.toFixed(1)} µL</strong> (Hệ số nhân: <strong>{multiplier.toFixed(2)}x</strong>)
        </div>
      </div>
    </div>
  );
}

/* ==================== TRẠM SƠ ĐỒ KHAY GIẾNG & TRỢ LÝ PIPET (PLATE STUDIO) ==================== */
function PlateLabellingWorkspace({ user }) {
  const plateConfigs = {
    96: { label: '96 giếng (8×12)', rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], cols: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    24: { label: '24 giếng (4×6)', rows: ['A', 'B', 'C', 'D'], cols: [1, 2, 3, 4, 5, 6] },
    12: { label: '12 giếng (3×4)', rows: ['A', 'B', 'C'], cols: [1, 2, 3, 4] },
    6:  { label: '6 giếng (2×3)', rows: ['A', 'B'], cols: [1, 2, 3] },
  };

  const colorPalette = [
    { id: 'emerald', name: 'Xanh ngọc', bg: 'bg-emerald-500 text-white border-emerald-600', soft: 'bg-emerald-100 text-emerald-950 border-emerald-300', dot: 'bg-emerald-500' },
    { id: 'teal',    name: 'Xanh cổ vịt', bg: 'bg-teal-600 text-white border-teal-700', soft: 'bg-teal-100 text-teal-950 border-teal-300', dot: 'bg-teal-600' },
    { id: 'sky',     name: 'Xanh dương', bg: 'bg-sky-500 text-white border-sky-600', soft: 'bg-sky-100 text-sky-950 border-sky-300', dot: 'bg-sky-500' },
    { id: 'amber',   name: 'Hổ phách', bg: 'bg-amber-500 text-white border-amber-600', soft: 'bg-amber-100 text-amber-950 border-amber-300', dot: 'bg-amber-500' },
    { id: 'rose',    name: 'Hồng đỏ', bg: 'bg-rose-500 text-white border-rose-600', soft: 'bg-rose-100 text-rose-950 border-rose-300', dot: 'bg-rose-500' },
    { id: 'indigo',  name: 'Tím than', bg: 'bg-indigo-500 text-white border-indigo-600', soft: 'bg-indigo-100 text-indigo-950 border-indigo-300', dot: 'bg-indigo-500' },
  ];

  const [plateTitle, setPlateTitle] = useState('Sơ đồ khay thí nghiệm #01');
  const [plateType, setPlateType] = useState(96); // 96 | 24 | 12 | 6
  const [displayMode, setDisplayMode] = useState('wells'); // 'wells' | 'table'
  const [multiSelect, setMultiSelect] = useState(false);

  // Dữ liệu từng giếng: { [wellId]: { title, sub, colorId, components: [{ name, volUl }] } }
  const [wells, setWells] = useState({});
  const [selectedIds, setSelectedIds] = useState(['A1']);
  const [clipboardWell, setClipboardWell] = useState(null);

  // Form chỉnh sửa cho giếng / nhóm giếng đang chọn
  const [editTitle, setEditTitle] = useState('Mẫu 1');
  const [editSub, setEditSub] = useState('100 ng/µL');
  const [editColorId, setEditColorId] = useState('emerald');
  const [newCompName, setNewCompName] = useState('');
  const [newCompVol, setNewCompVol] = useState('10');

  // Chế độ Hút Pipet từng giếng (Pipette Mode)
  const [pipetteMode, setPipetteMode] = useState(false);
  const [pipetteOrder, setPipetteOrder] = useState('row'); // 'row' | 'col'
  const [pipettedSet, setPipettedSet] = useState({});
  const [pipetteCursor, setPipetteCursor] = useState(0);

  // Nhập sơ đồ bằng AI & Lưu Cloud
  const [showAiBox, setShowAiBox] = useState(false);
  const [aiPromptText, setAiPromptText] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [savedLayouts, setSavedLayouts] = useState([]);

  useEffect(() => {
    if (!user) { setSavedLayouts([]); return; }
    const q = query(collection(db, 'plate_layouts'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedLayouts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const currentCfg = plateConfigs[plateType] || plateConfigs[96];

  // Danh sách thứ tự các giếng theo hàng hoặc theo cột
  const orderedWellIds = [];
  if (pipetteOrder === 'row') {
    currentCfg.rows.forEach(r => currentCfg.cols.forEach(c => orderedWellIds.push(`${r}${c}`)));
  } else {
    currentCfg.cols.forEach(c => currentCfg.rows.forEach(r => orderedWellIds.push(`${r}${c}`)));
  }

  // Đồng bộ khung chỉnh sửa khi chọn 1 giếng có sẵn dữ liệu
  const selectWells = (ids) => {
    setSelectedIds(ids);
    if (ids.length === 1 && wells[ids[0]]) {
      const w = wells[ids[0]];
      setEditTitle(w.title || '');
      setEditSub(w.sub || '');
      setEditColorId(w.colorId || 'emerald');
    }
  };

  const handleWellClick = (wellId) => {
    if (multiSelect) {
      if (selectedIds.includes(wellId)) {
        const next = selectedIds.filter(id => id !== wellId);
        selectWells(next.length ? next : [wellId]);
      } else {
        selectWells([...selectedIds, wellId]);
      }
    } else {
      selectWells([wellId]);
    }
  };

  const selectEntireRow = (r) => {
    const rowIds = currentCfg.cols.map(c => `${r}${c}`);
    setMultiSelect(true);
    selectWells(rowIds);
  };

  const selectEntireCol = (c) => {
    const colIds = currentCfg.rows.map(r => `${r}${c}`);
    setMultiSelect(true);
    selectWells(colIds);
  };

  // Áp dụng thông tin đang nhập cho toàn bộ giếng đang chọn
  const applyToSelected = () => {
    if (selectedIds.length === 0) return;
    setWells(prev => {
      const next = { ...prev };
      selectedIds.forEach(id => {
        const existingComps = next[id]?.components || [];
        next[id] = {
          title: editTitle.trim() || id,
          sub: editSub.trim(),
          colorId: editColorId,
          components: existingComps
        };
      });
      return next;
    });
  };

  const clearSelectedWells = () => {
    setWells(prev => {
      const next = { ...prev };
      selectedIds.forEach(id => delete next[id]);
      return next;
    });
  };

  const copySelectedWell = () => {
    if (selectedIds.length === 0) return;
    const first = wells[selectedIds[0]];
    if (first) setClipboardWell(JSON.parse(JSON.stringify(first)));
  };

  const pasteToSelectedWells = () => {
    if (!clipboardWell || selectedIds.length === 0) return;
    setWells(prev => {
      const next = { ...prev };
      selectedIds.forEach(id => {
        next[id] = JSON.parse(JSON.stringify(clipboardWell));
      });
      return next;
    });
  };

  const addComponentToSelected = (e) => {
    e.preventDefault();
    if (!newCompName.trim() || selectedIds.length === 0) return;
    const vol = parseFloat(newCompVol) || 0;
    setWells(prev => {
      const next = { ...prev };
      selectedIds.forEach(id => {
        const cur = next[id] || { title: editTitle || id, sub: editSub, colorId: editColorId, components: [] };
        next[id] = {
          ...cur,
          components: [...(cur.components || []), { name: newCompName.trim(), volUl: vol }]
        };
      });
      return next;
    });
    setNewCompName('');
  };

  const removeComponentFromSelected = (compIdx) => {
    setWells(prev => {
      const next = { ...prev };
      selectedIds.forEach(id => {
        if (!next[id]) return;
        next[id] = {
          ...next[id],
          components: (next[id].components || []).filter((_, i) => i !== compIdx)
        };
      });
      return next;
    });
  };

  // Nạp mẫu bố trí chuẩn
  const loadDemoLayout = (preset) => {
    setPipettedSet({});
    setPipetteCursor(0);
    if (preset === 'dose24') {
      setPlateType(24);
      setPlateTitle('Sàng lọc liều đáp ứng (Dose-Response 24 giếng)');
      const concs = ['0.1% DMSO', '1 µM', '3 µM', '10 µM', '30 µM', '100 µM'];
      const next = {};
      ['A', 'B'].forEach(r => {
        concs.forEach((c, idx) => {
          next[`${r}${idx + 1}`] = {
            title: idx === 0 ? 'Đối chứng' : 'Thuốc X',
            sub: c,
            colorId: 'indigo',
            components: [{ name: 'Môi trường tế bào', volUl: 180 }, { name: idx === 0 ? 'DMSO' : 'Dung dịch Thuốc X', volUl: 20 }]
          };
        });
      });
      ['C', 'D'].forEach(r => {
        concs.forEach((c, idx) => {
          next[`${r}${idx + 1}`] = {
            title: idx === 0 ? 'Đối chứng' : 'Thuốc Y',
            sub: c,
            colorId: 'emerald',
            components: [{ name: 'Môi trường tế bào', volUl: 180 }, { name: idx === 0 ? 'DMSO' : 'Dung dịch Thuốc Y', volUl: 20 }]
          };
        });
      });
      setWells(next);
      selectWells(['A1']);
    } else {
      setPlateType(96);
      setPlateTitle('Sơ đồ chạy Real-time PCR (96 giếng)');
      const next = {};
      // Cột 1-2: Thang chuẩn STD1 -> STD4 (lặp 2 lần)
      ['10^6', '10^5', '10^4', '10^3'].forEach((val, rIdx) => {
        const r = ['A', 'B', 'C', 'D'][rIdx];
        [1, 2].forEach(c => {
          next[`${r}${c}`] = {
            title: `STD ${rIdx + 1}`,
            sub: `${val} copies`,
            colorId: 'amber',
            components: [{ name: '2X Master Mix', volUl: 10 }, { name: 'Primer F+R', volUl: 1.6 }, { name: 'Chuẩn Plasmid', volUl: 2 }]
          };
        });
      });
      // Cột 3-5: Mẫu thí nghiệm M1 -> M4 (lặp 3 lần)
      ['A', 'B', 'C', 'D'].forEach((r, rIdx) => {
        [3, 4, 5].forEach(c => {
          next[`${r}${c}`] = {
            title: `Mẫu ${rIdx + 1}`,
            sub: 'cDNA 50ng',
            colorId: 'emerald',
            components: [{ name: '2X Master Mix', volUl: 10 }, { name: 'Primer F+R', volUl: 1.6 }, { name: 'Mẫu cDNA', volUl: 2 }]
          };
        });
      });
      // Giếng E1-E2: Đối chứng dương (+), F1-F2: NTC
      [1, 2].forEach(c => {
        next[`E${c}`] = { title: 'ĐC (+)', sub: 'Pos Ctrl', colorId: 'sky', components: [{ name: '2X Master Mix', volUl: 10 }, { name: 'ĐC Dương', volUl: 2 }] };
        next[`F${c}`] = { title: 'NTC', sub: 'H₂O', colorId: 'rose', components: [{ name: '2X Master Mix', volUl: 10 }, { name: 'Nuclease-free H₂O', volUl: 2 }] };
      });
      setWells(next);
      selectWells(['A1']);
    }
  };

  // Bắt phím tắt trong Chế độ Hút Pipet (Space = đã hút, Mũi tên = di chuyển, Backspace = hoàn tác)
  useEffect(() => {
    if (!pipetteMode) return;
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        const curId = orderedWellIds[pipetteCursor];
        if (curId) {
          setPipettedSet(prev => ({ ...prev, [curId]: true }));
          setPipetteCursor(prev => Math.min(orderedWellIds.length - 1, prev + 1));
        }
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setPipetteCursor(prev => Math.min(orderedWellIds.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setPipetteCursor(prev => Math.max(0, prev - 1));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        const prevIdx = Math.max(0, pipetteCursor - 1);
        const prevId = orderedWellIds[prevIdx];
        setPipettedSet(prev => {
          const next = { ...prev };
          delete next[prevId];
          return next;
        });
        setPipetteCursor(prevIdx);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  // Tổng hợp hóa chất cần dùng trên toàn khay (Component Summary)
  const componentTotals = {};
  Object.values(wells).forEach(w => {
    (w.components || []).forEach(c => {
      if (!c.name) return;
      componentTotals[c.name] = (componentTotals[c.name] || 0) + (parseFloat(c.volUl) || 0);
    });
  });

  // Tạo sơ đồ khay tự động bằng AI
  const generatePlateWithAi = async () => {
    if (!aiPromptText.trim()) return;
    const activeKey = (import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('zolab_gemini_key') || '').trim();
    if (!activeKey) return alert('Vui lòng cài đặt Gemini API Key ở mục Đếm khuẩn lạc hoặc biến môi trường trước.');

    setIsGeneratingAi(true);
    try {
      const prompt = `Tạo sơ đồ khay ${plateType} giếng từ mô tả thí nghiệm sau:
"${aiPromptText}"
Trả về DUY NHẤT JSON hợp lệ (không markdown) dạng:
{
  "title": "Tên sơ đồ",
  "wells": {
    "A1": {"title": "Tên ngắn", "sub": "Nồng độ/Ghi chú", "colorId": "emerald hoặc sky hoặc rose hoặc amber hoặc indigo"}
  }
}`;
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
      if (data.error) throw new Error(data.error.message);
      const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      if (parsed.title) setPlateTitle(parsed.title);
      if (parsed.wells && typeof parsed.wells === 'object') {
        const formatted = {};
        Object.entries(parsed.wells).forEach(([k, v]) => {
          formatted[k] = {
            title: v.title || k,
            sub: v.sub || '',
            colorId: v.colorId || 'emerald',
            components: []
          };
        });
        setWells(formatted);
      }
      setShowAiBox(false);
      setAiPromptText('');
    } catch (err) {
      alert('Lỗi tạo sơ đồ bằng AI: ' + err.message);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const exportPlateCsv = () => {
    const header = 'Vi tri gieng,Ten mau,Nong do / Mo ta,Thanh phan hoa chat\n';
    const rows = orderedWellIds
      .filter(id => wells[id])
      .map(id => {
        const w = wells[id];
        const comps = (w.components || []).map(c => `${c.name} (${c.volUl} uL)`).join(' + ');
        return `"${id}","${w.title}","${w.sub || ''}","${comps}"`;
      })
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plateTitle.replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  const saveLayoutToCloud = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu sơ đồ khay lên Cloud!');
    await addDoc(collection(db, 'plate_layouts'), {
      uid: user.uid,
      title: plateTitle,
      plateType,
      markedCount: Object.keys(wells).length,
      wellsJson: JSON.stringify(wells),
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu sơ đồ "${plateTitle}" lên Cloud!`);
  };

  const loadCloudLayout = (item) => {
    try {
      setPlateTitle(item.title);
      setPlateType(item.plateType || 96);
      setWells(JSON.parse(item.wellsJson || '{}'));
      setPipettedSet({});
      setPipetteCursor(0);
    } catch (e) {}
  };

  const getColorObj = (cId) => colorPalette.find(c => c.id === cId) || colorPalette[0];
  const primarySelectedWell = selectedIds.length > 0 ? wells[selectedIds[0]] : null;
  const activePipetteWellId = orderedWellIds[pipetteCursor] || 'A1';
  const activePipetteData = wells[activePipetteWellId];
  const pipettedCount = Object.keys(pipettedSet).length;

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Thanh tiêu đề & Mẫu nạp nhanh */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <LayoutGrid className="text-emerald-600" /> Trạm thiết kế Sơ đồ khay & Trợ lý Pipet
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Bố trí khay 6/12/24/96 giếng, tính tổng lượng hóa chất và chạy chế độ hút pipet từng giếng.</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            onClick={() => setShowAiBox(!showAiBox)}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition"
          >
            ✨ Bố trí khay bằng AI
          </button>
          <button
            onClick={() => loadDemoLayout('qpcr96')}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold"
          >
            Mẫu qPCR (96)
          </button>
          <button
            onClick={() => loadDemoLayout('dose24')}
            className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 font-bold"
          >
            Mẫu thử thuốc (24)
          </button>
        </div>
      </div>

      {/* Hộp tạo sơ đồ bằng AI */}
      {showAiBox && (
        <div className="bg-white p-5 rounded-2xl border-2 border-emerald-200 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-emerald-900">Mô tả cách bố trí các mẫu và đối chứng trên khay {plateType} giếng:</span>
            <button onClick={() => setShowAiBox(false)} className="text-xs text-slate-400">Đóng</button>
          </div>
          <textarea
            rows="2"
            value={aiPromptText}
            onChange={e => setAiPromptText(e.target.value)}
            placeholder="Ví dụ: A1-A3 là đối chứng dương, B1-B3 là NTC, hàng C và D là mẫu chiết xuất nồng độ 500 ppm và 1000 ppm..."
            className="w-full p-2.5 border rounded-xl text-xs"
          />
          <button
            onClick={generatePlateWithAi}
            disabled={isGeneratingAi}
            className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
          >
            {isGeneratingAi ? 'AI đang xếp giếng...' : 'Tự động điền sơ đồ khay'}
          </button>
        </div>
      )}

      {/* CHẾ ĐỘ HÚT PIPET TỪNG GIẾNG (GUIDED PIPETTE MODE) */}
      {pipetteMode ? (
        <div className="bg-white p-6 rounded-2xl border-2 border-emerald-500 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                Đã hút: {pipettedCount} / {orderedWellIds.length} giếng
              </span>
              <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-bold">
                <button
                  onClick={() => { setPipetteOrder('row'); setPipetteCursor(0); }}
                  className={`px-2.5 py-1 rounded-md ${pipetteOrder === 'row' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
                >
                  Theo hàng (A1 → A12)
                </button>
                <button
                  onClick={() => { setPipetteOrder('col'); setPipetteCursor(0); }}
                  className={`px-2.5 py-1 rounded-md ${pipetteOrder === 'col' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
                >
                  Theo cột (A1 → H1)
                </button>
              </div>
            </div>

            <button
              onClick={() => setPipetteMode(false)}
              className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              ✕ Thoát chế độ Pipet
            </button>
          </div>

          {/* Lưới khay hiển thị giếng đang hút */}
          <div className="overflow-x-auto">
            <table className="mx-auto border-collapse">
              <thead>
                <tr>
                  <th className="w-6"></th>
                  {currentCfg.cols.map(c => (
                    <th key={c} className="text-[11px] font-bold text-slate-400 pb-1 text-center w-10">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentCfg.rows.map(r => (
                  <tr key={r}>
                    <td className="text-[11px] font-bold text-slate-400 pr-2 text-center">{r}</td>
                    {currentCfg.cols.map(c => {
                      const id = `${r}${c}`;
                      const w = wells[id];
                      const isCurrent = id === activePipetteWellId;
                      const isDone = !!pipettedSet[id];
                      const colObj = w ? getColorObj(w.colorId) : null;
                      return (
                        <td key={id} className="p-0.5">
                          <button
                            onClick={() => setPipetteCursor(orderedWellIds.indexOf(id))}
                            className={`w-9 h-9 rounded-full border-2 text-[10px] font-bold flex items-center justify-center transition ${
                              isCurrent
                                ? 'ring-4 ring-emerald-400 border-slate-950 scale-110 z-10 ' + (colObj ? colObj.bg : 'bg-slate-800 text-white')
                                : isDone
                                ? 'bg-slate-200 border-slate-300 text-slate-500'
                                : colObj
                                ? colObj.soft
                                : 'bg-slate-50 border-slate-200 text-slate-300'
                            }`}
                          >
                            {isDone ? '✓' : id}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Thẻ chỉ dẫn giếng hiện tại */}
          <div className="max-w-xl mx-auto p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-mono text-lg font-extrabold">
                  {activePipetteWellId}
                </span>
                <div>
                  <h4 className="font-bold text-base text-slate-900">
                    {activePipetteData ? activePipetteData.title : 'Giếng trống (Không nạp mẫu)'}
                  </h4>
                  <p className="text-xs text-slate-500">{activePipetteData?.sub || 'Bấm Space để bỏ qua sang giếng tiếp theo'}</p>
                </div>
              </div>

              {activePipetteData?.components?.length > 0 && (
                <div className="text-right text-xs">
                  {activePipetteData.components.map((c, i) => (
                    <div key={i} className="font-semibold text-emerald-800">
                      {c.name}: <strong>{c.volUl} µL</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setPipetteCursor(Math.max(0, pipetteCursor - 1))}
                className="px-4 py-2.5 rounded-xl border bg-white hover:bg-slate-100 text-xs font-bold"
              >
                ← Lùi
              </button>
              <button
                onClick={() => {
                  setPipettedSet(prev => ({ ...prev, [activePipetteWellId]: true }));
                  setPipetteCursor(Math.min(orderedWellIds.length - 1, pipetteCursor + 1));
                }}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold shadow-sm"
              >
                ✓ Đã hút xong giếng {activePipetteWellId} (Phím Space)
              </button>
              <button
                onClick={() => setPipetteCursor(Math.min(orderedWellIds.length - 1, pipetteCursor + 1))}
                className="px-4 py-2.5 rounded-xl border bg-white hover:bg-slate-100 text-xs font-bold"
              >
                Tiếp →
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* CHẾ ĐỘ THIẾT KẾ SƠ ĐỒ KHAY (2 CỘT) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Cột trái (8/12): Khay giếng tương tác */}
          <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            {/* Thanh điều khiển khay */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={plateTitle}
                  onChange={e => setPlateTitle(e.target.value)}
                  className="font-bold text-sm text-slate-900 outline-none border-b border-transparent focus:border-emerald-500"
                />
                <select
                  value={plateType}
                  onChange={e => { setPlateType(Number(e.target.value)); setSelectedIds(['A1']); }}
                  className="p-1.5 border rounded-xl bg-slate-50 font-bold text-slate-700"
                >
                  {Object.entries(plateConfigs).map(([k, cfg]) => (
                    <option key={k} value={k}>{cfg.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex bg-slate-100 p-0.5 rounded-lg font-bold">
                  <button
                    onClick={() => setDisplayMode('wells')}
                    className={`px-2.5 py-1 rounded ${displayMode === 'wells' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
                  >
                    Giếng tròn
                  </button>
                  <button
                    onClick={() => setDisplayMode('table')}
                    className={`px-2.5 py-1 rounded ${displayMode === 'table' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
                  >
                    Bảng chữ
                  </button>
                </div>

                <button
                  onClick={() => setMultiSelect(!multiSelect)}
                  className={`px-2.5 py-1.5 rounded-xl font-bold border transition ${
                    multiSelect ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {multiSelect ? '✓ Đang chọn nhiều' : 'Chọn nhiều giếng'}
                </button>

                <button
                  onClick={() => { setPipetteMode(true); setPipetteCursor(0); }}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"
                >
                  ▶ Chế độ Hút Pipet
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              *Mẹo: Bấm vào chữ cái hàng (A–H) hoặc số cột (1–12) để chọn nhanh cả hàng/cột cùng lúc.
            </p>

            {/* Lưới giếng */}
            <div className="overflow-x-auto pb-2">
              <table className="mx-auto border-collapse">
                <thead>
                  <tr>
                    <th className="w-7"></th>
                    {currentCfg.cols.map(c => (
                      <th key={c} className="pb-1.5 text-center">
                        <button
                          onClick={() => selectEntireCol(c)}
                          title={`Chọn cả cột ${c}`}
                          className="text-xs font-bold text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 px-2 py-0.5 rounded"
                        >
                          {c}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentCfg.rows.map(r => (
                    <tr key={r}>
                      <td className="pr-1.5 text-center">
                        <button
                          onClick={() => selectEntireRow(r)}
                          title={`Chọn cả hàng ${r}`}
                          className="text-xs font-bold text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 px-1.5 py-1 rounded"
                        >
                          {r}
                        </button>
                      </td>
                      {currentCfg.cols.map(c => {
                        const id = `${r}${c}`;
                        const w = wells[id];
                        const isSelected = selectedIds.includes(id);
                        const colObj = w ? getColorObj(w.colorId) : null;

                        if (displayMode === 'table') {
                          return (
                            <td key={id} className="p-0.5">
                              <button
                                onClick={() => handleWellClick(id)}
                                className={`min-w-[68px] h-11 px-1.5 rounded-lg border text-left transition flex flex-col justify-center ${
                                  isSelected ? 'ring-2 ring-slate-900 border-slate-900 ' : ''
                                }${colObj ? colObj.soft : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'}`}
                              >
                                <span className="text-[10px] font-extrabold leading-tight truncate w-full">
                                  {w ? w.title : id}
                                </span>
                                {w?.sub && (
                                  <span className="text-[9px] opacity-80 leading-tight truncate w-full">{w.sub}</span>
                                )}
                              </button>
                            </td>
                          );
                        }

                        const sizeClass = plateType === 96 ? 'w-9 h-9 text-[9px]' : 'w-14 h-14 text-[11px]';
                        return (
                          <td key={id} className="p-0.5">
                            <button
                              onClick={() => handleWellClick(id)}
                              title={w ? `${id}: ${w.title} (${w.sub || ''})` : `Giếng ${id}`}
                              className={`${sizeClass} rounded-full border-2 font-bold flex flex-col items-center justify-center transition overflow-hidden px-0.5 ${
                                isSelected ? 'ring-2 ring-offset-1 ring-slate-900 border-slate-900 ' : ''
                              }${colObj ? colObj.soft : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'}`}
                            >
                              <span className="truncate w-full text-center leading-tight">{w ? w.title : id}</span>
                              {plateType !== 96 && w?.sub && (
                                <span className="text-[9px] font-normal opacity-80 truncate w-full text-center">{w.sub}</span>
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500">
                Đã gán nhãn: <strong>{Object.keys(wells).length}</strong> / {plateType} giếng
              </span>
              <div className="flex gap-2">
                <button onClick={exportPlateCsv} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                  Xuất bảng .CSV
                </button>
                <button onClick={() => { setWells({}); setPipettedSet({}); }} className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-semibold">
                  Xóa trắng khay
                </button>
              </div>
            </div>
          </div>

          {/* Cột phải (4/12): Bảng chỉnh sửa giếng đang chọn & Thành phần */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-emerald-700">
                  Đang chọn: {selectedIds.length === 1 ? selectedIds[0] : `${selectedIds.length} giếng`}
                </span>
                <div className="flex gap-1">
                  <button onClick={copySelectedWell} className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 font-semibold">
                    Copy
                  </button>
                  <button onClick={pasteToSelectedWells} disabled={!clipboardWell} className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-semibold">
                    Paste
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Tên mẫu / Nhãn giếng</label>
                <input
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  placeholder="VD: Mẫu 1, ĐC (+), NTC..."
                  className="w-full p-2 border rounded-xl font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Nồng độ / Mô tả phụ</label>
                <input
                  value={editSub}
                  onChange={e => setEditSub(e.target.value)}
                  placeholder="VD: 100 ng/µL, 1:10, 0.1% DMSO..."
                  className="w-full p-2 border rounded-xl"
                />
              </div>

              <div>
                <span className="block font-semibold text-slate-600 mb-1.5">Màu phân nhóm:</span>
                <div className="flex gap-2">
                  {colorPalette.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setEditColorId(c.id)}
                      title={c.name}
                      className={`w-6 h-6 rounded-full ${c.dot} ${editColorId === c.id ? 'ring-2 ring-offset-2 ring-slate-900' : 'opacity-60'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={applyToSelected}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
                >
                  ✓ Áp dụng cho {selectedIds.length} giếng
                </button>
                <button
                  onClick={clearSelectedWells}
                  className="px-3 py-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl font-bold"
                >
                  Xóa
                </button>
              </div>

              {/* Thành phần hóa chất trong giếng */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <span className="font-bold text-slate-800 block">Thành phần hóa chất mỗi giếng (µL):</span>
                {primarySelectedWell?.components?.length > 0 && (
                  <div className="space-y-1">
                    {primarySelectedWell.components.map((c, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border">
                        <span className="font-medium text-slate-700">{c.name}</span>
                        <div className="flex items-center gap-2">
                          <strong className="font-mono text-emerald-700">{c.volUl} µL</strong>
                          <button onClick={() => removeComponentFromSelected(idx)} className="text-slate-400 hover:text-rose-500">×</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={addComponentToSelected} className="flex gap-1.5">
                  <input
                    value={newCompName}
                    onChange={e => setNewCompName(e.target.value)}
                    placeholder="VD: Master Mix..."
                    className="flex-1 min-w-0 p-1.5 border rounded-lg"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={newCompVol}
                    onChange={e => setNewCompVol(e.target.value)}
                    className="w-14 p-1.5 border rounded-lg text-center font-bold"
                  />
                  <button type="submit" className="px-2.5 py-1.5 bg-slate-900 text-white rounded-lg font-bold">
                    +
                  </button>
                </form>
              </div>
            </div>

            <button
              onClick={saveLayoutToCloud}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Plus size={14} /> Lưu sơ đồ khay lên Cloud
            </button>
          </div>
        </div>
      )}

      {/* Bảng tổng hợp lượng hóa chất cần pha cho cả khay */}
      {Object.keys(componentTotals).length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Tổng lượng hóa chất ước tính cho toàn bộ khay</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {Object.entries(componentTotals).map(([name, totalUl]) => (
              <div key={name} className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                <span className="font-bold text-slate-800 truncate pr-2">{name}</span>
                <strong className="font-mono text-emerald-800 shrink-0">
                  {totalUl >= 1000 ? `${(totalUl / 1000).toFixed(2)} mL` : `${totalUl.toFixed(1)} µL`}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lịch sử sơ đồ khay đã lưu trên Cloud */}
      {savedLayouts.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Sơ đồ khay đã lưu ({savedLayouts.length})</h3>
          <div className="space-y-2">
            {savedLayouts.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <strong className="text-slate-900 mr-2">{item.title}</strong>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold mr-2">{item.plateType} giếng</span>
                  <span className="text-slate-500">Đã đánh dấu {item.markedCount} giếng</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => loadCloudLayout(item)} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">
                    Mở sơ đồ
                  </button>
                  <button onClick={() => deleteDoc(doc(db, 'plate_layouts', item.id))} className="text-slate-400 hover:text-rose-600">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TRẠM DỰNG ĐƯỜNG CHUẨN & NỘI SUY NỒNG ĐỘ (CALIBRATION STUDIO) ==================== */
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
      {/* Header & Mẫu nhanh */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="text-emerald-600" /> Trạm dựng Đường chuẩn & Nội suy Nồng độ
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
        {/* Cột trái (5/12): Bảng điểm chuẩn & Danh sách mẫu đo */}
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

        {/* Cột phải (7/12): Đồ thị SVG & Phương trình kết quả */}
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

            {/* Tùy chọn trục & đi qua gốc tọa độ */}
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

          {/* Thẻ Phương trình & Đánh giá độ khớp */}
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

/* ==================== TRẠM PHÂN TÍCH GEL / BLOT & THANG CHUẨN (GEL STUDIO) ==================== */
function GelLadderWorkspace({ user }) {
  const ladderLibrary = {
    DNA: [
      { id: '100bp', name: '100 bp DNA Ladder (NEB / Thermo)', unit: 'bp', bands: [1500, 1000, 900, 800, 700, 600, 500, 400, 300, 200, 100] },
      { id: '1kb', name: '1 kb DNA Ladder (10000–250 bp)', unit: 'bp', bands: [10000, 8000, 6000, 5000, 4000, 3000, 2500, 2000, 1500, 1000, 750, 500, 250] },
      { id: '1kbplus', name: '1 kb Plus DNA Ladder', unit: 'bp', bands: [10000, 8000, 6000, 5000, 4000, 3000, 2000, 1500, 1200, 1000, 900, 800, 700, 600, 500, 400, 300, 200, 100] },
      { id: '50bp', name: '50 bp DNA Ladder', unit: 'bp', bands: [1350, 916, 766, 700, 650, 600, 550, 500, 450, 400, 350, 300, 250, 200, 150, 100, 50] },
    ],
    RNA: [
      { id: 'riboruler_hr', name: 'RiboRuler High Range RNA Ladder', unit: 'nt', bands: [6000, 4000, 3000, 2000, 1500, 1000, 500, 200] },
      { id: 'ssrna_low', name: 'Low Range ssRNA Ladder', unit: 'nt', bands: [1000, 500, 300, 150, 80, 50] },
      { id: 'dsrna', name: 'dsRNA Ladder (NEB)', unit: 'bp', bands: [500, 300, 150, 80, 50, 30, 21] },
    ],
    Protein: [
      { id: 'protein_dual', name: 'Precision Plus Protein Dual Color', unit: 'kDa', bands: [250, 150, 100, 75, 50, 37, 25, 20, 15, 10] },
      { id: 'protein_all', name: 'Prestained Protein Ladder (10–180 kDa)', unit: 'kDa', bands: [180, 130, 100, 70, 55, 40, 35, 25, 15, 10] },
    ]
  };

  const [workspaceTab, setWorkspaceTab] = useState('analyzer'); // 'analyzer' | 'recipe'

  // State Ảnh Gel & Bộ lọc hiển thị
  const [imageSrc, setImageSrc] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(110);
  const [invertColors, setInvertColors] = useState(false);
  const [rotation, setRotation] = useState(0);

  // State Giếng điện di (Lanes)
  const [laneCountInput, setLaneCountInput] = useState(6);
  const [lanes, setLanes] = useState([
    { id: 1, name: 'M', xPct: 16 },
    { id: 2, name: 'Mẫu 1', xPct: 30 },
    { id: 3, name: 'Mẫu 2', xPct: 44 },
    { id: 4, name: 'Mẫu 3', xPct: 58 },
    { id: 5, name: 'ĐC (+)', xPct: 72 },
    { id: 6, name: 'NTC', xPct: 86 },
  ]);
  const [showLanes, setShowLanes] = useState(true);

  // State Thang chuẩn & Chấm đo kích thước băng (Calibration & Band Sizing)
  const [ladderCategory, setLadderCategory] = useState('DNA');
  const [selectedLadderId, setSelectedLadderId] = useState('100bp');
  const [clickMode, setClickMode] = useState('sample'); // 'ladder' | 'sample' | 'note'
  const [activeLadderSize, setActiveLadderSize] = useState(500);
  const [noteInput, setNoteInput] = useState('Băng đích');
  const [ladderMarks, setLadderMarks] = useState([]); // { id, xPct, yPct, size }
  const [sampleMarks, setSampleMarks] = useState([]); // { id, xPct, yPct, laneName }
  const [annotations, setAnnotations] = useState([]); // { id, xPct, yPct, text }

  // State AI & Lưu trữ
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState('');
  const [gelTitle, setGelTitle] = useState('Bản gel PCR #01');
  const [savedGels, setSavedGels] = useState([]);

  // State Pha bản Gel Agarose
  const [gelPercent, setGelPercent] = useState('1.5');
  const [bufferVol, setBufferVol] = useState('50');
  const [bufferType, setBufferType] = useState('1X TAE');

  const imgRef = useRef(null);

  useEffect(() => {
    if (!user) { setSavedGels([]); return; }
    const q = query(collection(db, 'gel_analyses'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedGels(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const activeLadder = (ladderLibrary[ladderCategory] || ladderLibrary.DNA).find(l => l.id === selectedLadderId)
    || ladderLibrary[ladderCategory][0];

  const handleCategoryChange = (cat) => {
    setLadderCategory(cat);
    const first = ladderLibrary[cat][0];
    setSelectedLadderId(first.id);
    setActiveLadderSize(first.bands[Math.floor(first.bands.length / 2)]);
    setLadderMarks([]);
  };

  const handleLadderSelect = (id) => {
    setSelectedLadderId(id);
    const found = ladderLibrary[ladderCategory].find(l => l.id === id);
    if (found) setActiveLadderSize(found.bands[Math.floor(found.bands.length / 2)]);
    setLadderMarks([]);
  };

  const processUpload = (file) => {
    if (!file) return;
    setImageSrc(URL.createObjectURL(file));
    setImageMime(file.type || 'image/jpeg');
    setLadderMarks([]);
    setSampleMarks([]);
    setAnnotations([]);
    setAiReport('');

    const reader = new FileReader();
    reader.onloadend = () => setImageBase64(reader.result.split(',')[1]);
    reader.readAsDataURL(file);
  };

  // Tạo ảnh Gel điện di mẫu bằng Canvas để thử nghiệm ngay
  const loadDemoGel = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 460;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 640, 460);

    // Khung bản thạch Agarose
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(70, 40, 500, 380);
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 3;
    ctx.strokeRect(70, 40, 500, 380);

    // Vẽ 6 giếng nạp mẫu phía trên
    const laneXs = [130, 205, 280, 355, 430, 505];
    laneXs.forEach(lx => {
      ctx.fillStyle = '#0c0a09';
      ctx.fillRect(lx - 18, 58, 36, 12);
      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 1;
      ctx.strokeRect(lx - 18, 58, 36, 12);
    });

    const drawBand = (x, y, intensity = 1) => {
      const grad = ctx.createRadialGradient(x, y, 2, x, y, 22);
      grad.addColorStop(0, `rgba(251, 146, 60, ${intensity})`);
      grad.addColorStop(0.5, `rgba(234, 88, 12, ${intensity * 0.65})`);
      grad.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 20, y - 6, 40, 12);
    };

    // Giếng 1: Thang chuẩn 100bp
    [110, 135, 160, 185, 212, 240, 270, 305, 345, 385].forEach((y, i) => {
      drawBand(laneXs[0], y, i === 4 ? 1 : 0.75);
    });

    // Giếng 2: Mẫu 1 (băng 500 bp)
    drawBand(laneXs[1], 240, 0.95);
    // Giếng 3: Mẫu 2 (2 băng 700 bp & 300 bp)
    drawBand(laneXs[2], 185, 0.85);
    drawBand(laneXs[2], 305, 0.9);
    // Giếng 4: Mẫu 3 (băng 500 bp)
    drawBand(laneXs[3], 240, 0.95);
    // Giếng 5: Đối chứng dương (băng 500 bp sáng rõ)
    drawBand(laneXs[4], 240, 1);
    // Giếng 6: NTC (chỉ có primer dimer mờ dưới đáy)
    drawBand(laneXs[5], 402, 0.35);

    const url = canvas.toDataURL('image/png');
    setImageSrc(url);
    setImageMime('image/png');
    setImageBase64(url.split(',')[1]);
    setGelTitle('Gel PCR 1.5% Agarose (Demo)');
    setLadderMarks([]);
    setSampleMarks([]);
    setAnnotations([]);
    setAiReport('Đã nạp bản gel mẫu. Chọn chế độ "Chấm thang chuẩn" để đánh dấu vài vạch ở giếng M, sau đó chuyển sang "Chấm băng mẫu" để đo kích thước bp.');
  };

  const generateLanes = () => {
    const count = Math.min(16, Math.max(1, Number(laneCountInput) || 4));
    const next = Array.from({ length: count }).map((_, i) => ({
      id: Date.now() + i,
      name: i === 0 ? 'M' : `Giếng ${i}`,
      xPct: Number((12 + (i * 76) / Math.max(1, count - 1)).toFixed(1))
    }));
    setLanes(next);
    setShowLanes(true);
  };

  const findNearestLaneName = (xPct) => {
    if (!lanes.length) return 'Mẫu';
    const nearest = lanes.reduce((best, cur) =>
      Math.abs(cur.xPct - xPct) < Math.abs(best.xPct - xPct) ? cur : best
    , lanes[0]);
    return nearest.name;
  };

  const handleImageClick = (e) => {
    const rect = imgRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    if (clickMode === 'ladder') {
      const next = [
        ...ladderMarks.filter(m => m.size !== Number(activeLadderSize)),
        { id: Date.now(), xPct, yPct, size: Number(activeLadderSize) }
      ];
      setLadderMarks(next);
      // Tự động nhảy sang vạch thang chuẩn kế tiếp cho tiện bấm liên tục
      const curIdx = activeLadder.bands.indexOf(Number(activeLadderSize));
      if (curIdx !== -1 && curIdx + 1 < activeLadder.bands.length) {
        setActiveLadderSize(activeLadder.bands[curIdx + 1]);
      }
    } else if (clickMode === 'sample') {
      setSampleMarks([
        ...sampleMarks,
        { id: Date.now(), xPct, yPct, laneName: findNearestLaneName(xPct) }
      ]);
    } else if (clickMode === 'note') {
      if (!noteInput.trim()) return;
      setAnnotations([
        ...annotations,
        { id: Date.now(), xPct, yPct, text: noteInput.trim() }
      ]);
    }
  };

  // Nội suy kích thước băng điện di từ các điểm đã chấm trên giếng Marker: log10(Size) = a * yPct + b
  const estimateBandSize = (yPct) => {
    const valid = ladderMarks.filter(m => m.size > 0);
    if (valid.length < 2) return null;
    const n = valid.length;
    const sumY = valid.reduce((a, b) => a + b.yPct, 0);
    const sumLogS = valid.reduce((a, b) => a + Math.log10(b.size), 0);
    const sumYLogS = valid.reduce((a, b) => a + b.yPct * Math.log10(b.size), 0);
    const sumY2 = valid.reduce((a, b) => a + b.yPct * b.yPct, 0);
    const denom = n * sumY2 - sumY * sumY;
    if (denom === 0) return null;
    const slope = (n * sumYLogS - sumY * sumLogS) / denom;
    const intercept = (sumLogS - slope * sumY) / n;
    const est = Math.pow(10, slope * yPct + intercept);
    return isFinite(est) && est > 0 ? Math.round(est) : null;
  };

  const runAiGelAnalysis = async () => {
    if (!imageBase64) return;
    const activeKey = (import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('zolab_gemini_key') || '').trim();
    if (!activeKey) return alert('Vui lòng cấu hình Gemini API Key ở mục Đếm khuẩn lạc hoặc biến môi trường trước.');

    setIsAnalyzing(true);
    setAiReport('AI đang quét các giếng điện di và đối chiếu kích thước với thang chuẩn...');

    try {
      const prompt = `Bạn là chuyên viên sinh học phân tử. Hãy phân tích ảnh điện di gel / blot này (giả định thang chuẩn thuộc nhóm ${activeLadder.name}).
Hãy liệt kê ngắn gọn bằng tiếng Việt:
1. Số lượng giếng nhìn thấy và vị trí giếng thang chuẩn (Marker).
2. Kích thước ước tính (${activeLadder.unit}) của các băng sáng chính trong từng giếng mẫu.
3. Nhận xét chất lượng bản gel (độ sắc nét, hiện tượng kéo vệt smear hoặc primer dimer nếu có).`;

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
            generationConfig: { temperature: 0.2 }
          })
        }
      );
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      setAiReport(data.candidates?.[0]?.content?.parts?.[0]?.text || 'Không nhận được phản hồi từ AI.');
    } catch (err) {
      setAiReport('Lỗi phân tích AI: ' + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Xuất ảnh bản gel kèm nhãn giếng & kích thước băng ra file PNG
  const exportAnnotatedPng = () => {
    if (!imgRef.current) return;
    const img = imgRef.current;
    const canvas = document.createElement('canvas');
    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 600;
    const topPad = 48;
    canvas.width = w;
    canvas.height = h + topPad;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) ${invertColors ? 'invert(100%)' : ''}`;
    ctx.drawImage(img, 0, topPad, w, h);
    ctx.filter = 'none';

    // Vẽ tên từng giếng ở dải trắng phía trên ảnh
    if (showLanes) {
      ctx.fillStyle = '#0f172a';
      ctx.font = `bold ${Math.max(14, Math.round(w / 38))}px sans-serif`;
      ctx.textAlign = 'center';
      lanes.forEach(l => {
        ctx.fillText(l.name, (l.xPct / 100) * w, topPad - 14);
      });
    }

    // Vẽ kích thước các băng mẫu đã đo
    sampleMarks.forEach(m => {
      const sz = estimateBandSize(m.yPct);
      const px = (m.xPct / 100) * w;
      const py = topPad + (m.yPct / 100) * h;
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      if (sz) {
        ctx.fillStyle = '#fef08a';
        ctx.font = `bold ${Math.max(12, Math.round(w / 45))}px monospace`;
        ctx.fillText(`${sz} ${activeLadder.unit}`, px + 36, py + 4);
      }
    });

    const link = document.createElement('a');
    link.download = `${gelTitle.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const saveGelResult = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu kết quả điện di lên Cloud!');
    const bandSummary = sampleMarks.map(m => {
      const sz = estimateBandSize(m.yPct);
      return `${m.laneName}: ${sz ? sz + ' ' + activeLadder.unit : 'Chưa hiệu chuẩn'}`;
    }).join(' | ');

    await addDoc(collection(db, 'gel_analyses'), {
      uid: user.uid,
      title: gelTitle,
      ladder: activeLadder.name,
      summary: bandSummary || aiReport.slice(0, 120) || 'Đã lưu cấu hình giếng điện di',
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu kết quả "${gelTitle}" lên Cloud!`);
  };

  const agaroseGrams = ((parseFloat(gelPercent) || 0) / 100) * (parseFloat(bufferVol) || 0);

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header & Chuyển đổi 2 chế độ */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="text-emerald-600" /> Trạm phân tích Gel / Blot & Pha bản Gel
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Gắn nhãn giếng, đo kích thước băng theo thang chuẩn DNA/RNA/Protein và tính pha gel Agarose.</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setWorkspaceTab('analyzer')}
            className={`px-3.5 py-1.5 rounded-lg transition ${workspaceTab === 'analyzer' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
          >
            Phân tích ảnh Gel / Blot
          </button>
          <button
            onClick={() => setWorkspaceTab('recipe')}
            className={`px-3.5 py-1.5 rounded-lg transition ${workspaceTab === 'recipe' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
          >
            Tính pha Gel Agarose
          </button>
        </div>
      </div>

      {/* CHẾ ĐỘ 1: PHÂN TÍCH ẢNH GEL / BLOT */}
      {workspaceTab === 'analyzer' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Cột trái (7/12): Khung soi ảnh Gel & Thanh chỉnh ảnh */}
          <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                value={gelTitle}
                onChange={e => setGelTitle(e.target.value)}
                className="font-bold text-sm text-slate-900 outline-none border-b border-transparent focus:border-emerald-500"
              />
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button onClick={loadDemoGel} className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                  + Nạp ảnh gel mẫu
                </button>
                {imageSrc && (
                  <>
                    <button onClick={exportAnnotatedPng} className="px-2.5 py-1.5 rounded-xl bg-slate-900 text-white font-bold">
                      Xuất ảnh .PNG
                    </button>
                    <label className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 cursor-pointer font-semibold">
                      Đổi ảnh
                      <input type="file" accept="image/*" onChange={e => processUpload(e.target.files[0])} className="hidden" />
                    </label>
                  </>
                )}
              </div>
            </div>

            {!imageSrc ? (
              <label className="min-h-[360px] border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition">
                <Upload size={30} className="text-slate-400 mb-2" />
                <span className="text-sm font-bold text-slate-800">Tải ảnh chụp bản Gel điện di / Western Blot lên</span>
                <span className="text-xs text-slate-400 mt-1">Hỗ trợ ảnh chụp UV Transilluminator, gel nhuộm RedSafe / EtBr / Coomassie</span>
                <input type="file" accept="image/*" onChange={e => processUpload(e.target.files[0])} className="hidden" />
              </label>
            ) : (
              <>
                {/* Thanh chỉnh sáng / tương phản / đảo ngược màu */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px]">
                  <div>
                    <span className="font-semibold text-slate-600 block">Độ sáng: {brightness}%</span>
                    <input type="range" min="50" max="200" value={brightness} onChange={e => setBrightness(Number(e.target.value))} className="w-full accent-emerald-600" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 block">Tương phản: {contrast}%</span>
                    <input type="range" min="50" max="220" value={contrast} onChange={e => setContrast(Number(e.target.value))} className="w-full accent-emerald-600" />
                  </div>
                  <button
                    onClick={() => setInvertColors(!invertColors)}
                    className={`px-2 py-1.5 rounded-lg border font-bold ${invertColors ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700'}`}
                  >
                    {invertColors ? '✓ Đang đảo màu' : 'Đảo màu (Nền trắng)'}
                  </button>
                  <button
                    onClick={() => setRotation((rotation + 90) % 360)}
                    className="px-2 py-1.5 rounded-lg border bg-white hover:bg-slate-100 font-bold text-slate-700"
                  >
                    ↻ Xoay 90° ({rotation}°)
                  </button>
                </div>

                {/* Vùng hiển thị ảnh Gel + Lớp phủ Giếng & Băng */}
                <div className="bg-slate-950 rounded-2xl p-4 flex flex-col items-center overflow-hidden">
                  {/* Thanh tên giếng phía trên ảnh */}
                  {showLanes && (
                    <div className="relative w-full max-w-[460px] h-6 mb-1">
                      {lanes.map(l => (
                        <span
                          key={l.id}
                          style={{ left: `${l.xPct}%` }}
                          className="absolute -translate-x-1/2 text-[11px] font-bold text-emerald-300 bg-slate-900/90 px-1.5 py-0.5 rounded border border-emerald-500/40 whitespace-nowrap"
                        >
                          {l.name}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="relative inline-block max-w-[460px] cursor-crosshair select-none">
                    <img
                      ref={imgRef}
                      src={imageSrc}
                      alt="Gel electrophoresis"
                      onClick={handleImageClick}
                      style={{
                        filter: `brightness(${brightness}%) contrast(${contrast}%) ${invertColors ? 'invert(100%)' : ''}`,
                        transform: `rotate(${rotation}deg)`
                      }}
                      className="max-h-[400px] w-auto rounded-lg block transition-transform"
                    />

                    {/* Các khung giếng dọc */}
                    {showLanes && lanes.map(l => (
                      <div
                        key={l.id}
                        style={{ left: `${l.xPct}%` }}
                        className="absolute top-[6%] bottom-[6%] w-6 -ml-3 border border-dashed border-emerald-400/50 rounded pointer-events-none"
                      />
                    ))}

                    {/* Các điểm chuẩn Marker đã chấm */}
                    {ladderMarks.map(m => (
                      <div
                        key={m.id}
                        style={{ left: `${m.xPct}%`, top: `${m.yPct}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-1"
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-400 border border-slate-950" />
                        <span className="text-[9px] font-mono font-bold bg-sky-950/90 text-sky-200 px-1 rounded">
                          {m.size}
                        </span>
                      </div>
                    ))}

                    {/* Các băng mẫu đã đo */}
                    {sampleMarks.map(m => {
                      const estSize = estimateBandSize(m.yPct);
                      return (
                        <div
                          key={m.id}
                          style={{ left: `${m.xPct}%`, top: `${m.yPct}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-1"
                        >
                          <span className="w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950" />
                          <span className="text-[10px] font-mono font-extrabold bg-emerald-950/95 text-emerald-300 px-1.5 py-0.5 rounded shadow">
                            {estSize ? `${estSize} ${activeLadder.unit}` : m.laneName}
                          </span>
                        </div>
                      );
                    })}

                    {/* Ghi chú chữ trực tiếp trên ảnh */}
                    {annotations.map(a => (
                      <span
                        key={a.id}
                        style={{ left: `${a.xPct}%`, top: `${a.yPct}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold shadow pointer-events-none"
                      >
                        ← {a.text}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Thanh AI phân tích bản gel */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    onClick={runAiGelAnalysis}
                    disabled={isAnalyzing}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Dna size={14} /> {isAnalyzing ? 'AI đang đọc bản gel...' : '✨ Phân tích bản gel bằng AI'}
                  </button>
                  <button
                    onClick={() => { setLadderMarks([]); setSampleMarks([]); setAnnotations([]); }}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold"
                  >
                    Xóa các điểm chấm
                  </button>
                </div>

                {aiReport && (
                  <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                    {aiReport}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Cột phải (5/12): Quản lý giếng & Hiệu chuẩn thang chuẩn */}
          <div className="lg:col-span-5 space-y-4">
            {/* Card 1: Thư viện thang chuẩn & Chế độ chấm */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">1. Thư viện Thang chuẩn (Ladder)</h3>
                <div className="flex bg-slate-100 p-0.5 rounded-lg font-bold">
                  {['DNA', 'RNA', 'Protein'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`px-2 py-0.5 rounded ${ladderCategory === cat ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <select
                value={selectedLadderId}
                onChange={e => handleLadderSelect(e.target.value)}
                className="w-full p-2 border rounded-xl bg-slate-50 font-bold text-slate-800"
              >
                {ladderLibrary[ladderCategory].map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>

              {/* Chọn thao tác khi bấm lên ảnh */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  onClick={() => setClickMode('ladder')}
                  className={`py-2 px-2 rounded-xl font-bold border text-center transition ${
                    clickMode === 'ladder' ? 'bg-sky-600 text-white border-sky-600' : 'bg-sky-50/60 text-sky-800 border-sky-200'
                  }`}
                >
                  Chấm Marker ({ladderMarks.length})
                </button>
                <button
                  onClick={() => setClickMode('sample')}
                  className={`py-2 px-2 rounded-xl font-bold border text-center transition ${
                    clickMode === 'sample' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-emerald-50/60 text-emerald-800 border-emerald-200'
                  }`}
                >
                  Đo băng mẫu ({sampleMarks.length})
                </button>
                <button
                  onClick={() => setClickMode('note')}
                  className={`py-2 px-2 rounded-xl font-bold border text-center transition ${
                    clickMode === 'note' ? 'bg-amber-500 text-white border-amber-500' : 'bg-amber-50/60 text-amber-800 border-amber-200'
                  }`}
                >
                  Gắn nhãn chữ
                </button>
              </div>

              {clickMode === 'ladder' && (
                <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
                  <span className="text-[11px] font-semibold text-sky-900 block">
                    Chọn mức kích thước ({activeLadder.unit}) rồi bấm vào vạch tương ứng trên giếng Marker (cần tối thiểu 2 vạch):
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeLadder.bands.map(b => {
                      const isDone = ladderMarks.some(m => m.size === b);
                      return (
                        <button
                          key={b}
                          onClick={() => setActiveLadderSize(b)}
                          className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold border ${
                            activeLadderSize === b
                              ? 'bg-sky-600 text-white border-sky-600'
                              : isDone
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {b}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {clickMode === 'note' && (
                <input
                  value={noteInput}
                  onChange={e => setNoteInput(e.target.value)}
                  placeholder="Nhập nhãn ghi chú (VD: Gen mục tiêu 520 bp)..."
                  className="w-full p-2 border rounded-xl bg-amber-50/40 font-semibold"
                />
              )}

              {/* Bảng kích thước các băng mẫu đã đo */}
              {sampleMarks.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <span className="font-bold text-slate-700 block">Kết quả kích thước băng đã đo:</span>
                  {sampleMarks.map((m, i) => {
                    const est = estimateBandSize(m.yPct);
                    return (
                      <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/70 border border-emerald-200">
                        <span className="font-bold text-slate-800">#{i + 1} • {m.laneName}</span>
                        <span className="font-mono font-extrabold text-emerald-800">
                          {est ? `~${est} ${activeLadder.unit}` : 'Chấm thêm ≥2 vạch Marker'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Card 2: Chia & Đặt tên giếng (Lanes) */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">2. Quản lý giếng điện di (Lanes)</h3>
                <label className="flex items-center gap-1 font-semibold text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={showLanes} onChange={e => setShowLanes(e.target.checked)} className="accent-emerald-600" />
                  Hiện khung giếng
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="16"
                  value={laneCountInput}
                  onChange={e => setLaneCountInput(e.target.value)}
                  className="w-20 p-2 border rounded-xl font-bold text-center"
                />
                <button
                  onClick={generateLanes}
                  className="flex-1 py-2 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 rounded-xl font-bold text-slate-700 transition"
                >
                  Chia lại {laneCountInput} giếng
                </button>
              </div>

              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {lanes.map((l, idx) => (
                  <div key={l.id} className="flex items-center gap-1.5">
                    <span className="w-5 text-slate-400 font-mono font-bold">{idx + 1}.</span>
                    <input
                      value={l.name}
                      onChange={e => setLanes(lanes.map(item => item.id === l.id ? { ...item, name: e.target.value } : item))}
                      className="flex-1 min-w-0 p-1.5 border rounded-lg font-bold text-slate-800"
                    />
                    <input
                      type="range"
                      min="5"
                      max="95"
                      step="0.5"
                      value={l.xPct}
                      onChange={e => setLanes(lanes.map(item => item.id === l.id ? { ...item, xPct: Number(e.target.value) } : item))}
                      title="Kéo chỉnh vị trí ngang của giếng"
                      className="w-20 accent-emerald-600"
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={saveGelResult}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold flex items-center justify-center gap-1.5"
              >
                <Plus size={14} /> Lưu kết quả điện di lên Cloud
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* CHẾ ĐỘ 2: TÍNH PHA BẢN GEL AGAROSE & XEM THANG CHUẨN */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900">Tính khối lượng bột Agarose cần cân</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Nồng độ Gel mong muốn (%)</label>
                <div className="flex gap-1.5 mb-2">
                  {['0.8', '1.0', '1.5', '2.0', '2.5'].map(pct => (
                    <button
                      key={pct}
                      onClick={() => setGelPercent(pct)}
                      className={`px-2.5 py-1 rounded-lg border font-bold ${gelPercent === pct ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50'}`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
                <input type="number" step="0.1" value={gelPercent} onChange={e => setGelPercent(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm font-bold" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích đệm (mL)</label>
                  <input type="number" value={bufferVol} onChange={e => setBufferVol(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm font-bold" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Loại đệm điện di</label>
                  <select value={bufferType} onChange={e => setBufferType(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm font-bold bg-slate-50">
                    <option value="1X TAE">1X TAE</option>
                    <option value="1X TBE">1X TBE</option>
                  </select>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white space-y-1">
                <span className="text-xs uppercase font-bold opacity-85">Khối lượng bột Agarose cần cân:</span>
                <div className="text-3xl font-mono font-extrabold">{agaroseGrams.toFixed(2)} g</div>
                <p className="text-xs opacity-90 pt-1">
                  Hòa trong <strong>{bufferVol} mL {bufferType}</strong>, đun sôi trong suốt rồi thêm ~<strong>{((parseFloat(bufferVol) || 0) * 0.05).toFixed(1)} µL</strong> thuốc nhuộm GelRed / RedSafe (10.000X).
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Bản đồ vạch {activeLadder.name}</h3>
              <select
                value={selectedLadderId}
                onChange={e => handleLadderSelect(e.target.value)}
                className="text-xs font-bold p-1.5 border rounded-lg bg-slate-50"
              >
                {ladderLibrary[ladderCategory].map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl flex flex-col gap-1.5 max-h-72 overflow-y-auto">
              {activeLadder.bands.map((bp, i) => {
                const isReference = i === 0 || bp === 500 || bp === 1000 || bp === 3000 || bp === 50;
                return (
                  <div key={bp} className="flex items-center justify-between text-xs">
                    <div className={`w-32 rounded-sm ${isReference ? 'h-1.5 bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'h-0.5 bg-emerald-500/70'}`} />
                    <span className={`font-mono ${isReference ? 'text-emerald-300 font-bold' : 'text-slate-400'}`}>
                      {bp} {activeLadder.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Lịch sử phân tích Gel đã lưu */}
      {savedGels.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Kết quả điện di Gel / Blot đã lưu ({savedGels.length})</h3>
          <div className="space-y-2">
            {savedGels.map(g => (
              <div key={g.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <strong className="text-slate-900 mr-2">{g.title}</strong>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold mr-2">{g.ladder}</span>
                  <span className="text-slate-600">{g.summary}</span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'gel_analyses', g.id))} className="text-slate-400 hover:text-rose-600">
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

/* ==================== TRẠM PHA CHẾ DUNG DỊCH ĐỆM & MÔI TRƯỜNG (MEDIUM / BUFFER STUDIO) ==================== */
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
      {/* Header & Công thức mẫu */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FlaskConical className="text-emerald-600" /> Trạm pha chế Dung dịch Đệm & Môi trường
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

      {/* Không gian 2 cột: Bảng tổng hợp & Bình pha (Trái/Trên) + Danh sách thành phần chi tiết */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Cột trái (2/3): Thiết lập thể tích đích & Danh sách thành phần */}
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

        {/* Cột phải (1/3): Bảng định mức & Bình pha chế trực quan */}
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
          <h3 className="font-bold text-sm text-slate-900 mb-3">Sổ tay công thức đệm & môi trường đã lưu ({savedRecipes.length})</h3>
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
  const colorThemes = [
    { name: 'Xanh ngọc', dot: 'bg-emerald-500', card: 'bg-emerald-50/90 border-emerald-300 text-emerald-950' },
    { name: 'Xanh dương', dot: 'bg-sky-500', card: 'bg-sky-50/90 border-sky-300 text-sky-950' },
    { name: 'Hổ phách', dot: 'bg-amber-500', card: 'bg-amber-50/90 border-amber-300 text-amber-950' },
    { name: 'Hồng đỏ', dot: 'bg-rose-500', card: 'bg-rose-50/90 border-rose-300 text-rose-950' },
    { name: 'Tím than', dot: 'bg-indigo-500', card: 'bg-indigo-50/90 border-indigo-300 text-indigo-950' },
    { name: 'Xanh cổ vịt', dot: 'bg-teal-500', card: 'bg-teal-50/90 border-teal-300 text-teal-950' },
  ];

  const [sessionTitle, setSessionTitle] = useState('Phiên đếm mẫu #01');
  const [counters, setCounters] = useState([
    { id: 1, name: 'Nhóm mẫu A', count: 0, themeIdx: 0 },
    { id: 2, name: 'Nhóm mẫu B', count: 0, themeIdx: 1 },
    { id: 3, name: 'Nhóm mẫu C', count: 0, themeIdx: 2 },
  ]);
  const [history, setHistory] = useState([]);
  const [targetLimit, setTargetLimit] = useState(0); // 0 = không giới hạn
  const [isEditing, setIsEditing] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [savedSessions, setSavedSessions] = useState([]);

  useEffect(() => {
    if (!user) { setSavedSessions([]); return; }
    const q = query(collection(db, 'multi_counters'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setSavedSessions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const totalCount = counters.reduce((sum, c) => sum + c.count, 0);

  const incrementCounter = (id) => {
    if (targetLimit > 0 && totalCount >= targetLimit) return;
    const nextTotal = totalCount + 1;
    if (targetLimit > 0 && nextTotal === targetLimit) {
      try { new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play(); } catch (e) {}
    }
    setCounters(prev => prev.map(c => c.id === id ? { ...c, count: c.count + 1 } : c));
    setHistory(prev => [...prev, id]);
  };

  const decrementCounter = (e, id) => {
    e.stopPropagation();
    setCounters(prev => prev.map(c => c.id === id ? { ...c, count: Math.max(0, c.count - 1) } : c));
  };

  const undoLast = () => {
    if (history.length === 0) return;
    const lastId = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setCounters(prev => prev.map(c => c.id === lastId ? { ...c, count: Math.max(0, c.count - 1) } : c));
  };

  const resetCounts = () => {
    setCounters(prev => prev.map(c => ({ ...c, count: 0 })));
    setHistory([]);
  };

  // Bắt phím số 1 - 9 trên bàn phím
  useEffect(() => {
    if (isEditing) return;
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const idx = parseInt(e.key) - 1;
      if (idx >= 0 && idx < counters.length) {
        incrementCounter(counters[idx].id);
      }
      if (e.key === 'Backspace' || e.key === 'z') undoLast();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const applyPreset = (type) => {
    setHistory([]);
    if (type === 'gram') {
      setSessionTitle('Phân loại vi khuẩn nhuộm Gram');
      setCounters([
        { id: 1, name: 'Cầu khuẩn Gram (+)', count: 0, themeIdx: 4 },
        { id: 2, name: 'Trực khuẩn Gram (-)', count: 0, themeIdx: 3 },
        { id: 3, name: 'Cầu khuẩn Gram (-)', count: 0, themeIdx: 2 },
        { id: 4, name: 'Trực khuẩn Gram (+)', count: 0, themeIdx: 0 },
      ]);
    } else if (type === 'morphology') {
      setSessionTitle('Đếm hình thái khuẩn lạc');
      setCounters([
        { id: 1, name: 'Khuẩn lạc tròn trơn (S)', count: 0, themeIdx: 0 },
        { id: 2, name: 'Khuẩn lạc nhăn nheo (R)', count: 0, themeIdx: 2 },
        { id: 3, name: 'Nấm men / Nấm mốc', count: 0, themeIdx: 1 },
      ]);
    } else {
      setSessionTitle('Phiên đếm mẫu #01');
      setCounters([
        { id: 1, name: 'Nhóm mẫu A', count: 0, themeIdx: 0 },
        { id: 2, name: 'Nhóm mẫu B', count: 0, themeIdx: 1 },
        { id: 3, name: 'Nhóm mẫu C', count: 0, themeIdx: 2 },
      ]);
    }
  };

  const addChannel = () => {
    if (counters.length >= 9) return alert('Tối đa 9 kênh đếm tương ứng phím tắt 1–9.');
    setCounters([
      ...counters,
      { id: Date.now(), name: `Kênh đếm ${counters.length + 1}`, count: 0, themeIdx: counters.length % colorThemes.length }
    ]);
  };

  const removeChannel = (id) => {
    if (counters.length <= 1) return;
    setCounters(counters.filter(c => c.id !== id));
  };

  const saveSessionToCloud = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu phiên đếm lên Cloud!');
    const breakdown = counters.map(c => `${c.name}: ${c.count} (${totalCount > 0 ? ((c.count / totalCount) * 100).toFixed(1) : 0}%)`).join(' | ');
    await addDoc(collection(db, 'multi_counters'), {
      uid: user.uid,
      title: sessionTitle,
      total: totalCount,
      breakdown,
      createdAt: serverTimestamp()
    });
    alert(`Đã lưu phiên "${sessionTitle}" lên Cloud!`);
  };

  const exportCsv = () => {
    const header = 'Ten kenh dem,So luong,Ty le (%)\n';
    const rows = counters.map(c => {
      const pct = totalCount > 0 ? ((c.count / totalCount) * 100).toFixed(2) : '0.00';
      return `"${c.name}",${c.count},${pct}`;
    }).join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sessionTitle.replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  const progressPct = targetLimit > 0 ? Math.min(100, Math.round((totalCount / targetLimit) * 100)) : 0;

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Hash className="text-emerald-600" /> Bộ đếm đa kênh thời gian thực
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Đếm song song nhiều nhóm đối tượng bằng phím tắt [1–9], tự động tính tỷ lệ % và lưu kết quả.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button onClick={() => applyPreset('default')} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700">
            Mẫu A/B/C
          </button>
          <button onClick={() => applyPreset('gram')} className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 font-semibold text-emerald-700">
            Nhuộm Gram
          </button>
          <button onClick={() => applyPreset('morphology')} className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 font-semibold text-teal-700">
            Hình thái khuẩn lạc
          </button>
        </div>
      </div>

      {/* Không gian 2 cột (Hoặc mở rộng toàn chiều ngang khi bật Focus Mode) */}
      <div className={`grid grid-cols-1 ${focusMode ? '' : 'lg:grid-cols-3'} gap-5`}>
        {/* Cột trái: Các thẻ đếm tương tác */}
        <div className={`${focusMode ? '' : 'lg:col-span-2'} bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4`}>
          {/* Thanh điều khiển phiên đếm */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <input
              value={sessionTitle}
              onChange={e => setSessionTitle(e.target.value)}
              className="font-bold text-base text-slate-900 outline-none border-b border-transparent focus:border-emerald-500"
            />
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                onClick={() => setFocusMode(!focusMode)}
                className={`px-3 py-1.5 rounded-xl font-semibold border transition ${
                  focusMode ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {focusMode ? 'Thoát tập trung' : 'Chế độ tập trung'}
              </button>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`px-3 py-1.5 rounded-xl font-semibold border transition ${
                  isEditing ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isEditing ? '✓ Xong chỉnh sửa' : 'Tùy chỉnh kênh'}
              </button>
              {history.length > 0 && !isEditing && (
                <button onClick={undoLast} className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold">
                  Hoàn tác
                </button>
              )}
              <button onClick={resetCounts} className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-semibold flex items-center gap-1">
                <RotateCcw size={12} /> Đặt lại 0
              </button>
            </div>
          </div>

          {/* Chế độ chỉnh sửa danh sách kênh đếm trực tiếp */}
          {isEditing ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">Đổi tên kênh, chọn màu nhận diện, sửa trực tiếp số lượng hoặc thêm/bớt kênh đếm (tối đa 9 kênh):</p>
              {counters.map((c, idx) => (
                <div key={c.id} className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="flex gap-1 shrink-0">
                    {colorThemes.map((th, tIdx) => (
                      <button
                        key={tIdx}
                        onClick={() => setCounters(counters.map(item => item.id === c.id ? { ...item, themeIdx: tIdx } : item))}
                        className={`w-5 h-5 rounded-full ${th.dot} ${c.themeIdx === tIdx ? 'ring-2 ring-offset-1 ring-slate-900' : 'opacity-50'}`}
                      />
                    ))}
                  </div>
                  <input
                    value={c.name}
                    onChange={e => setCounters(counters.map(item => item.id === c.id ? { ...item, name: e.target.value } : item))}
                    className="flex-1 min-w-[140px] p-1.5 border rounded-lg bg-white text-xs font-semibold"
                  />
                  <input
                    type="number"
                    min="0"
                    value={c.count}
                    onChange={e => setCounters(counters.map(item => item.id === c.id ? { ...item, count: Math.max(0, parseInt(e.target.value) || 0) } : item))}
                    className="w-20 p-1.5 border rounded-lg bg-white text-xs font-bold text-center"
                  />
                  {counters.length > 1 && (
                    <button onClick={() => removeChannel(c.id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}

              {counters.length < 9 && (
                <button
                  onClick={addChannel}
                  className="w-full py-2.5 border-2 border-dashed border-slate-300 hover:border-emerald-400 rounded-xl text-xs font-bold text-slate-600 hover:text-emerald-700 transition"
                >
                  + Thêm kênh đếm mới
                </button>
              )}
            </div>
          ) : (
            /* Lưới các nút bấm đếm cỡ lớn */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {counters.map((c, idx) => {
                const theme = colorThemes[c.themeIdx % colorThemes.length];
                const pct = totalCount > 0 ? ((c.count / totalCount) * 100).toFixed(1) : '0.0';
                return (
                  <div
                    key={c.id}
                    onClick={() => incrementCounter(c.id)}
                    className={`p-5 rounded-2xl border-2 cursor-pointer select-none active:scale-[0.98] transition flex flex-col justify-between min-h-[135px] ${theme.card}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-mono font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-sm">{c.name}</span>
                      </div>
                      <button
                        onClick={(e) => decrementCounter(e, c.id)}
                        title="Giảm 1 đơn vị"
                        className="w-7 h-7 rounded-lg bg-white/80 hover:bg-white border border-slate-200 text-slate-700 font-bold flex items-center justify-center shadow-sm"
                      >
                        −
                      </button>
                    </div>

                    <div className="flex items-baseline justify-between mt-4">
                      <span className="text-4xl font-extrabold tracking-tight">{c.count}</span>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white/75">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Cột phải: Thống kê tỷ lệ, Mốc giới hạn & Xuất dữ liệu */}
        {!focusMode && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl shadow-sm space-y-3">
              <span className="text-xs uppercase tracking-wider font-bold opacity-85">Tổng số đã đếm</span>
              <div className="text-4xl font-extrabold">
                {totalCount} {targetLimit > 0 && <span className="text-base font-normal opacity-80">/ {targetLimit}</span>}
              </div>

              {targetLimit > 0 && (
                <div className="space-y-1">
                  <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white transition-all duration-300" style={{ width: `${progressPct}%` }} />
                  </div>
                  <p className="text-[11px] opacity-90">{totalCount >= targetLimit ? '✓ Đã đạt mốc giới hạn!' : `Đạt ${progressPct}% mục tiêu`}</p>
                </div>
              )}

              <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs">
                <span className="opacity-85">Mốc dừng tự động:</span>
                <select
                  value={targetLimit}
                  onChange={e => setTargetLimit(Number(e.target.value))}
                  className="bg-white/20 text-white font-bold px-2 py-1 rounded-lg outline-none"
                >
                  <option value={0} className="text-slate-900">Không giới hạn</option>
                  <option value={50} className="text-slate-900">50 mẫu</option>
                  <option value={100} className="text-slate-900">100 mẫu</option>
                  <option value={200} className="text-slate-900">200 mẫu</option>
                  <option value={500} className="text-slate-900">500 mẫu</option>
                </select>
              </div>
            </div>

            {/* Bảng phân bố tỷ lệ */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Phân bố tỷ lệ từng kênh</h3>
              {counters.map(c => {
                const theme = colorThemes[c.themeIdx % colorThemes.length];
                const pct = totalCount > 0 ? ((c.count / totalCount) * 100).toFixed(1) : '0.0';
                return (
                  <div key={c.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-none">
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${theme.dot}`} />
                      <span className="font-semibold text-slate-700 truncate">{c.name}</span>
                    </div>
                    <span className="font-mono shrink-0">
                      <strong className="text-slate-900 mr-1.5">{c.count}</strong>
                      <span className="text-emerald-700 font-bold">({pct}%)</span>
                    </span>
                  </div>
                );
              })}

              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={saveSessionToCloud}
                  disabled={totalCount === 0}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} /> Lưu phiên đếm lên Cloud
                </button>
                <button
                  onClick={exportCsv}
                  disabled={totalCount === 0}
                  className="w-full py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-40 rounded-xl text-xs font-bold"
                >
                  Xuất kết quả Excel (.CSV)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Lịch sử các phiên đếm đã lưu */}
      {savedSessions.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Lịch sử phiên đếm đã lưu ({savedSessions.length})</h3>
          <div className="space-y-2">
            {savedSessions.map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <strong className="text-slate-900 mr-2">{s.title}</strong>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold mr-2">Tổng: {s.total}</span>
                  <span className="text-slate-600">{s.breakdown}</span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'multi_counters', s.id))} className="text-slate-400 hover:text-rose-600">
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

/* ==================== TRẠM NUÔI CẤY TẾ BÀO & TÍNH CẤY CHUYỀN (CELL CULTURE STUDIO) ==================== */
function CellCultureWorkspace({ user }) {
  const cellPresets = {
    HEK293T: { name: 'HEK293T', type: 'adherent', doubling: 20, maxConfluencyDensity: 1.5e5, maxSuspDensity: 3e6, maxPassage: 30, medium: 'DMEM + 10% FBS', antibiotics: 'Pen/Strep (1%)', incubator: '37°C, 5% CO₂' },
    HeLa: { name: 'HeLa', type: 'adherent', doubling: 24, maxConfluencyDensity: 1.2e5, maxSuspDensity: 2e6, maxPassage: 35, medium: 'DMEM + 10% FBS', antibiotics: 'Pen/Strep (1%)', incubator: '37°C, 5% CO₂' },
    'CHO-K1': { name: 'CHO-K1', type: 'adherent', doubling: 18, maxConfluencyDensity: 1.8e5, maxSuspDensity: 4e6, maxPassage: 40, medium: 'F-12K + 10% FBS', antibiotics: 'Pen/Strep (1%)', incubator: '37°C, 5% CO₂' },
    A549: { name: 'A549', type: 'adherent', doubling: 22, maxConfluencyDensity: 1.1e5, maxSuspDensity: 2e6, maxPassage: 30, medium: 'F-12K / DMEM + 10% FBS', antibiotics: 'Pen/Strep (1%)', incubator: '37°C, 5% CO₂' },
    'MCF-7': { name: 'MCF-7', type: 'adherent', doubling: 29, maxConfluencyDensity: 1.3e5, maxSuspDensity: 2e6, maxPassage: 25, medium: 'EMEM + 10% FBS + Insulin', antibiotics: 'Pen/Strep (1%)', incubator: '37°C, 5% CO₂' },
    'Jurkat E6-1': { name: 'Jurkat E6-1', type: 'suspension', doubling: 26, maxConfluencyDensity: 1e5, maxSuspDensity: 2.5e6, maxPassage: 30, medium: 'RPMI-1640 + 10% FBS', antibiotics: 'Pen/Strep (1%)', incubator: '37°C, 5% CO₂' },
    'THP-1': { name: 'THP-1', type: 'suspension', doubling: 35, maxConfluencyDensity: 1e5, maxSuspDensity: 1.5e6, maxPassage: 25, medium: 'RPMI-1640 + 10% FBS + 0.05mM β-ME', antibiotics: 'Pen/Strep (1%)', incubator: '37°C, 5% CO₂' },
  };

  const vesselSpecs = [
    { id: 'T25', name: 'Bình T25 (25 cm²)', area: 25, vol: 5 },
    { id: 'T75', name: 'Bình T75 (75 cm²)', area: 75, vol: 12 },
    { id: 'T175', name: 'Bình T175 (175 cm²)', area: 175, vol: 25 },
    { id: '6well', name: 'Đĩa 6 giếng (9.5 cm²/giếng)', area: 9.5, vol: 2 },
    { id: '24well', name: 'Đĩa 24 giếng (1.9 cm²/giếng)', area: 1.9, vol: 0.5 },
    { id: '96well', name: 'Đĩa 96 giếng (0.32 cm²/giếng)', area: 0.32, vol: 0.1 },
  ];

  // 1. Hồ sơ dòng tế bào
  const [selectedPreset, setSelectedPreset] = useState('HEK293T');
  const [cellName, setCellName] = useState('HEK293T');
  const [cultureType, setCultureType] = useState('adherent'); // 'adherent' | 'suspension'
  const [doublingTime, setDoublingTime] = useState(20);
  const [maxDensity, setMaxDensity] = useState(150000); // cells/cm2 (adherent) hoặc cells/mL (suspension)
  const [maxPassage, setMaxPassage] = useState(30);
  const [currentPassage, setCurrentPassage] = useState(4);
  const [profileNotes, setProfileNotes] = useState('Kiểm tra Mycoplasma định kỳ mỗi 2 tuần. Tách trước khi quá 90% độ phủ.');

  // 2. Dự báo tăng trưởng & Hẹn giờ cấy chuyền
  const [currentConf, setCurrentConf] = useState(45); // % độ phủ hiện tại (hoặc % mật độ tối đa)
  const [targetConf, setTargetConf] = useState(85); // % mục tiêu cần tách
  const [splitTimerSec, setSplitTimerSec] = useState(0);
  const [splitTimerRunning, setSplitTimerRunning] = useState(false);

  // 3. Bộ tính cấy chuyền (Splitting Calculator)
  const [harvestConc, setHarvestConc] = useState('1.2e6'); // cells/mL
  const [harvestVol, setHarvestVol] = useState('5'); // mL
  const [vesselId, setVesselId] = useState('T75');
  const [vesselCount, setVesselCount] = useState(2);
  const [splitRatio, setSplitRatio] = useState(5); // 1 : splitRatio

  // 4. Nhật ký đời cấy chuyền (Passages)
  const [seedDate, setSeedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [medium, setMedium] = useState('DMEM + 10% FBS');
  const [antibiotics, setAntibiotics] = useState('Pen/Strep (1%)');
  const [incubator, setIncubator] = useState('37°C, 5% CO₂');
  const [passages, setPassages] = useState([]);

  useEffect(() => {
    if (!user) { setPassages([]); return; }
    const q = query(collection(db, 'cell_passages'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setPassages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  useEffect(() => {
    if (!splitTimerRunning || splitTimerSec <= 0) return;
    const iv = setInterval(() => {
      setSplitTimerSec(prev => {
        if (prev <= 1) {
          setSplitTimerRunning(false);
          try { new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play(); } catch (e) {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [splitTimerRunning, splitTimerSec]);

  const applyPreset = (key) => {
    setSelectedPreset(key);
    const p = cellPresets[key];
    if (!p) return;
    setCellName(p.name);
    setCultureType(p.type);
    setDoublingTime(p.doubling);
    setMaxDensity(p.type === 'adherent' ? p.maxConfluencyDensity : p.maxSuspDensity);
    setMaxPassage(p.maxPassage);
    setMedium(p.medium);
    setAntibiotics(p.antibiotics);
    setIncubator(p.incubator);
  };

  // Tính thời gian dự kiến đạt mục tiêu cấy chuyền: t = Td * log2(Target / Current)
  const hoursToTarget = (currentConf > 0 && targetConf > currentConf && doublingTime > 0)
    ? doublingTime * Math.log2(targetConf / currentConf)
    : 0;

  const estimatedSplitDate = new Date(Date.now() + hoursToTarget * 3600 * 1000);

  // Tính toán thao tác hút dịch cấy chuyền (Bước 1 -> Bước 2 -> Bước 3)
  const activeVessel = vesselSpecs.find(v => v.id === vesselId) || vesselSpecs[1];
  const concNum = parseFloat(harvestConc) || 0;
  const volNum = parseFloat(harvestVol) || 0;
  const totalHarvestCells = concNum * volNum;

  // Số tế bào gieo vào mỗi bình mới dựa trên tỷ lệ chia (1:n từ mật độ 100% độ phủ)
  const targetCellsPerVessel = cultureType === 'adherent'
    ? (activeVessel.area * maxDensity) / (parseFloat(splitRatio) || 1)
    : (activeVessel.vol * maxDensity) / (parseFloat(splitRatio) || 1);

  const cellVolPerVesselMl = concNum > 0 ? targetCellsPerVessel / concNum : 0;
  const mediaVolPerVesselMl = Math.max(0, activeVessel.vol - cellVolPerVesselMl);
  const totalCellVolNeeded = cellVolPerVesselMl * (Number(vesselCount) || 1);
  const isEnoughCells = totalCellVolNeeded <= volNum;

  const startCountdownToSplit = () => {
    const sec = Math.max(60, Math.round(hoursToTarget * 3600));
    setSplitTimerSec(sec);
    setSplitTimerRunning(true);
  };

  const formatCountdown = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const logNewPassage = async () => {
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu nhật ký đời cấy chuyền lên Cloud!');
    await addDoc(collection(db, 'cell_passages'), {
      uid: user.uid,
      cellName,
      passage: `P${currentPassage}`,
      seedDate,
      vessel: `${vesselCount} × ${activeVessel.id} (1:${splitRatio})`,
      medium,
      antibiotics,
      incubator,
      createdAt: serverTimestamp()
    });
    setCurrentPassage(prev => Number(prev) + 1);
    alert(`Đã ghi nhận đời P${currentPassage} cho dòng ${cellName}!`);
  };

  // Vẽ đường cong tăng trưởng SVG
  const curvePoints = Array.from({ length: 11 }).map((_, i) => {
    const tFrac = i / 10;
    const h = tFrac * Math.max(24, hoursToTarget * 1.25);
    const yVal = Math.min(100, currentConf * Math.pow(2, h / (doublingTime || 20)));
    const xSvg = 20 + tFrac * 260;
    const ySvg = 110 - (yVal / 100) * 90;
    return `${xSvg},${ySvg}`;
  }).join(' ');

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sprout className="text-emerald-600" /> Trạm quản lý nuôi cấy tế bào & Cấy chuyền
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Dự báo độ phủ tăng trưởng, tính thể tích hút dịch cấy chuyền và lưu lịch sử đời Passage.</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 font-semibold mr-1">Dòng chuẩn:</span>
          {Object.keys(cellPresets).map(k => (
            <button
              key={k}
              onClick={() => applyPreset(k)}
              className={`px-2.5 py-1.5 rounded-xl font-bold border transition ${
                selectedPreset === k ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* HÀNG 1: Hồ sơ dòng tế bào (Trái) + Dự báo tăng trưởng & Hẹn giờ tách (Phải) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: Hồ sơ dòng tế bào */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">1. Hồ sơ dòng tế bào</h3>
            <div className="flex bg-slate-100 p-0.5 rounded-xl text-xs font-bold">
              <button
                onClick={() => { setCultureType('adherent'); setMaxDensity(150000); }}
                className={`px-3 py-1 rounded-lg transition ${cultureType === 'adherent' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
              >
                Bám dính (Adherent)
              </button>
              <button
                onClick={() => { setCultureType('suspension'); setMaxDensity(2500000); }}
                className={`px-3 py-1 rounded-lg transition ${cultureType === 'suspension' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
              >
                Huyền phù (Suspension)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Tên dòng tế bào</label>
              <input value={cellName} onChange={e => setCellName(e.target.value)} className="w-full p-2 border rounded-xl font-bold text-slate-900" />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Đời hiện tại / Tối đa</label>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-emerald-700">P</span>
                <input type="number" value={currentPassage} onChange={e => setCurrentPassage(e.target.value)} className="w-16 p-2 border rounded-xl font-bold text-center" />
                <span className="text-slate-400">/</span>
                <input type="number" value={maxPassage} onChange={e => setMaxPassage(e.target.value)} className="w-16 p-2 border rounded-xl font-bold text-center text-slate-600" />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">Thời gian nhân đôi (giờ)</label>
              <input type="number" step="0.5" value={doublingTime} onChange={e => setDoublingTime(Number(e.target.value))} className="w-full p-2 border rounded-xl font-bold" />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                {cultureType === 'adherent' ? 'Mật độ 100% phủ (tb/cm²)' : 'Mật độ tối đa (tb/mL)'}
              </label>
              <input type="number" value={maxDensity} onChange={e => setMaxDensity(Number(e.target.value))} className="w-full p-2 border rounded-xl font-mono font-bold" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Lưu ý nuôi cấy & Kiểm soát tạp nhiễm</label>
            <input value={profileNotes} onChange={e => setProfileNotes(e.target.value)} className="w-full p-2 border rounded-xl text-xs text-slate-700 bg-slate-50" />
          </div>
        </div>

        {/* Card 2: Biểu đồ dự báo tăng trưởng & Hẹn giờ tách bình */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">2. Dự báo tăng trưởng & Hẹn giờ cấy chuyền</h3>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              {hoursToTarget > 0 ? `Còn ~${hoursToTarget.toFixed(1)} giờ nữa tách` : 'Đã đạt ngưỡng tách!'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span className="text-slate-600">Độ phủ hiện tại:</span>
                <strong className="text-emerald-700">{currentConf}%</strong>
              </div>
              <input type="range" min="5" max="100" value={currentConf} onChange={e => setCurrentConf(Number(e.target.value))} className="w-full accent-emerald-600" />
            </div>
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span className="text-slate-600">Ngưỡng tách mục tiêu:</span>
                <strong className="text-amber-700">{targetConf}%</strong>
              </div>
              <input type="range" min="50" max="100" value={targetConf} onChange={e => setTargetConf(Number(e.target.value))} className="w-full accent-amber-500" />
            </div>
          </div>

          {/* Biểu đồ SVG đường cong tăng trưởng */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-2">
            <svg viewBox="0 0 300 125" className="w-full h-28 overflow-visible">
              <line x1="20" y1="20" x2="280" y2="20" stroke="#f59e0b" strokeDasharray="4 4" strokeWidth="1" />
              <text x="24" y="16" fontSize="8" fill="#b45309" fontWeight="bold">Ngưỡng mục tiêu ({targetConf}%)</text>
              <line x1="20" y1="110" x2="280" y2="110" stroke="#cbd5e1" strokeWidth="1" />
              <polyline fill="none" stroke="#059669" strokeWidth="2.5" points={curvePoints} />
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="text-xs text-slate-600">
              Dự kiến đạt {targetConf}% lúc:{' '}
              <strong className="text-slate-900">
                {estimatedSplitDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ngày {estimatedSplitDate.getDate()}/{estimatedSplitDate.getMonth() + 1}
              </strong>
            </div>

            {splitTimerRunning ? (
              <button
                onClick={() => setSplitTimerRunning(false)}
                className="px-3 py-1.5 bg-amber-500 text-white rounded-xl text-xs font-mono font-bold animate-pulse"
              >
                Đang đếm: {formatCountdown(splitTimerSec)} (Dừng)
              </button>
            ) : (
              <button
                onClick={startCountdownToSplit}
                disabled={hoursToTarget <= 0}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold"
              >
                Bật đếm ngược tách bình
              </button>
            )}
          </div>
        </div>
      </div>

      {/* HÀNG 2: Bộ tính cấy chuyền 3 bước (Trái) + Nhật ký đời Passage (Phải) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Cột trái (2/3): Bộ tính thể tích hút dịch cấy chuyền */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900">3. Bộ tính thể tích cấy chuyền (Splitting Calculator)</h3>

          {/* Bước 1 */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
            <span className="font-bold text-slate-800 block">Bước 1: Dịch tế bào đã thu hoạch</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 items-end">
              <div>
                <label className="block text-slate-500 mb-1">Mật độ (tế bào/mL)</label>
                <input value={harvestConc} onChange={e => setHarvestConc(e.target.value)} className="w-full p-2 border rounded-lg bg-white font-mono font-bold" placeholder="1.2e6" />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Thể tích hiện có (mL)</label>
                <input type="number" step="0.1" value={harvestVol} onChange={e => setHarvestVol(e.target.value)} className="w-full p-2 border rounded-lg bg-white font-bold" />
              </div>
              <div className="p-2 rounded-lg bg-white border border-slate-200">
                <span className="text-[10px] text-slate-400 block">Tổng số tế bào thu được:</span>
                <strong className="text-slate-900 font-mono">{totalHarvestCells > 0 ? totalHarvestCells.toExponential(2) : '0'} tb</strong>
              </div>
            </div>
          </div>

          {/* Bước 2 */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
            <span className="font-bold text-slate-800 block">Bước 2: Chọn bình nuôi mới & Tỷ lệ chia</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-slate-500 mb-1">Loại bình / đĩa nuôi</label>
                <select value={vesselId} onChange={e => setVesselId(e.target.value)} className="w-full p-2 border rounded-lg bg-white font-bold">
                  {vesselSpecs.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Số lượng bình mới</label>
                <input type="number" min="1" value={vesselCount} onChange={e => setVesselCount(Number(e.target.value))} className="w-full p-2 border rounded-lg bg-white font-bold text-center" />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Tỷ lệ chia (1 : n)</label>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold">1 :</span>
                  <input type="number" min="1" step="0.5" value={splitRatio} onChange={e => setSplitRatio(Number(e.target.value))} className="w-full p-2 border rounded-lg bg-white font-bold text-center" />
                </div>
              </div>
            </div>
          </div>

          {/* Bước 3: Kết quả thao tác pipet */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider opacity-90">Bước 3: Thao tác hút pipet cho mỗi bình {activeVessel.id}</span>
              {!isEnoughCells && totalHarvestCells > 0 && (
                <span className="text-[11px] bg-rose-500 text-white px-2 py-0.5 rounded font-bold">
                  ⚠ Thiếu dịch tế bào ({totalCellVolNeeded.toFixed(2)} mL &gt; {volNum} mL)
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-white/15">
                <span className="text-[11px] opacity-85 block">1. Hút dịch tế bào vào mỗi bình:</span>
                <strong className="text-2xl font-mono font-extrabold">
                  {cellVolPerVesselMl > 0 ? `${cellVolPerVesselMl.toFixed(2)} mL` : '0.00 mL'}
                </strong>
                <span className="text-[11px] block opacity-80">({Math.round(cellVolPerVesselMl * 1000)} µL/bình)</span>
              </div>
              <div className="p-3 rounded-xl bg-white/15">
                <span className="text-[11px] opacity-85 block">2. Bổ sung môi trường tươi:</span>
                <strong className="text-2xl font-mono font-extrabold">
                  {mediaVolPerVesselMl > 0 ? `${mediaVolPerVesselMl.toFixed(2)} mL` : '0.00 mL'}
                </strong>
                <span className="text-[11px] block opacity-80">Tổng thể tích bình: {activeVessel.vol} mL</span>
              </div>
            </div>
          </div>
        </div>

        {/* Cột phải (1/3): Ghi nhận đời Passage mới */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-sm text-slate-900">4. Ghi nhận đời cấy chuyền (P{currentPassage})</h3>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Ngày gieo tế bào</label>
            <input type="date" value={seedDate} onChange={e => setSeedDate(e.target.value)} className="w-full p-2 border rounded-xl font-semibold" />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Môi trường nuôi cấy</label>
            <input value={medium} onChange={e => setMedium(e.target.value)} className="w-full p-2 border rounded-xl" />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Kháng sinh bổ sung</label>
            <input value={antibiotics} onChange={e => setAntibiotics(e.target.value)} className="w-full p-2 border rounded-xl" />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Điều kiện tủ ấm</label>
            <input value={incubator} onChange={e => setIncubator(e.target.value)} className="w-full p-2 border rounded-xl" />
          </div>

          <button
            onClick={logNewPassage}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 mt-2"
          >
            <Plus size={14} /> Lưu đời P{currentPassage} lên Cloud
          </button>
        </div>
      </div>

      {/* Lịch sử các đời Passage đã lưu */}
      {passages.length > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 mb-3">Nhật ký các đời cấy chuyền đã lưu ({passages.length})</h3>
          <div className="space-y-2">
            {passages.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border bg-slate-50 text-xs">
                <div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold mr-2">{item.passage}</span>
                  <strong className="text-slate-900 mr-2">{item.cellName}</strong>
                  <span className="text-slate-500 mr-2">• {item.seedDate} • {item.vessel}</span>
                  <span className="text-slate-600">({item.medium}, {item.incubator})</span>
                </div>
                <button onClick={() => deleteDoc(doc(db, 'cell_passages', item.id))} className="text-slate-400 hover:text-rose-600">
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

  // Tính toán mật độ & độ sống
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

      {/* Không gian 2 cột: Sơ đồ buồng đếm bên trái + Thiết lập & Kết quả bên phải */}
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

        {/* Cột phải (1/3): Cấu hình buồng đếm, Pha loãng & Bảng kết quả */}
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
            <h3 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">2. Hệ số pha loãng & Thể tích</h3>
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

  // Thông số tính CFU/mL & Lưu Project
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
            <Camera className="text-blue-600" /> Đếm khuẩn lạc bằng AI & Tính CFU/mL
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

        {/* Bảng quy đổi CFU/mL & Lưu kết quả */}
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

/* ==================== TRẠM ĐO ĐẠC HÌNH THÁI & KÍCH THƯỚC MẪU VẬT (IMAGE MEASURER STUDIO) ==================== */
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

  // State ảnh & hiển thị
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
    setProjectTitle('Mẫu đo vòng vô khuẩn & chiều dài mầm (Demo)');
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
            <Ruler className="text-emerald-600" /> Trạm đo kích thước & Hình thái mẫu vật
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
          {/* Cột trái (7/12): Bảng vẽ tương tác & Chỉnh ảnh */}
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

            {/* Vùng ảnh & Lớp SVG vẽ vector */}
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

          {/* Cột phải (5/12): Hiệu chuẩn thước & Bảng kết quả đo */}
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

/* ==================== TRẠM TÍNH NỒNG ĐỘ MOL & KHỐI LƯỢNG CÂN (MOLARITY STUDIO) ==================== */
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
            <Scale className="text-emerald-600" /> Trạm tính Nồng độ Mol & Khối lượng pha chế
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

      {/* Không gian 2 cột: Nhập thông số (Trái) + Kết quả & Quy đổi đơn vị (Phải) */}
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
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ Mol mong muốn ($M$)</label>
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
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích dung dịch cần pha ($V$)</label>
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
                  <label className="block font-semibold text-slate-600 mb-1">Số mol chất tan ($n$)</label>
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
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích dung dịch ($V$)</label>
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
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ khối lượng ($c$)</label>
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

/* ==================== TRẠM PHA LOÃNG & DÃY PHA LOÃNG BẬC THANG (DILUTION STUDIO) ==================== */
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
            <Droplets className="text-emerald-600" /> Trạm tính Pha loãng & Dãy pha loãng bậc thang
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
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

      {/* Không gian 2 cột: Nhập thông số (Trái) + Kết quả & Sơ đồ ống nghiệm (Phải) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Cột trái (3/5): Thông số đầu vào */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          {mode === 'simple' && (
            <>
              <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">Thông số pha loãng từ dung dịch gốc</h3>
              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ dung dịch gốc ($C_1$)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={c1Val} onChange={e => setC1Val(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={c1Unit} onChange={e => setC1Unit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {allConcUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ mong muốn ($C_2$)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={c2Val} onChange={e => setC2Val(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={c2Unit} onChange={e => setC2Unit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {allConcUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích cuối cùng cần pha ($V_2$)</label>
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
                  <label className="block font-semibold text-slate-600 mb-1">Nồng độ dung dịch gốc ban đầu ($C_1$)</label>
                  <div className="flex items-center gap-2">
                    <input type="number" step="any" value={revC1Val} onChange={e => setRevC1Val(e.target.value)} className="flex-1 min-w-0 p-2.5 border rounded-xl text-sm font-bold" />
                    <select value={revC1Unit} onChange={e => setRevC1Unit(e.target.value)} className="shrink-0 p-2.5 border rounded-xl bg-slate-50 font-bold">
                      {allConcUnits.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thể tích dung dịch gốc đã lấy ($V_1$)</label>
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

        {/* Cột phải (2/5): Bảng kết quả & Minh họa ống nghiệm */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl shadow-sm space-y-3">
            <span className="text-xs uppercase tracking-wider font-bold opacity-85">Hướng dẫn thao tác pha chế</span>

            {mode === 'simple' && (
              isInvalidSimple ? (
                <div className="p-3 rounded-xl bg-rose-500/90 text-xs font-bold">
                  ⚠ Nồng độ đích ($C_2$) đang lớn hơn nồng độ gốc ($C_1$). Không thể pha loãng!
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-white/15">
                    <span className="text-[11px] opacity-85 block">1. Hút dung dịch gốc ($V_1$):</span>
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
                  <span className="text-[11px] opacity-85 block">Nồng độ sau khi pha loãng ($C_2$):</span>
                  <strong className="text-2xl font-mono font-extrabold">{fmt(revFinalC2)} {revC1Unit}</strong>
                </div>
                <div className="p-3 rounded-xl bg-white/15 text-xs flex justify-between">
                  <span className="opacity-85">Tổng thể tích thu được ($V_2$):</span>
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
                      <div className="w-6 h-12 mx-auto rounded-b-full border-2 border-slate-400 overflow-hidden flex flex-col justify-end bg-white">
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

  // 2. STATE BẤM GIỜ & GHI MỐC (STOPWATCH)
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [laps, setLaps] = useState([]);

  // 3. STATE BÁO THỨC THEO GIỜ THỰC (ALARMS)
  const [alarmTime, setAlarmTime] = useState('08:00');
  const [alarmNote, setAlarmNote] = useState('');
  const [alarms, setAlarms] = useState([]);

  const playAlert = (msg) => {
    if (soundEnabled) {
      try { new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play(); } catch (e) {}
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
      {/* Thanh điều hướng chế độ & Cài đặt */}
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

      {/* Bảng cài đặt âm thanh & nhắc nhở định kỳ */}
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

      {/* TAB 2: BẤM GIỜ THỂ THAO & GHI MỐC (STOPWATCH) */}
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
/* ==================== TRẠM ĐIỀU PHỐI & LẬP KẾ HOẠCH THÍ NGHIỆM (LAB SCHEDULER) ==================== */
function LabCalendarWorkspace({ user }) {
  const categories = {
    experiment: {
      label: 'Thí nghiệm đa pha',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      card: 'bg-emerald-50/90 border-emerald-300 text-emerald-950',
      dot: 'bg-emerald-500'
    },
    booking: {
      label: 'Đặt lịch thiết bị',
      badge: 'bg-sky-100 text-sky-800 border-sky-200',
      card: 'bg-sky-50/90 border-sky-300 text-sky-950',
      dot: 'bg-sky-500'
    },
    prep: {
      label: 'Chuẩn bị mẫu / Đệm',
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
      card: 'bg-amber-50/90 border-amber-300 text-amber-950',
      dot: 'bg-amber-500'
    },
    event: {
      label: 'Họp nhóm / Seminar',
      badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      card: 'bg-indigo-50/90 border-indigo-300 text-indigo-950',
      dot: 'bg-indigo-500'
    }
  };

  const [viewMode, setViewMode] = useState('week'); // 'week' | 'month' | 'table' | 'flow'
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [events, setEvents] = useState([]);
  const [showComposer, setShowComposer] = useState(false);

  // Form tạo lịch trình mới
  const [category, setCategory] = useState('experiment');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('08:30');
  const [endTime, setEndTime] = useState('10:30');
  const [repeatRule, setRepeatRule] = useState('none'); // 'none' | 'daily' | 'weekly'
  const [phases, setPhases] = useState([
    { id: 1, name: 'Chuẩn bị & Nạp mẫu (Setup)', hours: 1, kind: 'hands-on' },
    { id: 2, name: 'Ủ nhiệt / Nuôi cấy (Incubation)', hours: 4, kind: 'incubation' },
    { id: 3, name: 'Đọc & Phân tích kết quả (Analysis)', hours: 1, kind: 'hands-on' },
  ]);

  useEffect(() => {
    if (!user) { setEvents([]); return; }
    const q = query(collection(db, 'lab_events_v2'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, [user]);

  const toIsoDate = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const todayStr = toIsoDate(new Date());

  // Tính 7 ngày trong tuần hiện tại (Thứ 2 -> Chủ nhật)
  const getWeekDays = (baseDate) => {
    const d = new Date(baseDate);
    const day = d.getDay();
    const diffToMon = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diffToMon));
    return Array.from({ length: 7 }).map((_, i) => {
      const item = new Date(monday);
      item.setDate(monday.getDate() + i);
      return item;
    });
  };

  // Tính lưới các ngày trong tháng
  const getMonthCells = (baseDate) => {
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Thứ 2 = 0
    const startCell = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 35 }).map((_, i) => {
      const d = new Date(startCell);
      d.setDate(startCell.getDate() + i);
      return d;
    });
  };

  const weekDays = getWeekDays(anchorDate);
  const monthCells = getMonthCells(anchorDate);
  const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

  const shiftRange = (dir) => {
    const next = new Date(anchorDate);
    if (viewMode === 'month') {
      next.setMonth(next.getMonth() + dir);
    } else {
      next.setDate(next.getDate() + dir * 7);
    }
    setAnchorDate(next);
  };

  const totalPhaseHours = phases.reduce((s, p) => s + (parseFloat(p.hours) || 0), 0);

  const openQuickCreate = (dateStr) => {
    setStartDate(dateStr);
    setShowComposer(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!user) return alert('Hãy đăng nhập Google ở thanh bên trái để lưu lịch thí nghiệm lên Cloud!');
    if (!title.trim()) return alert('Vui lòng nhập tiêu đề công việc / thí nghiệm.');

    await addDoc(collection(db, 'lab_events_v2'), {
      uid: user.uid,
      category,
      title: title.trim(),
      notes: notes.trim(),
      startDate,
      startTime,
      endTime,
      repeatRule,
      phases: category === 'experiment' ? phases.filter(p => p.name.trim()) : [],
      done: false,
      createdAt: serverTimestamp()
    });

    setTitle('');
    setNotes('');
    setShowComposer(false);
  };

  const exportIcsFile = (ev) => {
    const cleanDate = (ev.startDate || todayStr).replace(/-/g, '');
    const startClean = (ev.startTime || '08:00').replace(':', '') + '00';
    const endClean = (ev.endTime || '10:00').replace(':', '') + '00';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ZoLab//Lab Scheduler//VI',
      'BEGIN:VEVENT',
      `DTSTART:${cleanDate}T${startClean}`,
      `DTEND:${cleanDate}T${endClean}`,
      `SUMMARY:[ZoLab] ${ev.title}`,
      `DESCRIPTION:${ev.notes || categories[ev.category]?.label || ''}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.title.replace(/\s+/g, '_')}.ics`;
    a.click();
  };

  const sortedEvents = [...events].sort((a, b) =>
    `${a.startDate} ${a.startTime}`.localeCompare(`${b.startDate} ${b.startTime}`)
  );

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Thanh điều hướng chính */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays className="text-emerald-600" /> Điều phối & Lịch trình thí nghiệm
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Quản lý lịch chạy mẫu đa pha, đặt lịch thiết bị phòng lab và đồng bộ lịch cá nhân.</p>
        </div>

        <button
          onClick={() => setShowComposer(!showComposer)}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-sm transition"
        >
          <Plus size={15} /> {showComposer ? 'Đóng biểu mẫu' : 'Lên lịch mới'}
        </button>
      </div>

      {/* Khung tạo lịch trình / Thí nghiệm đa pha */}
      {showComposer && (
        <form onSubmit={handleSaveEvent} className="bg-white p-6 rounded-2xl border-2 border-emerald-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(categories).map(([key, val]) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => setCategory(key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    category === key ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {val.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setShowComposer(false)} className="text-xs text-slate-400 hover:text-slate-700">
              Hủy bỏ
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tên công việc / Thí nghiệm</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="VD: Chạy Real-time RT-PCR 24 mẫu hoặc Đặt máy ly tâm lạnh..."
                  className="w-full p-2.5 border rounded-xl text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Ghi chú địa điểm / Mã mẫu / Thiết bị</label>
                <textarea
                  rows="2"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Phòng SHPT, chuẩn bị sẵn primer và master mix..."
                  className="w-full p-2.5 border rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Ngày bắt đầu</label>
                  <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border rounded-xl font-semibold" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Giờ bắt đầu</label>
                  <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full p-2 border rounded-xl font-semibold" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Giờ kết thúc</label>
                  <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full p-2 border rounded-xl font-semibold" />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="font-semibold text-slate-600">Lặp lại định kỳ:</span>
                <select value={repeatRule} onChange={e => setRepeatRule(e.target.value)} className="p-2 border rounded-xl bg-slate-50 font-semibold">
                  <option value="none">Không lặp lại</option>
                  <option value="daily">Hàng ngày (theo dõi mẫu)</option>
                  <option value="weekly">Hàng tuần</option>
                </select>
              </div>
            </div>

            {/* Cột phải biểu mẫu: Chuỗi pha thao tác nếu chọn Thí nghiệm đa pha */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              {category === 'experiment' ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Chuỗi các pha thực hiện (Phases)</span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-lg">
                      Tổng: {totalPhaseHours} giờ
                    </span>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {phases.map((p, idx) => (
                      <div key={p.id} className="flex items-center gap-1.5 bg-white p-2 rounded-xl border border-slate-200 text-xs">
                        <span className="w-5 h-5 rounded bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[10px]">
                          {idx + 1}
                        </span>
                        <input
                          value={p.name}
                          onChange={e => setPhases(phases.map(item => item.id === p.id ? { ...item, name: e.target.value } : item))}
                          placeholder="Tên pha..."
                          className="flex-1 min-w-0 p-1 outline-none font-medium"
                        />
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          value={p.hours}
                          onChange={e => setPhases(phases.map(item => item.id === p.id ? { ...item, hours: e.target.value } : item))}
                          className="w-12 p-1 border rounded text-center font-bold"
                        />
                        <span className="text-slate-400">giờ</span>
                        <button type="button" onClick={() => setPhases(phases.filter(item => item.id !== p.id))} className="text-slate-400 hover:text-rose-500">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPhases([...phases, { id: Date.now(), name: 'Thao tác tay (Hands-on)', hours: 1, kind: 'hands-on' }])}
                      className="flex-1 py-1.5 border border-dashed border-slate-300 hover:border-emerald-400 rounded-xl text-xs font-semibold text-slate-600"
                    >
                      + Thao tác tay
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhases([...phases, { id: Date.now(), name: 'Ủ / Chờ phản ứng (Incubation)', hours: 2, kind: 'incubation' }])}
                      className="flex-1 py-1.5 border border-dashed border-slate-300 hover:border-amber-400 rounded-xl text-xs font-semibold text-slate-600"
                    >
                      + Thời gian ủ
                    </button>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-4 text-xs text-slate-500 space-y-2">
                  <span className={`px-3 py-1 rounded-full font-bold border ${categories[category].badge}`}>
                    {categories[category].label}
                  </span>
                  <p>Sự kiện sẽ hiển thị nổi bật trên lịch tuần, lịch tháng và cho phép tải file lịch <strong>.ICS</strong> đồng bộ sang điện thoại.</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-100">
            <button type="submit" className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm">
              + Lưu vào lịch thí nghiệm
            </button>
          </div>
        </form>
      )}

      {/* Thanh công cụ chuyển chế độ xem & Điều hướng ngày */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <button onClick={() => shiftRange(-1)} className="px-2.5 py-1.5 rounded-lg border bg-slate-50 hover:bg-slate-100 font-bold">
            ←
          </button>
          <button onClick={() => setAnchorDate(new Date())} className="px-3 py-1.5 rounded-lg border bg-white hover:bg-slate-50 font-bold text-slate-700">
            Hôm nay
          </button>
          <button onClick={() => shiftRange(1)} className="px-2.5 py-1.5 rounded-lg border bg-slate-50 hover:bg-slate-100 font-bold">
            →
          </button>
          <span className="font-extrabold text-sm text-slate-900 ml-1">
            Tháng {anchorDate.getMonth() + 1} / {anchorDate.getFullYear()}
          </span>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl font-bold">
          {[
            { id: 'week', label: 'Tuần' },
            { id: 'month', label: 'Tháng' },
            { id: 'table', label: 'Bảng danh sách' },
            { id: 'flow', label: 'Dòng chảy pha' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setViewMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewMode === tab.id ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* CHẾ ĐỘ 1: LỊCH TUẦN (WEEK VIEW) */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {weekDays.map((d, idx) => {
            const dStr = toIsoDate(d);
            const isToday = dStr === todayStr;
            const dayEvents = sortedEvents.filter(ev => ev.startDate === dStr);
            return (
              <div
                key={dStr}
                className={`bg-white rounded-2xl border p-3 min-h-[260px] flex flex-col justify-between transition ${
                  isToday ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-200'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div>
                      <span className={`text-[11px] font-bold block ${isToday ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {dayNames[idx]}
                      </span>
                      <span className={`text-base font-extrabold ${isToday ? 'text-emerald-700' : 'text-slate-900'}`}>
                        {d.getDate()}/{d.getMonth() + 1}
                      </span>
                    </div>
                    <button
                      onClick={() => openQuickCreate(dStr)}
                      title="Thêm nhanh vào ngày này"
                      className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-700 font-bold flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>

                  {dayEvents.length === 0 ? (
                    <p className="text-[11px] text-slate-300 text-center pt-6">Trống lịch</p>
                  ) : (
                    <div className="space-y-2">
                      {dayEvents.map(ev => {
                        const cat = categories[ev.category] || categories.event;
                        return (
                          <div key={ev.id} className={`p-2.5 rounded-xl border text-xs space-y-1 ${cat.card}`}>
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono text-[10px] font-bold opacity-80">{ev.startTime}</span>
                              <button onClick={() => deleteDoc(doc(db, 'lab_events_v2', ev.id))} className="opacity-50 hover:opacity-100">
                                <Trash2 size={11} />
                              </button>
                            </div>
                            <p className="font-bold leading-snug">{ev.title}</p>
                            {ev.phases && ev.phases.length > 0 && (
                              <span className="text-[10px] font-semibold opacity-75 block">
                                {ev.phases.length} pha • {ev.phases.reduce((s, p) => s + (parseFloat(p.hours) || 0), 0)}h
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CHẾ ĐỘ 2: LỊCH THÁNG (MONTH VIEW) */}
      {viewMode === 'month' && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400 pb-2">
            {dayNames.map(n => <div key={n}>{n}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map(cell => {
              const cStr = toIsoDate(cell);
              const inMonth = cell.getMonth() === anchorDate.getMonth();
              const isToday = cStr === todayStr;
              const cellEvents = sortedEvents.filter(ev => ev.startDate === cStr);
              return (
                <div
                  key={cStr}
                  onClick={() => openQuickCreate(cStr)}
                  className={`min-h-[88px] p-1.5 rounded-xl border cursor-pointer transition ${
                    isToday ? 'border-emerald-500 bg-emerald-50/30' : inMonth ? 'border-slate-200 bg-white hover:border-emerald-300' : 'border-slate-100 bg-slate-50/50 text-slate-400'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-xs font-bold px-1.5 rounded ${isToday ? 'bg-emerald-600 text-white' : ''}`}>
                      {cell.getDate()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {cellEvents.slice(0, 2).map(ev => {
                      const cat = categories[ev.category] || categories.event;
                      return (
                        <div key={ev.id} className={`text-[10px] font-semibold px-1.5 py-0.5 rounded truncate border ${cat.card}`}>
                          {ev.title}
                        </div>
                      );
                    })}
                    {cellEvents.length > 2 && (
                      <span className="text-[10px] text-emerald-700 font-bold block pl-1">+{cellEvents.length - 2} lịch khác</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CHẾ ĐỘ 3: BẢNG DANH SÁCH (TABLE VIEW) */}
      {viewMode === 'table' && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          {sortedEvents.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-8">Chưa có kế hoạch thí nghiệm nào được tạo.</p>
          ) : (
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="p-2.5 rounded-tl-lg">Ngày & Giờ</th>
                  <th className="p-2.5">Phân loại</th>
                  <th className="p-2.5">Nội dung công việc</th>
                  <th className="p-2.5">Ghi chú</th>
                  <th className="p-2.5 text-right rounded-tr-lg">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedEvents.map(ev => {
                  const cat = categories[ev.category] || categories.event;
                  return (
                    <tr key={ev.id} className="hover:bg-slate-50/70">
                      <td className="p-2.5 font-mono font-bold text-slate-800 whitespace-nowrap">
                        {ev.startDate} • {ev.startTime}
                      </td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${cat.badge}`}>
                          {cat.label}
                        </span>
                      </td>
                      <td className="p-2.5 font-bold text-slate-900">{ev.title}</td>
                      <td className="p-2.5 text-slate-500 max-w-xs truncate">{ev.notes || '—'}</td>
                      <td className="p-2.5 text-right whitespace-nowrap space-x-2">
                        <button onClick={() => exportIcsFile(ev)} className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100">
                          Tải .ICS
                        </button>
                        <button onClick={() => deleteDoc(doc(db, 'lab_events_v2', ev.id))} className="text-slate-400 hover:text-rose-600">
                          <Trash2 size={14} className="inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* CHẾ ĐỘ 4: DÒNG CHẢY THÍ NGHIỆM ĐA PHA (FLOW VIEW) */}
      {viewMode === 'flow' && (
        <div className="space-y-3">
          {sortedEvents.filter(ev => ev.phases && ev.phases.length > 0).length === 0 ? (
            <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-sm font-bold text-slate-800">Chưa có thí nghiệm đa pha nào</p>
              <p className="text-xs text-slate-500">Bấm "Lên lịch mới" và chọn thẻ "Thí nghiệm đa pha" để lập sơ đồ các bước Setup – Ủ mẫu – Phân tích.</p>
            </div>
          ) : (
            sortedEvents.filter(ev => ev.phases && ev.phases.length > 0).map(ev => {
              const totalH = ev.phases.reduce((s, p) => s + (parseFloat(p.hours) || 0), 0);
              return (
                <div key={ev.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-bold text-emerald-700">{ev.startDate} • Bắt đầu {ev.startTime}</span>
                      <h3 className="text-base font-bold text-slate-900">{ev.title}</h3>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                      Tổng thời lượng: {totalH} giờ
                    </span>
                  </div>

                  {/* Thanh tiến trình các pha nối tiếp */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {ev.phases.map((p, idx) => (
                      <React.Fragment key={idx}>
                        <div className={`px-3.5 py-2.5 rounded-xl border text-xs ${
                          p.kind === 'incubation' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        }`}>
                          <span className="font-bold block">{p.name}</span>
                          <span className="text-[11px] opacity-80">{p.hours} giờ ({p.kind === 'incubation' ? 'Thời gian ủ/chờ' : 'Thao tác tay'})</span>
                        </div>
                        {idx < ev.phases.length - 1 && <span className="text-slate-400 font-bold">→</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

/* ==================== 17 & 18. SỔ TAY PROTOCOL & GHI CHÚ ĐỒNG BỘ CLOUD ==================== */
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
      return (
        <div className="space-y-1.5 text-[10px]">
          <div className="flex justify-between font-bold text-teal-800 bg-teal-100/70 px-2 py-1 rounded">
            <span>Mẫu RNA</span><span>Hút (µL)</span><span>H₂O (µL)</span>
          </div>
          <div className="flex justify-between bg-white px-2 py-1 rounded border border-slate-100">
            <span>Mẫu 1 (145 ng/µL)</span><span className="font-bold text-teal-600">3.43</span><span className="text-sky-600">4.57</span>
          </div>
          <div className="flex justify-between bg-emerald-50 px-2 py-1 rounded border border-emerald-200 text-emerald-800 font-semibold">
            <span>A260/280: 2.02</span><span>Đạt chuẩn RNA</span>
          </div>
        </div>
      );
    case 'qpcr':
      return (
        <div className="space-y-1.5 text-[10px]">
          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
            <span className="line-through text-slate-400">✓ 2X Master Mix</span>
            <span className="font-bold text-emerald-700">110.00 µL</span>
          </div>
          <div className="flex items-center justify-between bg-white border border-slate-200 px-2 py-1 rounded">
            <span className="text-slate-700">☐ Nuclease-free H₂O</span>
            <span className="font-bold text-emerald-700">70.40 µL</span>
          </div>
        </div>
      );
    case 'plate':
      return (
        <div className="grid grid-cols-8 gap-1 p-1">
          {Array.from({ length: 24 }).map((_, i) => {
            const colors = ['bg-emerald-500', 'bg-emerald-500', 'bg-sky-500', 'bg-rose-500', 'bg-amber-400', 'bg-slate-200'];
            return <div key={i} className={`h-3.5 rounded-full ${colors[i % colors.length]}`} />;
          })}
        </div>
      );
    case 'curve':
      return (
        <div className="space-y-1.5 text-[10px]">
          <div className="h-10 bg-white rounded border border-cyan-100 p-1 flex items-end justify-between gap-1">
            {[25, 45, 68, 92].map((h, i) => <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-cyan-500/80 rounded-t" />)}
          </div>
          <div className="flex justify-between font-bold text-cyan-800 px-1">
            <span>R² = 0.9985</span><span className="text-emerald-600">E = 98.4%</span>
          </div>
        </div>
      );
    case 'gel':
      return (
        <div className="bg-slate-900 p-2 rounded-lg space-y-1">
          {[1500, 1000, 500, 200].map(bp => (
            <div key={bp} className="flex items-center justify-between">
              <div className={`w-20 rounded ${bp === 500 ? 'h-1 bg-emerald-400' : 'h-0.5 bg-emerald-500/60'}`} />
              <span className="text-[9px] font-mono text-emerald-300">{bp} bp</span>
            </div>
          ))}
        </div>
      );
    case 'blood':
      return (
        <div className="grid grid-cols-5 gap-1 text-center text-[9px] font-bold">
          {[['NEU', '58%'], ['LYM', '32%'], ['MON', '6%'], ['EOS', '3%'], ['BAS', '1%']].map(([k, v]) => (
            <div key={k} className="bg-red-50 border border-red-200 rounded py-1 text-red-800">
              <div>{k}</div><div className="text-slate-900">{v}</div>
            </div>
          ))}
        </div>
      );
    case 'culture':
      return (
        <div className="text-[10px] space-y-1">
          <div className="bg-pink-100/80 text-pink-900 font-bold px-2 py-1 rounded">Hút dịch tế bào: 2.08 mL</div>
          <div className="bg-white border px-2 py-1 rounded">Thêm môi trường: 7.92 mL</div>
        </div>
      );
    case 'measurer':
      return (
        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2 rounded text-[10px]">
          <span className="font-semibold text-emerald-800">Vòng vô khuẩn #1</span>
          <strong className="text-emerald-950">18.45 mm</strong>
        </div>
      );
    default:
      return (
        <div className="space-y-1 text-[10px]">
          <div className="bg-white border border-slate-200 p-1.5 rounded font-bold text-slate-800">ZoLab Lab Assistant</div>
          <div className="text-emerald-600 font-semibold text-right">✓ Sẵn sàng sử dụng</div>
        </div>
      );
  }
}

/* ==================== TRÌNH QUẢN LÝ & CHẠY QUY TRÌNH TƯƠNG TÁC (PROTOCOLS) ==================== */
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
      { id: 10, kind: 'group', text: 'Giai đoạn 1: Ly giải mô & Tách pha', minutes: 0, done: false },
      { id: 1, kind: 'step', text: 'Nghiền đồng nhất 30–50 mg mẫu mô trong 500 µL dung dịch ly giải, ủ ở nhiệt độ phòng.', minutes: 5, done: false },
      { id: 2, kind: 'step', text: 'Thêm 100 µL Chloroform, vortex mạnh 15 giây, ủ yên rồi ly tâm 12.000 rpm ở 4°C.', minutes: 15, done: false },
      { id: 11, kind: 'group', text: 'Giai đoạn 2: Rửa cột & Thu hồi RNA', minutes: 0, done: false },
      { id: 3, kind: 'step', text: 'Hút pha nổi trong suốt sang tube mới, thêm Ethanol 70% tỷ lệ 1:1 và nạp lên cột lọc.', minutes: 2, done: false },
      { id: 4, kind: 'step', text: 'Rửa cột 2 lần bằng đệm Wash Buffer, ly tâm khô cột 2 phút và thu hồi RNA bằng 30 µL nước không RNase.', minutes: 3, done: false },
    ]);
    setReagents([
      { id: 1, name: 'Dung dịch ly giải RNA / Trizol', checked: false },
      { id: 2, name: 'Chloroform tinh khiết & Ethanol 70%', checked: false },
      { id: 3, name: 'Cột lọc RNA & Tube 1.5 mL không RNase', checked: false },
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
      {/* Thanh tiêu đề & Nút hành động */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="text-emerald-600" /> Quy trình thí nghiệm tương tác (SOPs)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Thiết kế từng bước theo nhóm giai đoạn, chạy đồng hồ đếm ngược & bảng kiểm vật tư.</p>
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
            {isParsing ? 'AI đang tách bước & vật tư...' : 'Tự động chia bước & danh sách hóa chất'}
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

          {/* Cột phải (1/3): Ghi chú, Cài đặt Timer & Bảng kiểm vật tư */}
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Ghi chú & Cài đặt</h4>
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
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Hóa chất & Vật tư cần chuẩn bị</h4>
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

/* ==================== TRUNG TÂM TÀI KHOẢN & CÀI ĐẶT (DESKTOP & MOBILE) ==================== */
function MobileSettingsWorkspace({ user, handleLogin, handleLogout }) {
  const [customName, setCustomName] = useState(
    () => localStorage.getItem('zolab_display_name') || user?.displayName || 'Thành viên ZoLab'
  );
  const [uiTheme, setUiTheme] = useState(
    () => localStorage.getItem('zolab_ui_theme') || 'light'
  ); // 'light' | 'dim' | 'contrast'
  const [accentTheme, setAccentTheme] = useState(
    () => localStorage.getItem('zolab_accent_theme') || 'emerald'
  );

  // Âm thanh, Rung & Màn hình
  const [hapticEnabled, setHapticEnabled] = useState(
    () => localStorage.getItem('zolab_haptic') !== 'false'
  );
  const [timerVibrate, setTimerVibrate] = useState(
    () => localStorage.getItem('zolab_timer_vibrate') !== 'false'
  );
  const [selectedSound, setSelectedSound] = useState(
    () => localStorage.getItem('zolab_timer_sound') || 'chime'
  );
  const [keepAwake, setKeepAwake] = useState(false);

  // Quyền riêng tư, Cloud & API Key
  const [cloudSyncEnabled, setCloudSyncEnabled] = useState(
    () => localStorage.getItem('zolab_cloud_sync') !== 'false'
  );
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('zolab_gemini_key') || '');
  const [savedToast, setSavedToast] = useState('');

  const [activeDays] = useState(() => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const stored = JSON.parse(localStorage.getItem('zolab_active_days') || '[]');
      if (!stored.includes(today)) {
        const updated = [...stored, today].slice(-60);
        localStorage.setItem('zolab_active_days', JSON.stringify(updated));
        return updated;
      }
      return stored;
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    if (user?.displayName && !localStorage.getItem('zolab_display_name')) {
      setCustomName(user.displayName);
    }
  }, [user]);

  useEffect(() => {
    let lock = null;
    if (keepAwake && 'wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then(l => { lock = l; }).catch(() => {});
    }
    return () => { if (lock) lock.release().catch(() => {}); };
  }, [keepAwake]);

  const notifySaved = (msg) => {
    setSavedToast(msg);
    if (hapticEnabled && navigator.vibrate) navigator.vibrate(25);
    setTimeout(() => setSavedToast(''), 2000);
  };

  const previewAlarmSound = (soundId) => {
    if (soundId === 'silent') return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (soundId === 'chime') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
      } else if (soundId === 'pulse') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(740, ctx.currentTime);
        osc.frequency.setValueAtTime(987.77, ctx.currentTime + 0.12);
      } else if (soundId === 'sonar') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(660, ctx.currentTime);
        osc.frequency.setValueAtTime(520, ctx.currentTime + 0.15);
      }

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {}
  };

  const soundOptions = [
    { id: 'silent', name: 'Im lặng (Chỉ rung)' },
    { id: 'chime', name: 'Chuông tiêu chuẩn (Emerald Chime)' },
    { id: 'pulse', name: 'Nhịp sinh học (Bio Pulse)' },
    { id: 'sonar', name: 'Sóng siêu âm (Lab Sonar)' },
    { id: 'alert', name: 'Cảnh báo khẩn (Urgent Beep)' },
  ];

  const themeSwatches = [
    { id: 'emerald', label: 'Xanh ngọc', cls: 'bg-emerald-600' },
    { id: 'teal', label: 'Xanh cổ vịt', cls: 'bg-teal-600' },
    { id: 'cyan', label: 'Xanh lam', cls: 'bg-cyan-600' },
    { id: 'indigo', label: 'Xanh chàm', cls: 'bg-indigo-600' },
    { id: 'amber', label: 'Hổ phách', cls: 'bg-amber-600' },
  ];

  const hasEnvKey = Boolean(import.meta.env.VITE_GEMINI_API_KEY);
  const isAiReady = hasEnvKey || Boolean(apiKey.trim());

  const xpPoints = activeDays.length * 25;
  const level = Math.floor(xpPoints / 100) + 1;
  const levelProgress = xpPoints % 100;

  const last28Days = Array.from({ length: 28 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    const iso = d.toISOString().split('T')[0];
    return { iso, active: activeDays.includes(iso), day: d.getDate() };
  });

  const exportLocalBackup = () => {
    const backupData = {
      exportedAt: new Date().toISOString(),
      profile: { customName, uiTheme, accentTheme, selectedSound },
      activeDays,
      note: 'Bản sao lưu thiết lập cục bộ ZoLab'
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ZoLab_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    notifySaved('Đã tải bản sao lưu .JSON!');
  };

  const resetLocalCache = () => {
    if (!window.confirm('Đặt lại toàn bộ tùy chọn hiển thị và xóa API Key lưu trên trình duyệt này? (Dữ liệu đã lưu trên Cloud vẫn giữ nguyên)')) return;
    localStorage.removeItem('zolab_display_name');
    localStorage.removeItem('zolab_ui_theme');
    localStorage.removeItem('zolab_accent_theme');
    localStorage.removeItem('zolab_gemini_key');
    setApiKey('');
    setUiTheme('light');
    setAccentTheme('emerald');
    notifySaved('Đã đặt lại cấu hình thiết bị');
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto pb-8">
      {savedToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shadow-lg">
          ✓ {savedToast}
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="text-emerald-600" /> Tài khoản & Cài đặt không gian Lab
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Quản lý hồ sơ đồng bộ Cloud, giao diện hiển thị, âm báo và cấu hình trợ lý AI.</p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className={`px-3 py-1.5 rounded-xl font-bold border ${
            isAiReady ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}>
            {isAiReady ? '✓ Trợ lý AI: Sẵn sàng (Không giới hạn)' : '⚠ Chưa gắn Gemini API Key'}
          </span>
        </div>
      </div>

      {/* Bố cục 2 cột trên Desktop, 1 cột trên Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* CỘT TRÁI (5/12): Hồ sơ Nhà nghiên cứu, Chuỗi hoạt động & Phiên đăng nhập */}
        <div className="lg:col-span-5 space-y-5">
          {/* Thẻ Hồ sơ */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white space-y-4">
              <div className="flex items-center gap-3.5">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="avatar" className="w-14 h-14 rounded-2xl border-2 border-white/80 object-cover shadow" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center font-extrabold text-xl">
                    {(customName || 'Z')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-wider font-extrabold bg-white/20 px-2 py-0.5 rounded-md">
                    Cấp độ Lab {level} • {activeDays.length} ngày hoạt động
                  </span>
                  <h3 className="text-lg font-extrabold truncate mt-1">{customName}</h3>
                  <p className="text-xs opacity-85 truncate">{user ? user.email : 'Chế độ khách (Chưa đồng bộ Cloud)'}</p>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold opacity-90">
                  <span>Chỉ số chuyên cần phòng Lab</span>
                  <span>{levelProgress} / 100 XP</span>
                </div>
                <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${levelProgress}%` }} />
                </div>
              </div>
            </div>

            {/* Biểu đồ nhiệt 28 ngày */}
            <div className="p-5 border-b border-slate-100 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">Tần suất sử dụng 28 ngày gần nhất</span>
                <span className="text-[11px] text-emerald-700 font-bold">{activeDays.length} ngày</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {last28Days.map(d => (
                  <div
                    key={d.iso}
                    title={d.iso}
                    className={`h-7 rounded-lg flex items-center justify-center font-mono text-[10px] font-bold border ${
                      d.active
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}
                  >
                    {d.day}
                  </div>
                ))}
              </div>
            </div>

            {/* Chỉnh tên hiển thị & Đăng nhập/Đăng xuất */}
            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Tên hiển thị trên báo cáo & hồ sơ</label>
                <div className="flex items-center gap-2">
                  <input
                    value={customName}
                    onChange={e => setCustomName(e.target.value)}
                    placeholder="Nhập tên của bạn..."
                    className="flex-1 min-w-0 p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 bg-slate-50"
                  />
                  <button
                    onClick={() => {
                      localStorage.setItem('zolab_display_name', customName.trim());
                      notifySaved('Đã cập nhật tên hiển thị');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold shrink-0"
                  >
                    Lưu tên
                  </button>
                </div>
              </div>

              {user ? (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> Đang đồng bộ Google Cloud
                  </span>
                  <button
                    onClick={handleLogout}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLogin}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm"
                >
                  <LogIn size={16} /> Đăng nhập Google để đồng bộ Cloud
                </button>
              )}
            </div>
          </div>

          {/* Thẻ Gói sử dụng (Mở khóa toàn bộ miễn phí) */}
          <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-sm text-slate-900">Phiên bản ZoLab Full Access</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px]">
                Đã mở khóa 100%
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Tất cả công cụ phân tích Gel/Blot, Thư viện Ladder DNA/RNA/Protein, Đo kích thước đa hình, Sơ đồ khay 96 giếng và Đồng bộ Cloud đều hoạt động đầy đủ không giới hạn.
            </p>
          </div>
        </div>

        {/* CỘT PHẢI (7/12): Giao diện hiển thị, Âm báo & Dữ liệu */}
        <div className="lg:col-span-7 space-y-5">
          {/* Card 1: Chế độ hiển thị & Màu điểm nhấn */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
            <h3 className="font-extrabold text-sm text-slate-900">1. Giao diện hiển thị (Mở khóa toàn bộ)</h3>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'light', title: 'Sáng tiêu chuẩn', sub: 'Nền trắng thanh thoát', preview: 'bg-slate-50 border-slate-300' },
                { id: 'dim', title: 'Dịu mắt phòng tối', sub: 'Giảm chói khi soi gel', preview: 'bg-slate-800 border-slate-700' },
                { id: 'contrast', title: 'Tương phản cao', sub: 'Viền rõ nét ngoài lab', preview: 'bg-emerald-950 border-emerald-700' },
              ].map(mode => (
                <button
                  key={mode.id}
                  onClick={() => {
                    setUiTheme(mode.id);
                    localStorage.setItem('zolab_ui_theme', mode.id);
                    notifySaved(`Đã chọn giao diện ${mode.title}`);
                  }}
                  className={`p-3 rounded-2xl border-2 text-left transition ${
                    uiTheme === mode.id
                      ? 'border-emerald-600 bg-emerald-50/60 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <div className={`w-full h-10 rounded-lg border mb-2 ${mode.preview}`} />
                  <strong className="text-slate-900 block">{mode.title}</strong>
                  <span className="text-[10px] text-slate-500 block mt-0.5">{mode.sub}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="font-bold text-slate-700">Màu điểm nhấn cá nhân:</span>
              <div className="flex gap-2">
                {themeSwatches.map(sw => (
                  <button
                    key={sw.id}
                    onClick={() => {
                      setAccentTheme(sw.id);
                      localStorage.setItem('zolab_accent_theme', sw.id);
                      notifySaved(`Đã chọn tông ${sw.label}`);
                    }}
                    title={sw.label}
                    className={`w-6 h-6 rounded-full ${sw.cls} ${accentTheme === sw.id ? 'ring-2 ring-offset-2 ring-slate-900' : 'opacity-65'}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Tùy chỉnh thao tác & Âm báo Timer */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
            <h3 className="font-extrabold text-sm text-slate-900">2. Âm báo & Phản hồi thiết bị</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2 cursor-pointer">
                <div>
                  <strong className="text-slate-900 block">Rung chạm</strong>
                  <span className="text-[10px] text-slate-500">Khi bấm đếm mẫu</span>
                </div>
                <input
                  type="checkbox"
                  checked={hapticEnabled}
                  onChange={e => {
                    setHapticEnabled(e.target.checked);
                    localStorage.setItem('zolab_haptic', String(e.target.checked));
                  }}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>

              <label className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2 cursor-pointer">
                <div>
                  <strong className="text-slate-900 block">Rung hết giờ</strong>
                  <span className="text-[10px] text-slate-500">Báo rung Timer</span>
                </div>
                <input
                  type="checkbox"
                  checked={timerVibrate}
                  onChange={e => {
                    setTimerVibrate(e.target.checked);
                    localStorage.setItem('zolab_timer_vibrate', String(e.target.checked));
                  }}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>

              <label className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2 cursor-pointer">
                <div>
                  <strong className="text-slate-900 block">Giữ sáng màn hình</strong>
                  <span className="text-[10px] text-slate-500">Chống khóa máy</span>
                </div>
                <input
                  type="checkbox"
                  checked={keepAwake}
                  onChange={e => {
                    setKeepAwake(e.target.checked);
                    notifySaved(e.target.checked ? 'Đã bật giữ sáng màn hình' : 'Đã tắt giữ sáng màn hình');
                  }}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="font-bold text-slate-700 block">Chọn chuông báo kết thúc đồng hồ (bấm ▶ để nghe thử):</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {soundOptions.map(snd => (
                  <div
                    key={snd.id}
                    onClick={() => {
                      setSelectedSound(snd.id);
                      localStorage.setItem('zolab_timer_sound', snd.id);
                      previewAlarmSound(snd.id);
                    }}
                    className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                      selectedSound === snd.id
                        ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900 font-bold'
                        : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate pr-2">{snd.name}</span>
                    {snd.id !== 'silent' && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); previewAlarmSound(snd.id); }}
                        className="w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0"
                      >
                        ▶
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Quyền riêng tư, Cấu hình AI & Sao lưu dữ liệu */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
            <h3 className="font-extrabold text-sm text-slate-900">3. Quyền riêng tư, Trợ lý AI & Sao lưu</h3>

            <label className="flex items-center justify-between gap-3 cursor-pointer pb-3 border-b border-slate-100">
              <div>
                <strong className="text-slate-900 block">Đồng bộ đám mây (Firebase Cloud Sync)</strong>
                <span className="text-[11px] text-slate-500">Tự động lưu Quy trình, Sổ tay, Lịch và Sơ đồ khay giữa các thiết bị</span>
              </div>
              <input
                type="checkbox"
                checked={cloudSyncEnabled}
                onChange={e => {
                  setCloudSyncEnabled(e.target.checked);
                  localStorage.setItem('zolab_cloud_sync', String(e.target.checked));
                }}
                className="w-4 h-4 accent-emerald-600"
              />
            </label>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="font-bold text-slate-800 block">Trợ lý AI cá nhân (BYOK theo tài khoản Gmail)</label>
                  <span className="text-[11px] text-slate-500">
                    {user
                      ? `Key được đồng bộ riêng cho ${user.email}`
                      : 'Đăng nhập Google để tự động đồng bộ Key sang điện thoại'}
                  </span>
                </div>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold text-[11px]"
                >
                  + Lấy API Key miễn phí ↗
                </a>
              </div>

              <div className="flex gap-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder="Dán mã API Key (AIzaSy...) của Gmail bạn..."
                  className="flex-1 p-2.5 border border-slate-200 rounded-xl font-mono bg-slate-50"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const cleanKey = apiKey.trim();
                    const curModel = localStorage.getItem('zolab_gemini_model') || 'gemini-3.8-flash';
                    localStorage.setItem('zolab_gemini_key', cleanKey);
                    if (user) {
                      try {
                        await setDoc(doc(db, 'user_ai_settings', user.uid), {
                          apiKey: cleanKey,
                          model: curModel,
                          updatedAt: serverTimestamp(),
                        }, { merge: true });
                        notifySaved('Đã lưu & đồng bộ Key lên Cloud!');
                      } catch (err) {
                        notifySaved('Đã lưu Key trên thiết bị này');
                      }
                    } else {
                      notifySaved('Đã lưu API Key trên thiết bị này');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shrink-0"
                >
                  Lưu Key
                </button>
              </div>

              {/* Chọn cấp độ Model tùy theo gói API của người dùng */}
              <div className="space-y-1.5">
                <span className="font-bold text-slate-700 block">Cấp độ mô hình AI (tùy hạn mức tài khoản của bạn):</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', tag: 'Siêu nhanh • Free' },
                    { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', tag: 'Tiêu chuẩn • Free' },
                    { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', tag: 'Thế hệ 4 • Free & Pro' },
                    { id: 'gemini-4-neon', name: 'Gemini 4 Neon', tag: 'Chuyên sâu • Paid API' },
                    { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', tag: 'Tối đa • Flagship Reasoning' },
                  ].map(m => {
                    const selected = (localStorage.getItem('zolab_gemini_model') || 'gemini-3.8-flash') === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={async () => {
                          localStorage.setItem('zolab_gemini_model', m.id);
                          if (user) {
                            await setDoc(doc(db, 'user_ai_settings', user.uid), { model: m.id }, { merge: true }).catch(() => {});
                          }
                          notifySaved(`Đã chọn mô hình ${m.name}`);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition ${
                          selected
                            ? 'border-emerald-600 bg-emerald-50/80 text-emerald-950 font-bold'
                            : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-xs font-extrabold">{m.name}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{m.tag}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportLocalBackup}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"
              >
                Xuất file sao lưu (.JSON)
              </button>
              <button
                type="button"
                onClick={resetLocalCache}
                className="py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold"
              >
                Đặt lại thiết lập cục bộ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
/* ==================== SỔ TAY GHI CHÚ THÍ NGHIỆM ĐIỆN TỬ (ELN WORKSPACE) ==================== */
function LabNotesWorkspace({ user }) {
  const [notes, setNotes] = useState([]);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTag, setFilterTag] = useState('Tất cả');

  // State của trang ghi chú đang mở
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Sinh học phân tử');
  const [expDate, setExpDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [blocks, setBlocks] = useState([
    { id: 1, type: 'text', content: '' }
  ]);
  const [isAiFormatting, setIsAiFormatting] = useState(false);

  const tags = ['Sinh học phân tử', 'Vi sinh', 'Huyết học', 'Hóa sinh', 'Khác'];

  useEffect(() => {
    if (!user) { setNotes([]); return; }
    const q = query(collection(db, 'notes_v2'), where('uid', '==', user.uid));
    return onSnapshot(q, snap => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setNotes(list);
    });
  }, [user]);

  const startNewNote = () => {
    setActiveNoteId('new');
    setTitle('');
    setTag('Sinh học phân tử');
    setExpDate(new Date().toISOString().split('T')[0]);
    setBlocks([
      { id: Date.now(), type: 'heading', content: '1. Mục tiêu & Mẫu thí nghiệm' },
      { id: Date.now() + 1, type: 'text', content: '' },
      { id: Date.now() + 2, type: 'heading', content: '2. Kết quả quan sát & Thông số đo' },
      { id: Date.now() + 3, type: 'callout', content: '' },
    ]);
  };

  const openNote = (n) => {
    setActiveNoteId(n.id);
    setTitle(n.title || 'Ghi chú chưa đặt tên');
    setTag(n.tag || 'Sinh học phân tử');
    setExpDate(n.expDate || new Date().toISOString().split('T')[0]);
    setBlocks(n.blocks && n.blocks.length > 0 ? n.blocks : [{ id: 1, type: 'text', content: '' }]);
  };

  const addBlock = (type) => {
    setBlocks([...blocks, { id: Date.now(), type, content: '', checked: false }]);
  };

  const updateBlock = (id, field, val) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, [field]: val } : b));
  };

  const removeBlock = (id) => {
    if (blocks.length <= 1) return;
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const handleSaveNote = async () => {
    if (!user) return alert('Bạn hãy đăng nhập Google ở thanh bên trái để lưu ghi chú lên Cloud!');
    if (!title.trim()) return alert('Vui lòng nhập tiêu đề trang ghi chú.');

    await addDoc(collection(db, 'notes_v2'), {
      uid: user.uid,
      title,
      tag,
      expDate,
      blocks,
      createdAt: serverTimestamp()
    });
    alert('Đã lưu trang ghi chú thí nghiệm lên Cloud!');
    setActiveNoteId(null);
  };

  const handleExportTxt = () => {
    const lines = [
      `TIÊU ĐỀ: ${title || 'Ghi chú thí nghiệm'}`,
      `NGÀY THỰC HIỆN: ${expDate} | PHÂN MÔN: ${tag}`,
      '--------------------------------------------------',
      ...blocks.map(b => {
        if (b.type === 'heading') return `\n### ${b.content}`;
        if (b.type === 'todo') return `[${b.checked ? 'x' : ' '}] ${b.content}`;
        if (b.type === 'callout') return `> GHI CHÚ KẾT QUẢ: ${b.content}`;
        return b.content;
      })
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title || 'ZoLab_Note').replace(/\s+/g, '_')}.txt`;
    a.click();
  };

  const handleAiPolish = async () => {
    const activeKey = (import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('zolab_gemini_key') || '').trim();
    if (!activeKey) return alert('Vui lòng cấu hình Gemini API Key ở mục Đếm khuẩn lạc hoặc biến môi trường trước.');

    const rawText = blocks.map(b => b.content).filter(Boolean).join('\n');
    if (!rawText.trim()) return alert('Hãy nhập một vài dòng ghi chép nháp trước khi nhờ AI sắp xếp.');

    setIsAiFormatting(true);
    try {
      const prompt = `Hãy biên tập lại các ghi chép thí nghiệm nháp sau thành các khối trình bày khoa học, rõ ràng, súc tích bằng tiếng Việt.
Trả về DUY NHẤT mảng JSON hợp lệ (không markdown) gồm các object có dạng {"type": "heading" | "text" | "callout" | "todo", "content": "..."}:
- "heading": dùng cho đề mục (Mục tiêu, Điều kiện, Kết quả, Kết luận)
- "text": dùng cho nội dung mô tả thao tác
- "callout": dùng để nhấn mạnh số liệu quan trọng hoặc kết luận
- "todo": dùng cho việc cần làm tiếp theo
Ghi chép nháp:
${rawText}`;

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
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed) && parsed.length > 0) {
        setBlocks(parsed.map((item, idx) => ({
          id: Date.now() + idx,
          type: ['heading', 'text', 'callout', 'todo'].includes(item.type) ? item.type : 'text',
          content: item.content || '',
          checked: false
        })));
      }
    } catch (err) {
      alert('Lỗi biên tập AI: ' + err.message);
    } finally {
      setIsAiFormatting(false);
    }
  };

  const filteredNotes = notes.filter(n => {
    const matchTag = filterTag === 'Tất cả' || n.tag === filterTag;
    const matchQuery = !searchQuery.trim() || (n.title || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchTag && matchQuery;
  });

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="text-emerald-600" /> Sổ tay thí nghiệm điện tử (Lab Notes)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Mỗi thí nghiệm một trang ghi chép có cấu trúc, đồng bộ Cloud giữa Máy tính và Điện thoại.</p>
        </div>

        <button
          onClick={startNewNote}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-sm transition"
        >
          <Plus size={15} /> Tạo trang ghi chú mới
        </button>
      </div>

      {/* Giao diện soạn thảo 1 trang ghi chú */}
      {activeNoteId ? (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          {/* Thanh công cụ trên cùng */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <button
              onClick={() => setActiveNoteId(null)}
              className="text-xs font-semibold text-slate-500 hover:text-emerald-700"
            >
              ← Danh sách sổ tay
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleAiPolish}
                disabled={isAiFormatting}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 transition"
              >
                {isAiFormatting ? 'AI đang sắp xếp...' : '✨ Chuẩn hóa bố cục bằng AI'}
              </button>
              <button
                onClick={handleExportTxt}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              >
                Tải file .TXT
              </button>
              {activeNoteId === 'new' && (
                <button
                  onClick={handleSaveNote}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                >
                  Lưu lên Cloud
                </button>
              )}
            </div>
          </div>

          {/* Tiêu đề & Thẻ phân loại */}
          <div className="space-y-3">
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Nhập tên thí nghiệm (VD: Chạy Real-time RT-PCR mẫu ong đợt 2)..."
              className="w-full text-xl font-bold text-slate-900 outline-none border-b border-slate-200 pb-2 focus:border-emerald-500"
            />
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">Ngày:</span>
                <input type="date" value={expDate} onChange={e => setExpDate(e.target.value)} className="p-1.5 border rounded-lg bg-slate-50 font-semibold" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">Phân môn:</span>
                <select value={tag} onChange={e => setTag(e.target.value)} className="p-1.5 border rounded-lg bg-slate-50 font-semibold">
                  {tags.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Các khối nội dung (Blocks) */}
          <div className="space-y-2.5 pt-2">
            {blocks.map((b) => (
              <div key={b.id} className="group flex items-start gap-2">
                <div className="flex-1">
                  {b.type === 'heading' && (
                    <input
                      value={b.content}
                      onChange={e => updateBlock(b.id, 'content', e.target.value)}
                      placeholder="Tiêu đề mục..."
                      className="w-full text-base font-bold text-emerald-800 bg-emerald-50/40 px-3 py-1.5 rounded-lg outline-none focus:ring-1 focus:ring-emerald-400"
                    />
                  )}
                  {b.type === 'text' && (
                    <textarea
                      rows="2"
                      value={b.content}
                      onChange={e => updateBlock(b.id, 'content', e.target.value)}
                      placeholder="Ghi chép chi tiết diễn biến, thao tác hoặc nhận xét..."
                      className="w-full text-sm text-slate-700 p-2.5 rounded-xl border border-slate-200 outline-none focus:border-emerald-400"
                    />
                  )}
                  {b.type === 'todo' && (
                    <div className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200 bg-slate-50/60">
                      <input
                        type="checkbox"
                        checked={!!b.checked}
                        onChange={e => updateBlock(b.id, 'checked', e.target.checked)}
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <input
                        value={b.content}
                        onChange={e => updateBlock(b.id, 'content', e.target.value)}
                        placeholder="Việc cần làm tiếp theo..."
                        className={`flex-1 text-sm bg-transparent outline-none ${b.checked ? 'line-through text-slate-400' : 'text-slate-800'}`}
                      />
                    </div>
                  )}
                  {b.type === 'callout' && (
                    <div className="p-3 rounded-xl bg-amber-50/80 border-l-4 border-amber-400">
                      <span className="text-[10px] font-bold uppercase text-amber-800 block mb-1">Số liệu nổi bật / Kết quả đo</span>
                      <textarea
                        rows="2"
                        value={b.content}
                        onChange={e => updateBlock(b.id, 'content', e.target.value)}
                        placeholder="VD: Nồng độ RNA đạt 168.4 ng/µL, A260/280 = 2.04; giá trị Ct trung bình = 22.8..."
                        className="w-full text-sm text-slate-800 bg-transparent outline-none"
                      />
                    </div>
                  )}
                </div>
                <button
                  onClick={() => removeBlock(b.id)}
                  title="Xóa khối này"
                  className="opacity-40 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 transition"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* Thanh chèn khối nhanh ở chân trang */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-medium mr-1">Chèn khối:</span>
            <button onClick={() => addBlock('heading')} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
              + Đề mục
            </button>
            <button onClick={() => addBlock('text')} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200">
              + Đoạn văn
            </button>
            <button onClick={() => addBlock('callout')} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100">
              + Hộp số liệu
            </button>
            <button onClick={() => addBlock('todo')} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-100">
              + Việc cần làm
            </button>
          </div>
        </div>
      ) : (
        /* Danh sách các trang ghi chú đã lưu */
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          {!user && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl">
              Bạn chưa đăng nhập. Hãy đăng nhập Google ở thanh bên trái để lưu và đồng bộ dữ liệu giữa Máy tính và Điện thoại.
            </div>
          )}

          {/* Thanh lọc & tìm kiếm */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {['Tất cả', ...tags].map(t => (
                <button
                  key={t}
                  onClick={() => setFilterTag(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    filterTag === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Tìm tiêu đề ghi chú..."
              className="p-2 border rounded-xl text-xs w-full sm:w-56"
            />
          </div>

          {filteredNotes.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <BookOpen size={24} />
              </div>
              <h3 className="font-bold text-slate-900">Chưa có trang ghi chú nào</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Tạo một trang ghi chép mới với cấu trúc đề mục, hộp số liệu nổi bật và xuất file báo cáo bất cứ lúc nào.
              </p>
              <button onClick={startNewNote} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
                + Bắt đầu ghi chép ngay
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNotes.map(n => (
                <div
                  key={n.id}
                  onClick={() => openNote(n)}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:shadow-sm bg-slate-50/50 cursor-pointer flex flex-col justify-between gap-3 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">{n.tag || 'Thí nghiệm'}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteDoc(doc(db, 'notes_v2', n.id)); }}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <h3 className="font-bold text-slate-900 line-clamp-1">{n.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {(n.blocks || []).map(b => b.content).filter(Boolean).join(' • ') || 'Trang ghi chú trống'}
                    </p>
                  </div>
                  <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-200/70 flex justify-between">
                    <span>Ngày: {n.expDate}</span>
                    <span className="text-emerald-700 font-semibold">Mở trang →</span>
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

/* ==================== TRẠM ĐẾM KHUẨN LẠC AI & PHÂN TÍCH CFU (COLONY STUDIO) ==================== */
function ColonyWorkspace({ user }) {
  const [imageSrc, setImageSrc] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [points, setPoints] = useState([]);

  // Cài đặt hiển thị & API Key
  const [apiKey, setApiKey] = useState(
    () => import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('zolab_gemini_key') || ''
  );
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [showMarkers, setShowMarkers] = useState(true);
  const [dotSize, setDotSize] = useState(12);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiStatus, setAiStatus] = useState('');

  // Thông số vi sinh & Lưu trữ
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

  // Thống kê tách bạch AI vs Thủ công & Tính CFU/mL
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
            <Camera className="text-emerald-600" /> Trạm đếm khuẩn lạc AI & Phân tích CFU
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
        {/* Cột trái (2/3): Vùng ảnh & công cụ chấm */}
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

              {/* Thanh chỉnh kích thước điểm chấm & chú thích */}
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

        {/* Cột phải (1/3): Bảng chỉ số thời gian thực & Tính CFU/mL */}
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

/* ==================== TRẠM ĐẾM & PHÂN LOẠI TẾ BÀO MÁU (HEMATOLOGY STUDIO) ==================== */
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
            <HeartPulse className="text-emerald-600" /> Trạm đếm & phân loại tế bào máu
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

/* ==================== LINH VẬT CÁO GÓP Ý, BÁO LỖI & HỘP THƯ ADMIN (FOX FEEDBACK) ==================== */
function FoxFeedbackWidget({ activeTab, tools, user }) {
  // Thay đúng địa chỉ Gmail quản trị của bạn tại đây:
  const ADMIN_EMAIL = 'dungdanghoc2004@gmail.com';
  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const [isOpen, setIsOpen] = useState(false);
  const [adminView, setAdminView] = useState(false);
  const [category, setCategory] = useState('feature'); // 'feature' | 'bug' | 'support'
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [feedbackList, setFeedbackList] = useState([]);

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
        <div className={`mb-3 ${adminView && isAdmin ? 'w-96' : 'w-80'} bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 space-y-3 transition-all`}>
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h4 className="font-bold text-sm text-slate-900">
                {adminView && isAdmin ? `Hộp thư phản hồi (${feedbackList.length})` : 'Gửi tin nhắn cho ZoLab'}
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
                  onClick={() => setAdminView(!adminView)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                    adminView
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {adminView ? '← Soạn tin' : `Hộp thư (${feedbackList.length})`}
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
          {adminView && isAdmin ? (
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
        title={isAdmin ? `Hộp thư phản hồi (${feedbackList.length})` : 'Góp ý tính năng / Báo lỗi cho ZoLab'}
        className="group relative w-14 h-14 rounded-full bg-white border-2 border-emerald-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
      >
        {isAdmin && feedbackList.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
            {feedbackList.length}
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

/* ==================== 19. CHUYỂN ĐỔI ĐƠN VỊ LAB & LY TÂM (UNIT CONVERTER) ==================== */
function UnitConverterWorkspace() {
  const [category, setCategory] = useState('volume'); // 'volume' | 'mass' | 'molar' | 'temp' | 'centrifuge'
  const [inputVal, setInputVal] = useState('100');
  const [fromUnit, setFromUnit] = useState('uL');
  const [toUnit, setToUnit] = useState('mL');

  // State riêng cho quy đổi rpm <-> RCF
  const [rotorRadius, setRotorRadius] = useState('8.5'); // cm
  const [rpmVal, setRpmVal] = useState('12000');
  const [rcfVal, setRcfVal] = useState('13684');

  const unitTables = {
    volume: {
      label: 'Thể tích',
      units: { L: 1, mL: 1e-3, uL: 1e-6, nL: 1e-9, pL: 1e-12 },
      names: { L: 'Lít (L)', mL: 'Mililít (mL)', uL: 'Microlít (µL)', nL: 'Nanolít (nL)', pL: 'Picolít (pL)' },
    },
    mass: {
      label: 'Khối lượng',
      units: { kg: 1000, g: 1, mg: 1e-3, ug: 1e-6, ng: 1e-9, pg: 1e-12 },
      names: { kg: 'Kilôgam (kg)', g: 'Gam (g)', mg: 'Miligam (mg)', ug: 'Microgam (µg)', ng: 'Nanogam (ng)', pg: 'Picogam (pg)' },
    },
    molar: {
      label: 'Nồng độ Mol',
      units: { M: 1, mM: 1e-3, uM: 1e-6, nM: 1e-9, pM: 1e-12, fM: 1e-15 },
      names: { M: 'Mol/L (M)', mM: 'Milimol (mM)', uM: 'Micromol (µM)', nM: 'Nanomol (nM)', pM: 'Picomol (pM)', fM: 'Femtomol (fM)' },
    },
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    if (cat === 'volume') { setFromUnit('uL'); setToUnit('mL'); }
    if (cat === 'mass') { setFromUnit('mg'); setToUnit('ug'); }
    if (cat === 'molar') { setFromUnit('mM'); setToUnit('uM'); }
  };

  const computeConverted = () => {
    const val = parseFloat(inputVal);
    if (isNaN(val)) return '—';
    if (category === 'temp') {
      if (fromUnit === toUnit) return val.toFixed(2);
      let celsius = val;
      if (fromUnit === 'F') celsius = (val - 32) * (5 / 9);
      if (fromUnit === 'K') celsius = val - 273.15;
      if (toUnit === 'C') return celsius.toFixed(2);
      if (toUnit === 'F') return (celsius * 1.8 + 32).toFixed(2);
      return (celsius + 273.15).toFixed(2);
    }
    const table = unitTables[category]?.units;
    if (!table || !table[fromUnit] || !table[toUnit]) return '—';
    const result = (val * table[fromUnit]) / table[toUnit];
    return result >= 0.001 && result < 1e7 ? Number(result.toPrecision(6)).toString() : result.toExponential(3);
  };

  const updateFromRpm = (newRpm, rad = rotorRadius) => {
    setRpmVal(newRpm);
    const r = parseFloat(rad);
    const rpm = parseFloat(newRpm);
    if (r > 0 && rpm >= 0) {
      setRcfVal(Math.round(1.118e-5 * r * rpm * rpm).toString());
    }
  };

  const updateFromRcf = (newRcf, rad = rotorRadius) => {
    setRcfVal(newRcf);
    const r = parseFloat(rad);
    const rcf = parseFloat(newRcf);
    if (r > 0 && rcf >= 0) {
      setRpmVal(Math.round(Math.sqrt(rcf / (1.118e-5 * r))).toString());
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ArrowLeftRight className="text-emerald-600" /> Chuyển đổi đơn vị Lab & Máy ly tâm
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Quy đổi nhanh bậc độ lớn hóa chất và tốc độ ly tâm rpm ↔ lực ly tâm tương đối RCF (×g).</p>
        </div>

        {/* Thẻ chọn nhóm đại lượng */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'volume', label: 'Thể tích (µL / mL)' },
            { id: 'mass', label: 'Khối lượng (mg / µg)' },
            { id: 'molar', label: 'Nồng độ Mol (mM / µM)' },
            { id: 'temp', label: 'Nhiệt độ (°C / °F / K)' },
            { id: 'centrifuge', label: 'Ly tâm (rpm ↔ ×g)' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                handleCategoryChange(tab.id);
                if (tab.id === 'temp') { setFromUnit('C'); setToUnit('F'); }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                category === tab.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {category === 'centrifuge' ? (
          <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-700">Bán kính rotor tối đa r_max (cm):</label>
              <div className="flex items-center gap-2">
                {['6.5', '8.5', '11.0', '16.5'].map(preset => (
                  <button
                    key={preset}
                    onClick={() => { setRotorRadius(preset); updateFromRpm(rpmVal, preset); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${
                      rotorRadius === preset ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {preset} cm
                  </button>
                ))}
                <input
                  type="number"
                  step="0.1"
                  value={rotorRadius}
                  onChange={e => { setRotorRadius(e.target.value); updateFromRpm(rpmVal, e.target.value); }}
                  className="w-20 p-1.5 border border-slate-300 rounded-lg text-xs font-bold text-center bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Tốc độ quay (RPM)</label>
                <input
                  type="number"
                  value={rpmVal}
                  onChange={e => updateFromRpm(e.target.value)}
                  className="w-full text-2xl font-extrabold text-slate-900 outline-none font-mono"
                />
                <span className="text-[11px] text-slate-400 block">vòng / phút</span>
              </div>

              <div className="p-4 rounded-xl bg-white border-2 border-emerald-500 space-y-1.5">
                <label className="text-xs font-bold text-emerald-700 uppercase">Lực ly tâm (RCF / ×g)</label>
                <input
                  type="number"
                  value={rcfVal}
                  onChange={e => updateFromRcf(e.target.value)}
                  className="w-full text-2xl font-extrabold text-emerald-700 outline-none font-mono"
                />
                <span className="text-[11px] text-slate-400 block">Công thức: RCF = 1.118 × 10⁻⁵ × r × RPM²</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center pt-2">
            <div className="md:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <label className="text-[11px] font-bold uppercase text-slate-500">Giá trị gốc</label>
              <input
                type="number"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                className="w-full text-2xl font-extrabold text-slate-900 bg-transparent outline-none font-mono"
              />
              <select
                value={fromUnit}
                onChange={e => setFromUnit(e.target.value)}
                className="w-full p-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800"
              >
                {category === 'temp' ? (
                  <>
                    <option value="C">Độ C (°C)</option>
                    <option value="F">Độ F (°F)</option>
                    <option value="K">Kelvin (K)</option>
                  </>
                ) : (
                  Object.entries(unitTables[category].names).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))
                )}
              </select>
            </div>

            <div className="md:col-span-1 flex justify-center">
              <button
                onClick={() => { const tmp = fromUnit; setFromUnit(toUnit); setToUnit(tmp); }}
                title="Đảo chiều đơn vị"
                className="w-10 h-10 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center transition"
              >
                <ArrowLeftRight size={16} />
              </button>
            </div>

            <div className="md:col-span-5 p-4 rounded-2xl bg-emerald-50/70 border-2 border-emerald-500 space-y-2">
              <label className="text-[11px] font-bold uppercase text-emerald-700">Kết quả quy đổi</label>
              <div className="text-2xl font-extrabold text-emerald-900 font-mono truncate">
                {computeConverted()}
              </div>
              <select
                value={toUnit}
                onChange={e => setToUnit(e.target.value)}
                className="w-full p-2 rounded-xl border border-emerald-200 bg-white text-xs font-bold text-emerald-900"
              >
                {category === 'temp' ? (
                  <>
                    <option value="C">Độ C (°C)</option>
                    <option value="F">Độ F (°F)</option>
                    <option value="K">Kelvin (K)</option>
                  </>
                ) : (
                  Object.entries(unitTables[category].names).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))
                )}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== 20. CÔNG THỨC TÙY CHỈNH & MÁY TÍNH KHOA HỌC ==================== */
function CustomEquationWorkspace() {
  const [expr, setExpr] = useState('(25 * 1000) / 450');
  const [savedFormulas, setSavedFormulas] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('zolab_custom_formulas') || 'null');
      return saved || [
        { id: 1, name: 'Mật độ CFU/mL đĩa khuẩn lạc', formula: '(N * D) / V', desc: 'N: số khuẩn lạc, D: hệ số pha loãng, V: thể tích cấy (mL)', vars: { N: 45, D: 1000, V: 0.1 } },
        { id: 2, name: 'Hiệu suất thu hồi chiết xuất (%)', formula: '(m_thu / m_mau) * 100', desc: 'm_thu: khối lượng cao chiết (g), m_mau: khối lượng mẫu khô (g)', vars: { m_thu: 4.2, m_mau: 50 } },
        { id: 3, name: 'Nồng độ DNA từ OD260 (ng/µL)', formula: 'OD260 * 50 * DF', desc: 'OD260: độ hấp thụ ở 260nm, DF: hệ số pha loãng', vars: { OD260: 0.42, DF: 10 } },
      ];
    } catch (e) {
      return [];
    }
  });

  const [selectedFormulaId, setSelectedFormulaId] = useState(1);
  const [newName, setNewName] = useState('');
  const [newFormula, setNewFormula] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const safeEvaluate = (rawExpr, varsObj = {}) => {
    try {
      let cleaned = rawExpr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/\^/g, '**')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/log10\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(');

      const keys = Object.keys(varsObj).sort((a, b) => b.length - a.length);
      for (const k of keys) {
        const val = parseFloat(varsObj[k]);
        if (isNaN(val)) return 'Thiếu biến';
        cleaned = cleaned.replace(new RegExp(`\\b${k}\\b`, 'g'), `(${val})`);
      }
      if (!/^[0-9+\-*/().\sMathsqrtlog]+$/.test(cleaned)) return 'Biểu thức không hợp lệ';
      // eslint-disable-next-line no-new-func
      const res = Function(`"use strict"; return (${cleaned})`)();
      return typeof res === 'number' && isFinite(res) ? Number(res.toPrecision(6)).toString() : 'Lỗi phép tính';
    } catch (e) {
      return 'Lỗi cú pháp';
    }
  };

  const handleCreateFormula = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newFormula.trim()) return;
    const matches = newFormula.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
    const reserved = ['Math', 'sqrt', 'log10', 'ln'];
    const vars = {};
    matches.filter(m => !reserved.includes(m)).forEach(v => { vars[v] = 1; });

    const created = {
      id: Date.now(),
      name: newName.trim(),
      formula: newFormula.trim(),
      desc: newDesc.trim() || 'Công thức tùy chỉnh',
      vars,
    };
    const updated = [created, ...savedFormulas];
    setSavedFormulas(updated);
    localStorage.setItem('zolab_custom_formulas', JSON.stringify(updated));
    setSelectedFormulaId(created.id);
    setNewName(''); setNewFormula(''); setNewDesc('');
    setShowAddForm(false);
  };

  const activeFormula = savedFormulas.find(f => f.id === selectedFormulaId) || savedFormulas[0];

  const updateVarValue = (varKey, val) => {
    const updated = savedFormulas.map(f =>
      f.id === activeFormula.id ? { ...f, vars: { ...f.vars, [varKey]: val } } : f
    );
    setSavedFormulas(updated);
    localStorage.setItem('zolab_custom_formulas', JSON.stringify(updated));
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Cột trái: Máy tính biểu thức khoa học nhanh */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Calculator className="text-emerald-600" size={18} /> Máy tính khoa học nhanh
          </h3>
          <div className="p-3.5 rounded-2xl bg-slate-900 text-white space-y-1">
            <input
              value={expr}
              onChange={e => setExpr(e.target.value)}
              className="w-full bg-transparent text-xs font-mono text-slate-300 outline-none"
              placeholder="Nhập biểu thức..."
            />
            <div className="text-right text-2xl font-extrabold font-mono text-emerald-400 truncate">
              = {safeEvaluate(expr)}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-xs font-bold">
            {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')'].map(btn => (
              <button
                key={btn}
                onClick={() => setExpr(prev => prev + btn)}
                className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono"
              >
                {btn}
              </button>
            ))}
            <button onClick={() => setExpr(prev => prev + '+')} className="py-2 rounded-xl bg-emerald-50 text-emerald-700 font-mono">+</button>
            <button onClick={() => setExpr(prev => prev + 'sqrt(')} className="py-2 rounded-xl bg-emerald-50 text-emerald-700 font-mono">√x</button>
            <button onClick={() => setExpr(prev => prev + 'log10(')} className="py-2 rounded-xl bg-emerald-50 text-emerald-700 font-mono">log</button>
            <button onClick={() => setExpr('')} className="py-2 rounded-xl bg-rose-50 text-rose-600">Xóa</button>
          </div>
        </div>

        {/* Cột phải: Thư viện công thức tự định nghĩa */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-base text-slate-900">Công thức phòng Lab tùy chỉnh</h3>
              <p className="text-xs text-slate-500">Lưu công thức riêng và nhập thông số biến để tính lặp lại.</p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
            >
              <Plus size={14} /> Tạo công thức
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleCreateFormula} className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2.5 text-xs">
              <input
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Tên công thức (VD: Tính nồng độ tế bào/mL)..."
                className="w-full p-2 rounded-xl border border-slate-200 bg-white font-bold"
              />
              <input
                value={newFormula}
                onChange={e => setNewFormula(e.target.value)}
                placeholder="Biểu thức biến số (VD: (so_tb / 4) * 10000 * he_so)..."
                className="w-full p-2 rounded-xl border border-slate-200 bg-white font-mono"
              />
              <input
                value={newDesc}
                onChange={e => setNewDesc(e.target.value)}
                placeholder="Chú thích ý nghĩa các biến..."
                className="w-full p-2 rounded-xl border border-slate-200 bg-white"
              />
              <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold">
                Lưu công thức mới
              </button>
            </form>
          )}

          {/* Thẻ chọn công thức */}
          <div className="flex flex-wrap gap-1.5">
            {savedFormulas.map(f => (
              <button
                key={f.id}
                onClick={() => setSelectedFormulaId(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  activeFormula?.id === f.id
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-500'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>

          {activeFormula && (
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{activeFormula.name}</h4>
                  <code className="text-xs font-mono text-emerald-700 font-bold">{activeFormula.formula}</code>
                  <p className="text-[11px] text-slate-500 mt-0.5">{activeFormula.desc}</p>
                </div>
                {savedFormulas.length > 1 && (
                  <button
                    onClick={() => {
                      const next = savedFormulas.filter(item => item.id !== activeFormula.id);
                      setSavedFormulas(next);
                      localStorage.setItem('zolab_custom_formulas', JSON.stringify(next));
                    }}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {Object.entries(activeFormula.vars || {}).map(([k, val]) => (
                  <div key={k} className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <label className="text-[11px] font-mono font-bold text-slate-500 block">{k}</label>
                    <input
                      type="number"
                      step="any"
                      value={val}
                      onChange={e => updateVarValue(k, e.target.value)}
                      className="w-full font-bold text-sm text-slate-900 outline-none mt-0.5"
                    />
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-emerald-600 text-white flex items-center justify-between">
                <span className="text-xs font-bold">Kết quả tính toán:</span>
                <span className="text-lg font-extrabold font-mono">{safeEvaluate(activeFormula.formula, activeFormula.vars)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 21. THƯ VIỆN AXIT AMIN & TÍNH MW PEPTIDE ==================== */
function AminoAcidWorkspace() {
  const [filterType, setFilterType] = useState('all');
  const [peptideSeq, setPeptideSeq] = useState('MAVKWLG');

  const aminoAcids = [
    { c1: 'A', c3: 'Ala', name: 'Alanine', mw: 89.09, pi: 6.00, type: 'nonpolar', label: 'Không phân cực' },
    { c1: 'R', c3: 'Arg', name: 'Arginine', mw: 174.20, pi: 10.76, type: 'basic', label: 'Kiềm (+)' },
    { c1: 'N', c3: 'Asn', name: 'Asparagine', mw: 132.12, pi: 5.41, type: 'polar', label: 'Phân cực' },
    { c1: 'D', c3: 'Asp', name: 'Aspartic acid', mw: 133.10, pi: 2.77, type: 'acidic', label: 'Axit (-)' },
    { c1: 'C', c3: 'Cys', name: 'Cysteine', mw: 121.16, pi: 5.07, type: 'polar', label: 'Phân cực' },
    { c1: 'E', c3: 'Glu', name: 'Glutamic acid', mw: 147.13, pi: 3.22, type: 'acidic', label: 'Axit (-)' },
    { c1: 'Q', c3: 'Gln', name: 'Glutamine', mw: 146.15, pi: 5.65, type: 'polar', label: 'Phân cực' },
    { c1: 'G', c3: 'Gly', name: 'Glycine', mw: 75.07, pi: 5.97, type: 'nonpolar', label: 'Không phân cực' },
    { c1: 'H', c3: 'His', name: 'Histidine', mw: 155.16, pi: 7.59, type: 'basic', label: 'Kiềm (+)' },
    { c1: 'I', c3: 'Ile', name: 'Isoleucine', mw: 131.17, pi: 6.02, type: 'nonpolar', label: 'Không phân cực' },
    { c1: 'L', c3: 'Leu', name: 'Leucine', mw: 131.17, pi: 5.98, type: 'nonpolar', label: 'Không phân cực' },
    { c1: 'K', c3: 'Lys', name: 'Lysine', mw: 146.19, pi: 9.74, type: 'basic', label: 'Kiềm (+)' },
    { c1: 'M', c3: 'Met', name: 'Methionine', mw: 149.21, pi: 5.74, type: 'nonpolar', label: 'Không phân cực' },
    { c1: 'F', c3: 'Phe', name: 'Phenylalanine', mw: 165.19, pi: 5.48, type: 'aromatic', label: 'Vòng thơm' },
    { c1: 'P', c3: 'Pro', name: 'Proline', mw: 115.13, pi: 6.30, type: 'nonpolar', label: 'Không phân cực' },
    { c1: 'S', c3: 'Ser', name: 'Serine', mw: 105.09, pi: 5.68, type: 'polar', label: 'Phân cực' },
    { c1: 'T', c3: 'Thr', name: 'Threonine', mw: 119.12, pi: 5.60, type: 'polar', label: 'Phân cực' },
    { c1: 'W', c3: 'Trp', name: 'Tryptophan', mw: 204.23, pi: 5.89, type: 'aromatic', label: 'Vòng thơm' },
    { c1: 'Y', c3: 'Tyr', name: 'Tyrosine', mw: 181.19, pi: 5.66, type: 'aromatic', label: 'Vòng thơm' },
    { c1: 'V', c3: 'Val', name: 'Valine', mw: 117.15, pi: 5.96, type: 'nonpolar', label: 'Không phân cực' },
  ];

  const typeColors = {
    nonpolar: 'bg-amber-50 text-amber-800 border-amber-200',
    polar: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    basic: 'bg-sky-50 text-sky-800 border-sky-200',
    acidic: 'bg-rose-50 text-rose-800 border-rose-200',
    aromatic: 'bg-purple-50 text-purple-800 border-purple-200',
  };

  // Tính khối lượng phân tử chuỗi peptide (trừ đi (n - 1) phân tử nước 18.015 Da)
  const cleanSeq = peptideSeq.toUpperCase().replace(/[^A-Z]/g, '');
  let totalMw = 0;
  let validCount = 0;
  for (const ch of cleanSeq) {
    const found = aminoAcids.find(a => a.c1 === ch);
    if (found) {
      totalMw += found.mw;
      validCount += 1;
    }
  }
  const peptideMw = validCount > 0 ? totalMw - (validCount - 1) * 18.015 : 0;

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Máy tính nhanh MW chuỗi Peptide */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Thư viện 20 Axit Amin & Tính khối lượng Peptide</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-bold text-emerald-900 block">Nhập chuỗi axit amin (mã 1 chữ cái, VD: MAVKWLG):</label>
            <input
              value={peptideSeq}
              onChange={e => setPeptideSeq(e.target.value)}
              placeholder="Nhập dãy ký tự 1 chữ..."
              className="w-full p-2.5 rounded-xl border border-emerald-300 bg-white font-mono font-bold uppercase text-sm tracking-wider"
            />
          </div>
          <div className="p-3 rounded-xl bg-white border border-emerald-200 text-right">
            <span className="text-[11px] text-slate-500 block">Chiều dài: <strong>{validCount} aa</strong></span>
            <strong className="text-lg font-extrabold text-emerald-700 font-mono">
              {peptideMw.toFixed(2)} Da ({(peptideMw / 1000).toFixed(3)} kDa)
            </strong>
          </div>
        </div>

        {/* Bộ lọc nhóm tính chất */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {[
            { id: 'all', label: 'Tất cả (20)' },
            { id: 'nonpolar', label: 'Không phân cực' },
            { id: 'polar', label: 'Phân cực' },
            { id: 'basic', label: 'Kiềm (+)' },
            { id: 'acidic', label: 'Axit (-)' },
            { id: 'aromatic', label: 'Vòng thơm' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                filterType === f.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lưới 20 axit amin */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        {aminoAcids
          .filter(a => filterType === 'all' || a.type === filterType)
          .map(aa => (
            <div key={aa.c1} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-slate-900 text-white font-extrabold text-base flex items-center justify-center font-mono">
                  {aa.c1}
                </span>
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                  {aa.c3}
                </span>
              </div>
              <div>
                <strong className="text-sm text-slate-900 block">{aa.name}</strong>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold border ${typeColors[aa.type]}`}>
                  {aa.label}
                </span>
              </div>
              <div className="pt-1.5 border-t border-slate-100 flex justify-between text-[11px] text-slate-500 font-mono">
                <span>MW: {aa.mw}</span>
                <span>pI: {aa.pi}</span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ==================== 22. BẢNG MÃ DI TRUYỀN & DỊCH MÃ (CODON TABLE) ==================== */
function CodonTableWorkspace() {
  const [seqInput, setSeqInput] = useState('ATGGCTGTGAAATGGTAA');
  const [frame, setFrame] = useState(0); // 0, 1, 2

  const codonMap = {
    UUU: 'Phe (F)', UUC: 'Phe (F)', UUA: 'Leu (L)', UUG: 'Leu (L)',
    CUU: 'Leu (L)', CUC: 'Leu (L)', CUA: 'Leu (L)', CUG: 'Leu (L)',
    AUU: 'Ile (I)', AUC: 'Ile (I)', AUA: 'Ile (I)', AUG: 'Met (M) [Start]',
    GUU: 'Val (V)', GUC: 'Val (V)', GUA: 'Val (V)', GUG: 'Val (V)',
    UCU: 'Ser (S)', UCC: 'Ser (S)', UCA: 'Ser (S)', UCG: 'Ser (S)',
    CCU: 'Pro (P)', CCC: 'Pro (P)', CCA: 'Pro (P)', CCG: 'Pro (P)',
    ACU: 'Thr (T)', ACC: 'Thr (T)', ACA: 'Thr (T)', ACG: 'Thr (T)',
    GCU: 'Ala (A)', GCC: 'Ala (A)', GCA: 'Ala (A)', GCG: 'Ala (A)',
    UAU: 'Tyr (Y)', UAC: 'Tyr (Y)', UAA: 'STOP (*)', UAG: 'STOP (*)',
    CAU: 'His (H)', CAC: 'His (H)', CAA: 'Gln (Q)', CAG: 'Gln (Q)',
    AAU: 'Asn (N)', AAC: 'Asn (N)', AAA: 'Lys (K)', AAG: 'Lys (K)',
    GAU: 'Asp (D)', GAC: 'Asp (D)', GAA: 'Glu (E)', GAG: 'Glu (E)',
    UGU: 'Cys (C)', UGC: 'Cys (C)', UGA: 'STOP (*)', UGG: 'Trp (W)',
    CGU: 'Arg (R)', CGC: 'Arg (R)', CGA: 'Arg (R)', CGG: 'Arg (R)',
    AGU: 'Ser (S)', AGC: 'Ser (S)', AGA: 'Arg (R)', AGG: 'Arg (R)',
    GGU: 'Gly (G)', GGC: 'Gly (G)', GGA: 'Gly (G)', GGG: 'Gly (G)',
  };

  // Chuyển DNA (T) sang mRNA (U) theo chiều 5' -> 3'
  const cleanRna = seqInput.toUpperCase().replace(/[^AUGCT]/g, '').replace(/T/g, 'U');
  const triplets = [];
  for (let i = frame; i + 3 <= cleanRna.length; i += 3) {
    const c = cleanRna.slice(i, i + 3);
    triplets.push({ codon: c, aa: codonMap[c] || '?' });
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Khung dịch mã nhanh 5' -> 3' */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Bảng mã di truyền & Dịch mã DNA / mRNA</h2>
            <p className="text-xs text-slate-500">Nhập mạch mã hóa DNA hoặc mRNA theo chiều 5′→3′ để dịch mã ngay theo 3 khung đọc.</p>
          </div>
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            {[0, 1, 2].map(f => (
              <button
                key={f}
                onClick={() => setFrame(f)}
                className={`px-3 py-1 rounded-lg transition ${frame === f ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
              >
                Khung +{f + 1}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows="2"
          value={seqInput}
          onChange={e => setSeqInput(e.target.value)}
          placeholder="Nhập trình tự nucleotide 5' -> 3' (A, T/U, G, C)..."
          className="w-full p-3 rounded-xl border border-slate-200 font-mono text-sm uppercase bg-slate-50"
        />

        <div className="flex flex-wrap gap-2">
          {triplets.map((t, idx) => {
            const isStart = t.codon === 'AUG';
            const isStop = t.aa.includes('STOP');
            return (
              <div
                key={idx}
                className={`px-2.5 py-1.5 rounded-xl border text-center font-mono text-xs ${
                  isStart
                    ? 'bg-emerald-600 text-white border-emerald-700 font-bold'
                    : isStop
                    ? 'bg-rose-100 text-rose-800 border-rose-300 font-bold'
                    : 'bg-slate-50 text-slate-800 border-slate-200'
                }`}
              >
                <span className="block text-[10px] opacity-75">{t.codon}</span>
                <strong>{t.aa.replace(' [Start]', '')}</strong>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bảng tra 64 bộ ba chuẩn */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-bold text-sm text-slate-900">Bảng tra 64 bộ ba Codon chuẩn (mRNA 5′→3′)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {Object.entries(codonMap).map(([codon, aa]) => {
            const isStart = codon === 'AUG';
            const isStop = aa.includes('STOP');
            return (
              <div
                key={codon}
                className={`p-2 rounded-xl border flex items-center justify-between font-mono ${
                  isStart
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                    : isStop
                    ? 'bg-rose-50 border-rose-200 text-rose-700 font-bold'
                    : 'bg-slate-50/70 border-slate-200 text-slate-700'
                }`}
              >
                <span className="font-extrabold">{codon}</span>
                <span className="text-[11px]">{aa}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

