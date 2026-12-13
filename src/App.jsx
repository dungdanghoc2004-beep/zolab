import React, { useState, useEffect, useRef } from 'react';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import {
  FlaskConical, Droplets, Dna, Grid, Camera, Timer,
  FileText, BookOpen, LogIn, LogOut, Plus, Trash2, Play, Pause,
  RotateCcw, Upload, Home, CheckCircle2, Microscope, AlertTriangle,
  LayoutGrid, TrendingUp, Layers, Beaker
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');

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

  const tools = [
    { id: 'home', name: 'Trang chủ', desc: 'Tổng quan công cụ phòng Lab', icon: Home, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    { id: 'nanodrop', name: 'Pha mẫu NanoDrop', desc: 'Chuẩn hóa ng/µL & độ tinh sạch DNA/RNA', detail: 'Tính nhanh thể tích mẫu và nước bù cho nhiều mẫu cùng lúc, kèm đánh giá tỷ số A260/A280 và A260/A230.', icon: Microscope, color: 'bg-teal-50 text-teal-600 border-teal-200' },
    { id: 'qpcr', name: 'Master Mix PCR', desc: 'Tính thể tích phản ứng & đánh dấu đã hút', detail: 'Tự động nhân thể tích theo số mẫu, bù hao hụt % và tích chọn từng hóa chất đã hút vào tube.', icon: Dna, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    { id: 'plate', name: 'Sơ đồ khay 96 giếng', desc: 'Bố trí mẫu & đối chứng qPCR / ELISA', detail: 'Chấm màu phân loại mẫu thí nghiệm, đối chứng dương (+), NTC và thang chuẩn trực quan trên khay 8×12.', icon: LayoutGrid, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
    { id: 'curve', name: 'Đường chuẩn (qPCR/OD)', desc: 'Hồi quy tuyến tính, R² & hiệu suất E%', detail: 'Tính phương trình tuyến tính từ các điểm chuẩn, kiểm tra R², hiệu suất E% và suy ra nồng độ mẫu.', icon: TrendingUp, color: 'bg-cyan-50 text-cyan-600 border-cyan-200' },
    { id: 'gel', name: 'Gel Agarose & Ladder', desc: 'Tính cân Agarose & bản đồ thang DNA', detail: 'Tính khối lượng bột Agarose, thể tích thuốc nhuộm và đối chiếu vạch thang chuẩn 100bp / 1kb.', icon: Layers, color: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200' },
    { id: 'buffer', name: 'Pha đệm & Môi trường', desc: 'Công thức TAE, TBE, PBS, môi trường LB', detail: 'Quy đổi tự động khối lượng hóa chất theo thể tích thực tế cần pha cho các dung dịch chuẩn.', icon: Beaker, color: 'bg-green-50 text-green-600 border-green-200' },
    { id: 'molarity', name: 'Nồng độ Mol', desc: 'Tính khối lượng chất cần cân', detail: 'Quy đổi khối lượng chất rắn (g/mg) từ khối lượng phân tử MW, nồng độ M/mM/µM và thể tích.', icon: FlaskConical, color: 'bg-orange-50 text-orange-600 border-orange-200' },
    { id: 'dilution', name: 'Pha loãng', desc: 'Công thức C1V1 = C2V2', detail: 'Tính nhanh thể tích dung dịch gốc cần hút và lượng dung môi cần thêm để đạt nồng độ mong muốn.', icon: Droplets, color: 'bg-sky-50 text-sky-600 border-sky-200' },
    { id: 'neubauer', name: 'Buồng đếm Neubauer', desc: 'Đếm tế bào / bào tử kính hiển vi', detail: 'Bấm đếm bằng phím số 1–5 và tự động tính mật độ tế bào hoặc bào tử trên mL theo hệ số pha loãng.', icon: Grid, color: 'bg-lime-50 text-lime-600 border-lime-200' },
    { id: 'colony', name: 'Đếm khuẩn lạc', desc: 'Chấm đếm khuẩn lạc trên ảnh đĩa', detail: 'Tải ảnh đĩa Petri và chấm trực tiếp lên từng khuẩn lạc để đếm chính xác không trùng lặp.', icon: Camera, color: 'bg-blue-50 text-blue-600 border-blue-200' },
    { id: 'timer', name: 'Multi-Timer', desc: 'Đếm ngược đa nhiệm & báo chuông', detail: 'Chạy song song nhiều bộ đếm thời gian cho các bước ủ enzyme, ly tâm, điện di và phát chuông báo.', icon: Timer, color: 'bg-amber-50 text-amber-600 border-amber-200' },
    { id: 'protocols', name: 'Quy trình (Protocols)', desc: 'Lưu trữ protocol thí nghiệm', detail: 'Lưu trữ các bước quy trình chuẩn trên Cloud để tra cứu nhanh trên cả Máy tính và Điện thoại.', icon: FileText, color: 'bg-violet-50 text-violet-600 border-violet-200' },
    { id: 'notes', name: 'Ghi chú thí nghiệm', desc: 'Sổ tay điện tử đồng bộ Cloud', detail: 'Ghi chép nhật ký thí nghiệm, thông số chạy máy và kết quả quan sát đồng bộ theo tài khoản Google.', icon: BookOpen, color: 'bg-rose-50 text-rose-600 border-rose-200' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800">
      {/* Sidebar bên trái */}
      <aside className="w-full md:w-64 bg-white border-b md:border-r border-slate-200 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-5 flex items-center gap-3 border-b border-slate-100">
            <img src="/Zolab.png" alt="ZoLab Logo" className="w-9 h-9 rounded-xl object-cover shadow-sm" />
            <div>
              <h1 className="font-bold text-lg tracking-tight text-slate-900">ZoLab</h1>
              <p className="text-xs text-slate-400">Trợ lý phòng thí nghiệm</p>
            </div>
          </div>

          <nav className="p-3 flex md:flex-col gap-1 overflow-x-auto">
            {tools.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={17} className={isActive ? 'text-emerald-600' : 'text-slate-400'} />
                  <span>{t.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Khu vực tài khoản Google */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          {user ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img src={user.photoURL} alt="avatar" className="w-8 h-8 rounded-full border border-slate-200" />
                <div className="truncate">
                  <p className="text-xs font-semibold text-slate-800 truncate">{user.displayName}</p>
                  <p className="text-[11px] text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 size={10} /> Đã đồng bộ Cloud
                  </p>
                </div>
              </div>
              <button onClick={handleLogout} title="Đăng xuất" className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition"
            >
              <LogIn size={15} /> Đăng nhập Google để lưu dữ liệu
            </button>
          )}
        </div>
      </aside>

      {/* Nội dung chính */}
      <main className="flex-1 p-5 md:p-8 max-w-5xl mx-auto w-full">
        {activeTab === 'home' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Bảng điều khiển phòng Lab</h2>
              <p className="text-sm text-slate-500 mt-1">Di chuột vào từng công cụ để xem trước giao diện bên trong hoặc bấm để mở.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tools.filter(t => t.id !== 'home').map((t, index) => {
                const Icon = t.icon;
                const isFirstRow = index < 3; // 3 thẻ hàng đầu bung xuống dưới để không bị che

                return (
                  <div key={t.id} className="relative group">
                    {/* Thẻ chính trên Trang chủ */}
                    <button
                      onClick={() => setActiveTab(t.id)}
                      className="w-full h-full p-5 rounded-2xl border border-slate-200 text-left transition-all duration-200 hover:shadow-md hover:border-emerald-300 bg-white flex flex-col gap-3"
                    >
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${t.color}`}>
                        <Icon size={22} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">{t.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">{t.desc}</p>
                      </div>
                    </button>

                    {/* Thẻ Hover Preview tự động đổi hướng theo hàng */}
                    <div
                      className={`hidden md:block pointer-events-none opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-200 ease-out absolute z-30 left-1/2 -translate-x-1/2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 ${
                        isFirstRow
                          ? 'top-[calc(100%+10px)] -translate-y-2'
                          : 'bottom-[calc(100%+10px)] translate-y-2'
                      }`}
                    >
                      {/* Khung mô phỏng UI thu nhỏ */}
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 mb-2.5 overflow-hidden">
                        <ToolPreviewMockup id={t.id} />
                      </div>
                      <div className="px-1">
                        <h4 className="font-bold text-sm text-slate-900">{t.name}</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">{t.detail || t.desc}</p>
                      </div>
                      {/* Mũi tên trỏ đúng hướng */}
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
        {activeTab === 'plate' && <PlateLabellingTool />}
        {activeTab === 'curve' && <CalibrationCurveTool />}
        {activeTab === 'gel' && <GelLadderTool />}
        {activeTab === 'buffer' && <BufferRecipeTool />}
        {activeTab === 'molarity' && <MolarityTool />}
        {activeTab === 'dilution' && <DilutionTool />}
        {activeTab === 'neubauer' && <NeubauerTool />}
        {activeTab === 'colony' && <ColonyTool />}
        {activeTab === 'timer' && <MultiTimerTool />}
        {activeTab === 'protocols' && <CloudNotesTool user={user} type="protocols" title="Quy trình thí nghiệm (Protocols)" placeholder="Nhập tên quy trình (VD: Tách chiết RNA tổng số)..." />}
        {activeTab === 'notes' && <CloudNotesTool user={user} type="notes" title="Sổ tay ghi chú thí nghiệm" placeholder="Tiêu đề thí nghiệm hôm nay..." />}
      </main>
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

/* ==================== 2. SƠ ĐỒ KHAY 96 GIẾNG (PLATE LABELLING) ==================== */
function PlateLabellingTool() {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const cols = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const brushes = [
    { id: 'sample', label: 'Mẫu thí nghiệm', bg: 'bg-emerald-500 text-white border-emerald-600' },
    { id: 'pc', label: 'Đối chứng dương (+)', bg: 'bg-sky-500 text-white border-sky-600' },
    { id: 'ntc', label: 'Đối chứng âm (NTC)', bg: 'bg-rose-500 text-white border-rose-600' },
    { id: 'std', label: 'Thang chuẩn (STD)', bg: 'bg-amber-500 text-white border-amber-600' },
    { id: 'clear', label: 'Xóa ô', bg: 'bg-slate-100 text-slate-600 border-slate-300' },
  ];

  const [activeBrush, setActiveBrush] = useState('sample');
  const [wellLabel, setWellLabel] = useState('M1');
  const [wells, setWells] = useState({});

  const handleWellClick = (wellId) => {
    if (activeBrush === 'clear') {
      const next = { ...wells };
      delete next[wellId];
      setWells(next);
    } else {
      setWells({ ...wells, [wellId]: { type: activeBrush, text: wellLabel } });
    }
  };

  const getWellStyle = (well) => {
    if (!well) return 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100';
    const found = brushes.find(b => b.id === well.type);
    return found ? found.bg : 'bg-emerald-500 text-white';
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-4xl">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <LayoutGrid className="text-indigo-600" /> Sơ đồ khay 96 giếng (qPCR / ELISA)
        </h2>
        <button onClick={() => setWells({})} className="px-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1">
          <RotateCcw size={13} /> Xóa toàn bộ khay
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
        {brushes.map(b => (
          <button
            key={b.id}
            onClick={() => setActiveBrush(b.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              activeBrush === b.id ? 'ring-2 ring-offset-1 ring-slate-400 ' + b.bg : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {b.label}
          </button>
        ))}
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-xs font-semibold text-slate-600">Nhãn giếng:</span>
          <input
            value={wellLabel}
            onChange={e => setWellLabel(e.target.value)}
            maxLength={5}
            className="w-20 p-1.5 border rounded-lg text-xs font-bold text-center bg-white"
            placeholder="VD: M1"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="border-collapse mx-auto">
          <thead>
            <tr>
              <th className="w-7"></th>
              {cols.map(c => (
                <th key={c} className="text-xs font-bold text-slate-500 pb-1.5 text-center w-11">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r}>
                <td className="text-xs font-bold text-slate-500 pr-2 text-center">{r}</td>
                {cols.map(c => {
                  const id = `${r}${c}`;
                  const w = wells[id];
                  return (
                    <td key={id} className="p-0.5">
                      <button
                        onClick={() => handleWellClick(id)}
                        title={`Giếng ${id}`}
                        className={`w-10 h-10 rounded-full border text-[10px] font-bold flex items-center justify-center transition ${getWellStyle(w)}`}
                      >
                        {w ? w.text : id}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-400 mt-3 text-center">Đã đánh dấu: <strong>{Object.keys(wells).length}/96</strong> giếng</p>
    </div>
  );
}

/* ==================== 3. ĐƯỜNG CHUẨN & HIỆU SUẤT qPCR ==================== */
function CalibrationCurveTool() {
  const [points, setPoints] = useState([
    { id: 1, conc: '1000', ct: '18.2' },
    { id: 2, conc: '100', ct: '21.5' },
    { id: 3, conc: '10', ct: '24.9' },
    { id: 4, conc: '1', ct: '28.2' },
  ]);
  const [unknownCt, setUnknownCt] = useState('23.1');

  // Hồi quy tuyến tính y = slope * log10(conc) + intercept
  const valid = points
    .map(p => ({ x: Math.log10(parseFloat(p.conc)), y: parseFloat(p.ct) }))
    .filter(p => isFinite(p.x) && isFinite(p.y));

  let slope = 0, intercept = 0, r2 = 0, efficiency = 0, unknownConc = 0;

  if (valid.length >= 2) {
    const n = valid.length;
    const sumX = valid.reduce((a, b) => a + b.x, 0);
    const sumY = valid.reduce((a, b) => a + b.y, 0);
    const sumXY = valid.reduce((a, b) => a + b.x * b.y, 0);
    const sumX2 = valid.reduce((a, b) => a + b.x * b.x, 0);
    const sumY2 = valid.reduce((a, b) => a + b.y * b.y, 0);

    slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    intercept = (sumY - slope * sumX) / n;

    const num = n * sumXY - sumX * sumY;
    const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    r2 = den !== 0 ? Math.pow(num / den, 2) : 0;

    if (slope < 0) {
      efficiency = (Math.pow(10, -1 / slope) - 1) * 100;
    }

    const uCt = parseFloat(unknownCt);
    if (isFinite(uCt) && slope !== 0) {
      unknownConc = Math.pow(10, (uCt - intercept) / slope);
    }
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-3xl">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <TrendingUp className="text-cyan-600" /> Đường chuẩn & Hiệu suất khuếch đại qPCR
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 text-xs">
                <th className="p-2 rounded-tl-lg">Nồng độ chuẩn (copies/µL)</th>
                <th className="p-2">Giá trị Ct</th>
                <th className="p-2 w-8 rounded-tr-lg"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {points.map(p => (
                <tr key={p.id}>
                  <td className="p-1.5">
                    <input type="number" value={p.conc} onChange={e => setPoints(points.map(item => item.id === p.id ? { ...item, conc: e.target.value } : item))} className="w-full p-1.5 border rounded-lg text-sm" />
                  </td>
                  <td className="p-1.5">
                    <input type="number" step="0.01" value={p.ct} onChange={e => setPoints(points.map(item => item.id === p.id ? { ...item, ct: e.target.value } : item))} className="w-full p-1.5 border rounded-lg text-sm" />
                  </td>
                  <td className="p-1.5 text-center">
                    <button onClick={() => setPoints(points.filter(item => item.id !== p.id))} className="text-slate-400 hover:text-rose-500">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={() => setPoints([...points, { id: Date.now(), conc: '0.1', ct: '31.5' }])} className="mt-3 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1">
            <Plus size={14} /> Thêm điểm chuẩn
          </button>
        </div>

        <div className="space-y-3">
          <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-xl space-y-2">
            <p className="text-xs text-cyan-800 font-semibold">Phương trình: <code className="bg-white px-1.5 py-0.5 rounded">Ct = {slope.toFixed(3)}·log₁₀(C) + {intercept.toFixed(2)}</code></p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-white p-2.5 rounded-lg border border-cyan-100">
                <span className="text-[11px] text-slate-500 block">Hệ số R² (chuẩn &gt; 0.99)</span>
                <strong className={`text-lg ${r2 >= 0.99 ? 'text-emerald-600' : 'text-amber-600'}`}>{r2.toFixed(4)}</strong>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-cyan-100">
                <span className="text-[11px] text-slate-500 block">Hiệu suất E% (90–110%)</span>
                <strong className={`text-lg ${efficiency >= 90 && efficiency <= 110 ? 'text-emerald-600' : 'text-amber-600'}`}>{efficiency.toFixed(1)}%</strong>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tính nồng độ mẫu từ giá trị Ct đo được:</label>
            <div className="flex items-center gap-2">
              <input type="number" step="0.01" value={unknownCt} onChange={e => setUnknownCt(e.target.value)} className="w-28 p-2 border rounded-lg text-sm font-bold bg-white" placeholder="Nhập Ct" />
              <div className="text-sm">
                <span className="text-slate-500 text-xs block">Nồng độ suy ra:</span>
                <strong className="text-emerald-700">{unknownConc.toExponential(2)} copies/µL</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 4. GEL AGAROSE & THANG CHUẨN DNA ==================== */
function GelLadderTool() {
  const [gelPercent, setGelPercent] = useState('1.5');
  const [bufferVol, setBufferVol] = useState('50');
  const [ladderType, setLadderType] = useState('100bp');

  const agaroseGrams = ((parseFloat(gelPercent) || 0) / 100) * (parseFloat(bufferVol) || 0);

  const ladders = {
    '100bp': [1500, 1000, 900, 800, 700, 600, 500, 400, 300, 200, 100],
    '1kb': [10000, 8000, 6000, 5000, 4000, 3000, 2500, 2000, 1500, 1000, 750, 500, 250],
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Layers className="text-fuchsia-600" /> Tính pha bản Gel Agarose
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nồng độ Gel mong muốn (%)</label>
            <input type="number" step="0.1" value={gelPercent} onChange={e => setGelPercent(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" />
            <p className="text-[11px] text-slate-400 mt-1">Gợi ý: 0.8–1.0% (DNA &gt; 1kb), 1.5–2.0% (sản phẩm PCR 100–800 bp).</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Thể tích đệm TAE / TBE 1X (mL)</label>
            <input type="number" value={bufferVol} onChange={e => setBufferVol(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" />
          </div>
          <div className="p-4 bg-fuchsia-50 border border-fuchsia-200 rounded-xl">
            <p className="text-xs text-fuchsia-800 font-medium">Khối lượng bột Agarose cần cân:</p>
            <p className="text-2xl font-bold text-fuchsia-950 mt-1">{agaroseGrams.toFixed(2)} g</p>
            <p className="text-xs text-fuchsia-700 mt-1">Thuốc nhuộm (GelRed/RedSafe 10.000X): ~<strong>{((parseFloat(bufferVol) || 0) * 0.05).toFixed(1)} µL</strong></p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-slate-900">Bản đồ thang chuẩn DNA</h2>
          <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-semibold">
            {['100bp', '1kb'].map(t => (
              <button key={t} onClick={() => setLadderType(t)} className={`px-2.5 py-1 rounded-md ${ladderType === t ? 'bg-white text-fuchsia-700 shadow-sm' : 'text-slate-500'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-slate-900 p-4 rounded-xl flex flex-col gap-1.5">
          {ladders[ladderType].map(bp => {
            const isBright = bp === 500 || bp === 1000 || bp === 3000;
            return (
              <div key={bp} className="flex items-center justify-between text-xs">
                <div className={`w-28 rounded-sm ${isBright ? 'h-1.5 bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'h-0.5 bg-emerald-500/70'}`} />
                <span className={`font-mono ${isBright ? 'text-emerald-300 font-bold' : 'text-slate-400'}`}>{bp} bp</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== 5. PHA ĐỆM & MÔI TRƯỜNG (MEDIUM / BUFFER) ==================== */
function BufferRecipeTool() {
  const recipes = [
    {
      id: 'tae50',
      name: 'Đệm TAE 50X (Stock)',
      desc: 'Đệm chạy điện di DNA (pha loãng 1X trước khi dùng)',
      items: [
        { name: 'Tris base', amountPerLiter: 242, unit: 'g' },
        { name: 'Acetic acid băng (Glacial)', amountPerLiter: 57.1, unit: 'mL' },
        { name: 'EDTA 0.5M (pH 8.0)', amountPerLiter: 100, unit: 'mL' },
      ]
    },
    {
      id: 'pbs10',
      name: 'Đệm PBS 10X (pH 7.4)',
      desc: 'Đệm rửa tế bào, mô và pha loãng mẫu sinh học',
      items: [
        { name: 'NaCl', amountPerLiter: 80, unit: 'g' },
        { name: 'KCl', amountPerLiter: 2, unit: 'g' },
        { name: 'Na₂HPO₄', amountPerLiter: 14.4, unit: 'g' },
        { name: 'KH₂PO₄', amountPerLiter: 2.4, unit: 'g' },
      ]
    },
    {
      id: 'lb',
      name: 'Môi trường LB (Luria-Bertani)',
      desc: 'Nuôi cấy vi khuẩn E. coli (thêm 15g Agar/L nếu đổ đĩa thạch)',
      items: [
        { name: 'Tryptone', amountPerLiter: 10, unit: 'g' },
        { name: 'Yeast Extract', amountPerLiter: 5, unit: 'g' },
        { name: 'NaCl', amountPerLiter: 10, unit: 'g' },
      ]
    }
  ];

  const [selectedId, setSelectedId] = useState('tae50');
  const [targetMl, setTargetMl] = useState('500');

  const current = recipes.find(r => r.id === selectedId);
  const factor = (parseFloat(targetMl) || 0) / 1000;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Beaker className="text-green-600" /> Công thức pha đệm & môi trường vi sinh
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Chọn công thức chuẩn</label>
          <select value={selectedId} onChange={e => setSelectedId(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm bg-white font-semibold">
            {recipes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Thể tích cần pha (mL)</label>
          <input type="number" value={targetMl} onChange={e => setTargetMl(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm font-semibold" />
        </div>
      </div>

      <p className="text-xs text-slate-500 mb-3">{current.desc}</p>

      <div className="border rounded-xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-xs text-slate-600">
            <tr>
              <th className="p-2.5">Thành phần hóa chất</th>
              <th className="p-2.5 bg-green-50 text-green-800">Lượng cần cho {targetMl} mL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {current.items.map((item, idx) => (
              <tr key={idx}>
                <td className="p-2.5 font-medium">{item.name}</td>
                <td className="p-2.5 font-bold text-green-700 bg-green-50/40">
                  {(item.amountPerLiter * factor).toFixed(2)} {item.unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 mt-3">*Hòa tan hóa chất trong khoảng 70% nước cất, chỉnh pH nếu cần rồi định mức vừa đủ <strong>{targetMl} mL</strong>.</p>
    </div>
  );
}

/* ==================== 6. TÍNH NỒNG ĐỘ MOL ==================== */
function MolarityTool() {
  const [mw, setMw] = useState('58.44');
  const [conc, setConc] = useState('1');
  const [concUnit, setConcUnit] = useState('1');
  const [vol, setVol] = useState('100');
  const [volUnit, setVolUnit] = useState('1e-3');

  const massGrams = (parseFloat(mw) || 0) * ((parseFloat(conc) || 0) * parseFloat(concUnit)) * ((parseFloat(vol) || 0) * parseFloat(volUnit));

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-xl">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><FlaskConical className="text-orange-500" /> Tính khối lượng pha dung dịch (Molarity)</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Khối lượng phân tử - MW (g/mol)</label>
          <input type="number" value={mw} onChange={e => setMw(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" placeholder="VD: 58.44 (NaCl)" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nồng độ mong muốn</label>
            <input type="number" value={conc} onChange={e => setConc(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Đơn vị</label>
            <select value={concUnit} onChange={e => setConcUnit(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm bg-white">
              <option value="1">M (mol/L)</option>
              <option value="1e-3">mM</option>
              <option value="1e-6">µM</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Thể tích cần pha</label>
            <input type="number" value={vol} onChange={e => setVol(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Đơn vị</label>
            <select value={volUnit} onChange={e => setVolUnit(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm bg-white">
              <option value="1">Lít (L)</option>
              <option value="1e-3">mL</option>
              <option value="1e-6">µL</option>
            </select>
          </div>
        </div>
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl mt-4">
          <p className="text-xs text-orange-700 font-medium">Khối lượng chất rắn cần cân:</p>
          <p className="text-2xl font-bold text-orange-900 mt-1">
            {massGrams >= 1 ? `${massGrams.toFixed(4)} g` : `${(massGrams * 1000).toFixed(3)} mg`}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ==================== 7. TÍNH PHA LOÃNG C1V1 = C2V2 ==================== */
function DilutionTool() {
  const [c1, setC1] = useState('10');
  const [c2, setC2] = useState('1');
  const [v2, setV2] = useState('50');

  const v1 = (parseFloat(c1) || 0) > 0 ? ((parseFloat(c2) || 0) * (parseFloat(v2) || 0)) / parseFloat(c1) : 0;
  const solvent = Math.max(0, (parseFloat(v2) || 0) - v1);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-xl">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Droplets className="text-sky-500" /> Tính độ pha loãng (C₁V₁ = C₂V₂)</h2>
      <p className="text-xs text-slate-500 mb-4">*Lưu ý: Nhập C₁ và C₂ cùng một đơn vị nồng độ (VD: đều là X, mM, hoặc ng/µL).</p>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Nồng độ dung dịch gốc (C₁)</label>
          <input type="number" value={c1} onChange={e => setC1(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Nồng độ sau pha loãng (C₂)</label>
          <input type="number" value={c2} onChange={e => setC2(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Thể tích tổng cần pha (V₂ - mL hoặc µL)</label>
          <input type="number" value={v2} onChange={e => setV2(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" />
        </div>
        <div className="p-4 bg-sky-50 border border-sky-200 rounded-xl grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-sky-700">Hút dung dịch gốc (V₁):</p>
            <p className="text-xl font-bold text-sky-900 mt-1">{v1.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-sky-700">Thêm dung môi / nước:</p>
            <p className="text-xl font-bold text-sky-900 mt-1">{solvent.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 8. BUỒNG ĐẾM NEUBAUER ==================== */
function NeubauerTool() {
  const [squares, setSquares] = useState([0, 0, 0, 0, 0]);
  const [dilution, setDilution] = useState(1);
  const [squareType, setSquareType] = useState('1e4');

  const increment = (idx) => {
    const next = [...squares];
    next[idx] += 1;
    setSquares(next);
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        increment(parseInt(e.key) - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const totalCells = squares.reduce((a, b) => a + b, 0);
  const avgPerSquare = totalCells / squares.length;
  const density = squareType === '1e4'
    ? avgPerSquare * (parseFloat(dilution) || 1) * 10000
    : totalCells * (parseFloat(dilution) || 1) * 50000;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2"><Grid className="text-lime-600" /> Buồng đếm Neubauer Improved</h2>
        <button onClick={() => setSquares([0, 0, 0, 0, 0])} className="px-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1">
          <RotateCcw size={13} /> Đặt lại 0
        </button>
      </div>
      <p className="text-xs text-slate-500 mb-4">Mẹo: Bấm trực tiếp vào từng ô bên dưới hoặc nhấn phím số <strong>1, 2, 3, 4, 5</strong> trên bàn phím để đếm nhanh.</p>

      <div className="grid grid-cols-5 gap-3 mb-5">
        {squares.map((count, i) => (
          <button
            key={i}
            onClick={() => increment(i)}
            className="p-4 rounded-2xl border-2 border-lime-200 bg-lime-50/50 hover:bg-lime-100 active:scale-95 transition flex flex-col items-center"
          >
            <span className="text-xs font-semibold text-lime-700">Ô số {i + 1}</span>
            <span className="text-3xl font-extrabold text-slate-900 my-1">{count}</span>
            <span className="text-[10px] text-slate-400">Phím [{i + 1}]</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Loại ô lưới đếm trên buồng Neubauer</label>
          <select value={squareType} onChange={e => setSquareType(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm bg-white">
            <option value="1e4">Ô lớn 1×1 mm (4 góc + giữa) — Nhân 10⁴</option>
            <option value="2.5e5">5 ô trung bình vùng giữa (bào tử/vi nấm) — Tổng × 5×10⁴</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Hệ số pha loãng (Dilution Factor)</label>
          <input type="number" value={dilution} onChange={e => setDilution(e.target.value)} className="w-full p-2.5 border rounded-xl text-sm" />
        </div>
      </div>

      <div className="p-4 bg-lime-50 border border-lime-200 rounded-xl flex flex-wrap justify-between items-center gap-4">
        <div>
          <p className="text-xs text-lime-800">Tổng số đếm được: <strong>{totalCells}</strong> (TB: {avgPerSquare.toFixed(1)}/ô)</p>
          <p className="text-xs text-lime-700 mt-1">Mật độ ước tính:</p>
          <p className="text-2xl font-bold text-lime-950">{density.toExponential(2)} <span className="text-sm font-normal">tế bào (bào tử)/mL</span></p>
        </div>
      </div>
    </div>
  );
}

/* ==================== 9. ĐẾM KHUẨN LẠC TỪ ẢNH ==================== */
function ColonyTool() {
  const [imageSrc, setImageSrc] = useState(null);
  const [points, setPoints] = useState([]);
  const imgRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageSrc(URL.createObjectURL(file));
      setPoints([]);
    }
  };

  const handleImageClick = (e) => {
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPoints([...points, { x, y }]);
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-3xl">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2"><Camera className="text-blue-600" /> Đếm khuẩn lạc từ ảnh đĩa Petri</h2>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-xl text-sm font-bold">
            Tổng: {points.length} khuẩn lạc
          </span>
          {points.length > 0 && (
            <>
              <button onClick={() => setPoints(points.slice(0, -1))} className="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg">Hoàn tác</button>
              <button onClick={() => setPoints([])} className="px-2.5 py-1.5 text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg">Xóa hết</button>
            </>
          )}
        </div>
      </div>

      {!imageSrc ? (
        <label className="border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition">
          <Upload size={32} className="text-slate-400 mb-2" />
          <span className="text-sm font-semibold text-slate-700">Chọn ảnh đĩa Petri từ máy tính / điện thoại</span>
          <span className="text-xs text-slate-400 mt-1">Hỗ trợ JPG, PNG</span>
          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        </label>
      ) : (
        <div>
          <div className="relative inline-block overflow-hidden rounded-xl border border-slate-200 cursor-crosshair select-none">
            <img ref={imgRef} src={imageSrc} alt="Petri dish" onClick={handleImageClick} className="max-h-[500px] w-auto block" />
            {points.map((pt, idx) => (
              <span
                key={idx}
                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                className="absolute w-3.5 h-3.5 -ml-1.5 -mt-1.5 bg-rose-500 border-2 border-white rounded-full shadow pointer-events-none"
              />
            ))}
          </div>
          <div className="mt-3">
            <label className="text-xs text-blue-600 font-semibold cursor-pointer hover:underline">
              Tải ảnh khác lên
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 10. MULTI-TIMER ĐA NHIỆM ==================== */
function MultiTimerTool() {
  const [timers, setTimers] = useState([
    { id: 1, label: 'Ủ enzyme / Kháng thể', duration: 900, remaining: 900, running: false },
    { id: 2, label: 'Chạy điện di gel Agarose', duration: 1800, remaining: 1800, running: false },
  ]);
  const [newLabel, setNewLabel] = useState('');
  const [newMins, setNewMins] = useState('5');

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(prev => prev.map(t => {
        if (!t.running) return t;
        if (t.remaining <= 1) {
          try { new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play(); } catch (e) {}
          return { ...t, remaining: 0, running: false };
        }
        return { ...t, remaining: t.remaining - 1 };
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const addTimer = (e) => {
    e.preventDefault();
    const secs = Math.max(1, Math.round((parseFloat(newMins) || 1) * 60));
    setTimers([...timers, { id: Date.now(), label: newLabel || 'Bước thí nghiệm', duration: secs, remaining: secs, running: false }]);
    setNewLabel('');
  };

  const formatTime = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Timer className="text-amber-500" /> Bộ đếm thời gian đa nhiệm (Multi-Timer)</h2>
      <form onSubmit={addTimer} className="flex flex-wrap gap-2 mb-6">
        <input value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="Tên bước (VD: Ly tâm 10.000 rpm)" className="flex-1 p-2.5 border rounded-xl text-sm" />
        <input type="number" step="0.5" value={newMins} onChange={e => setNewMins(e.target.value)} className="w-24 p-2.5 border rounded-xl text-sm" placeholder="Phút" />
        <button type="submit" className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold flex items-center gap-1">
          <Plus size={16} /> Thêm
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {timers.map(t => (
          <div key={t.id} className={`p-4 rounded-2xl border ${t.remaining === 0 ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex justify-between items-start">
              <h3 className="font-semibold text-sm text-slate-800">{t.label}</h3>
              <button onClick={() => setTimers(timers.filter(item => item.id !== t.id))} className="text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
            </div>
            <p className={`text-3xl font-mono font-bold my-3 ${t.remaining === 0 ? 'text-rose-600 animate-pulse' : 'text-slate-900'}`}>
              {formatTime(t.remaining)}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setTimers(timers.map(item => item.id === t.id ? { ...item, running: !item.running } : item))}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 text-white ${t.running ? 'bg-amber-600' : 'bg-emerald-600'}`}
              >
                {t.running ? <><Pause size={13} /> Tạm dừng</> : <><Play size={13} /> Chạy</>}
              </button>
              <button
                onClick={() => setTimers(timers.map(item => item.id === t.id ? { ...item, remaining: item.duration, running: false } : item))}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs hover:bg-slate-100"
              >
                <RotateCcw size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 11 & 12. SỔ TAY PROTOCOL & GHI CHÚ ĐỒNG BỘ CLOUD ==================== */
function CloudNotesTool({ user, type, title, placeholder }) {
  const [items, setItems] = useState([]);
  const [heading, setHeading] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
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
          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
            <span className="line-through text-slate-400">✓ Forward Primer</span>
            <span className="font-bold text-emerald-700">8.80 µL</span>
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
          <div className="h-12 bg-white rounded border border-cyan-100 p-1.5 flex items-end justify-between gap-1">
            {[25, 45, 68, 92].map((h, i) => (
              <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-cyan-500/80 rounded-t" />
            ))}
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
    case 'buffer':
      return (
        <div className="space-y-1 text-[10px]">
          <div className="font-bold text-green-800 bg-green-100/80 px-2 py-0.5 rounded">Đệm TAE 50X (500 mL)</div>
          <div className="flex justify-between bg-white px-2 py-1 rounded border border-slate-100">
            <span>Tris base</span><span className="font-bold text-green-700">121.00 g</span>
          </div>
          <div className="flex justify-between bg-white px-2 py-1 rounded border border-slate-100">
            <span>EDTA 0.5M</span><span className="font-bold text-green-700">50.00 mL</span>
          </div>
        </div>
      );
    case 'molarity':
      return (
        <div className="space-y-1.5 text-[10px]">
          <div className="flex justify-between bg-white px-2 py-1 rounded border border-slate-100">
            <span>NaCl (MW 58.44)</span><span>1 M • 100 mL</span>
          </div>
          <div className="bg-orange-100/80 text-orange-900 font-bold px-2 py-1.5 rounded text-center">
            Cần cân: 5.8440 g
          </div>
        </div>
      );
    case 'dilution':
      return (
        <div className="space-y-1.5 text-[10px]">
          <div className="text-center font-bold text-sky-800">C₁V₁ = C₂V₂ (10X → 1X)</div>
          <div className="grid grid-cols-2 gap-1.5 text-center">
            <div className="bg-sky-100/80 p-1.5 rounded font-bold text-sky-900">Hút gốc: 5.0 mL</div>
            <div className="bg-white border border-sky-100 p-1.5 rounded font-bold text-slate-700">Nước: 45.0 mL</div>
          </div>
        </div>
      );
    case 'neubauer':
      return (
        <div className="space-y-1.5 text-[10px]">
          <div className="grid grid-cols-5 gap-1 text-center font-bold">
            {[18, 21, 19, 22, 20].map((n, i) => (
              <div key={i} className="bg-lime-100 text-lime-900 py-1 rounded border border-lime-300">{n}</div>
            ))}
          </div>
          <div className="text-center font-bold text-lime-800">Mật độ: 2.00e+5 tế bào/mL</div>
        </div>
      );
    case 'colony':
      return (
        <div className="flex items-center justify-between bg-blue-50/70 border border-blue-200 p-2 rounded-lg text-[10px]">
          <div className="w-12 h-12 rounded-full bg-amber-100 border-2 border-amber-300 relative flex items-center justify-center">
            <span className="w-2 h-2 bg-rose-500 rounded-full absolute top-2 left-3" />
            <span className="w-2 h-2 bg-rose-500 rounded-full absolute bottom-3 right-2" />
            <span className="w-2 h-2 bg-rose-500 rounded-full absolute top-5 right-4" />
          </div>
          <div className="text-right">
            <span className="text-slate-500 block">Đĩa Petri #1</span>
            <strong className="text-sm text-blue-800">128 CFU</strong>
          </div>
        </div>
      );
    case 'timer':
      return (
        <div className="space-y-1.5 text-[10px]">
          <div className="flex justify-between items-center bg-white border border-amber-200 px-2 py-1.5 rounded">
            <span className="font-semibold">Ủ enzyme</span>
            <span className="font-mono font-bold text-amber-600 text-xs">14:59</span>
          </div>
          <div className="flex justify-between items-center bg-rose-50 border border-rose-200 px-2 py-1.5 rounded">
            <span className="font-semibold text-rose-700">Ly tâm xong!</span>
            <span className="font-mono font-bold text-rose-600 text-xs">00:00</span>
          </div>
        </div>
      );
    default:
      return (
        <div className="space-y-1.5 text-[10px]">
          <div className="bg-white border border-slate-200 p-2 rounded">
            <div className="font-bold text-slate-800">Tách chiết RNA tổng số</div>
            <div className="text-slate-400 truncate mt-0.5">1. Nghiền mẫu trong Trizol • 2. Ly tâm 12.000g...</div>
          </div>
          <div className="text-emerald-600 font-semibold text-right">✓ Đồng bộ Cloud</div>
        </div>
      );
  }
}