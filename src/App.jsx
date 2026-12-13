import React, { useState, useEffect, useRef } from 'react';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import {
  FlaskConical, Droplets, Dna, Grid, Camera, Timer,
  FileText, BookOpen, LogIn, LogOut, Plus, Trash2, Play, Pause,
  RotateCcw, Upload, Home, CheckCircle2, Microscope, AlertTriangle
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
    { id: 'home', name: 'Trang chủ', desc: 'Tổng quan công cụ phòng Lab', icon: Home, color: 'bg-purple-50 text-purple-600 border-purple-200' },
    { id: 'nanodrop', name: 'Pha mẫu NanoDrop', desc: 'Chuẩn hóa ng/µL & độ tinh sạch DNA/RNA', icon: Microscope, color: 'bg-teal-50 text-teal-600 border-teal-200' },
    { id: 'qpcr', name: 'Master Mix PCR', desc: 'Tính thể tích phản ứng & hao hụt', icon: Dna, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    { id: 'molarity', name: 'Nồng độ Mol', desc: 'Tính khối lượng chất cần cân', icon: FlaskConical, color: 'bg-orange-50 text-orange-600 border-orange-200' },
    { id: 'dilution', name: 'Pha loãng', desc: 'Công thức C1V1 = C2V2', icon: Droplets, color: 'bg-sky-50 text-sky-600 border-sky-200' },
    { id: 'neubauer', name: 'Buồng đếm Neubauer', desc: 'Đếm tế bào / bào tử kính hiển vi', icon: Grid, color: 'bg-lime-50 text-lime-600 border-lime-200' },
    { id: 'colony', name: 'Đếm khuẩn lạc', desc: 'Chấm đếm khuẩn lạc trên ảnh đĩa', icon: Camera, color: 'bg-blue-50 text-blue-600 border-blue-200' },
    { id: 'timer', name: 'Multi-Timer', desc: 'Đếm ngược đa nhiệm & báo chuông', icon: Timer, color: 'bg-amber-50 text-amber-600 border-amber-200' },
    { id: 'protocols', name: 'Quy trình (Protocols)', desc: 'Lưu trữ protocol thí nghiệm', icon: FileText, color: 'bg-violet-50 text-violet-600 border-violet-200' },
    { id: 'notes', name: 'Ghi chú thí nghiệm', desc: 'Sổ tay điện tử đồng bộ Cloud', icon: BookOpen, color: 'bg-rose-50 text-rose-600 border-rose-200' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800">
      {/* Sidebar bên trái */}
      <aside className="w-full md:w-64 bg-white border-b md:border-r border-slate-200 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-5 flex items-center gap-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-sm">
              <FlaskConical size={20} />
            </div>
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
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-purple-50 text-purple-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-purple-600' : 'text-slate-400'} />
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
              className="w-full py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition"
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
              <p className="text-sm text-slate-500 mt-1">Chọn công cụ tính toán, đếm mẫu hoặc sổ tay thí nghiệm bên dưới.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tools.filter(t => t.id !== 'home').map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`p-5 rounded-2xl border text-left transition-all hover:shadow-md bg-white flex flex-col gap-3`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${t.color}`}>
                      <Icon size={22} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{t.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">{t.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'nanodrop' && <NanoDropTool />}
        {activeTab === 'molarity' && <MolarityTool />}
        {activeTab === 'dilution' && <DilutionTool />}
        {activeTab === 'qpcr' && <QpcrTool />}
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
    { id: 1, name: 'Mẫu 1 (Đối chứng)', conc: '145.6' },
    { id: 2, name: 'Mẫu 2 (500 ppm)', conc: '82.4' },
    { id: 3, name: 'Mẫu 3 (1000 ppm)', conc: '54.0' },
  ]);

  const targetNg = parseFloat(targetMass) || 0;
  const maxVol = parseFloat(maxTemplateVol) || 0;
  const r280 = parseFloat(a260_280) || 0;
  const r230 = parseFloat(a260_230) || 0;

  // Đánh giá độ tinh sạch
  const ideal280 = sampleType === 'RNA' ? [1.95, 2.15] : [1.75, 1.95];
  const is280Good = r280 >= ideal280[0] && r280 <= ideal280[1];
  const is230Good = r230 >= 1.8 && r230 <= 2.2;

  const updateSample = (id, field, val) => {
    setSamples(samples.map(s => s.id === id ? { ...s, [field]: val } : s));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Khung thông số phản ứng chung */}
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
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Tổng lượng {sampleType} đầu vào cần lấy (ng)
            </label>
            <input
              type="number"
              value={targetMass}
              onChange={e => setTargetMass(e.target.value)}
              className="w-full p-2.5 border rounded-xl text-sm font-semibold"
              placeholder="VD: 500 hoặc 1000"
            />
            <p className="text-[11px] text-slate-400 mt-1">Thường dùng 500–1000 ng cho cDNA/RT-PCR, hoặc 50–100 ng cho PCR thường.</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Thể tích khuôn mẫu + H₂O tối đa trong phản ứng (µL)
            </label>
            <input
              type="number"
              value={maxTemplateVol}
              onChange={e => setMaxTemplateVol(e.target.value)}
              className="w-full p-2.5 border rounded-xl text-sm font-semibold"
              placeholder="VD: 8 hoặc 10"
            />
            <p className="text-[11px] text-slate-400 mt-1">Tổng thể tích (Mẫu hút + Nước bù) để mọi tube đều bằng nhau.</p>
          </div>
        </div>

        {/* Bảng tính hàng loạt cho nhiều mẫu */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 text-xs">
                <th className="p-2.5 rounded-tl-lg">Tên / Ký hiệu mẫu</th>
                <th className="p-2.5 w-36">Nồng độ (ng/µL)</th>
                <th className="p-2.5 w-36 bg-teal-50 text-teal-800">Hút mẫu (µL)</th>
                <th className="p-2.5 w-36 bg-sky-50 text-sky-800">Thêm H₂O (µL)</th>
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
                  <tr key={s.id} className={isOverMax ? 'bg-rose-50/50' : ''}>
                    <td className="p-2">
                      <input
                        value={s.name}
                        onChange={e => updateSample(s.id, 'name', e.target.value)}
                        className="w-full p-1.5 border rounded-lg text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        step="0.1"
                        value={s.conc}
                        onChange={e => updateSample(s.id, 'conc', e.target.value)}
                        className="w-full p-1.5 border rounded-lg text-sm font-medium"
                      />
                    </td>
                    <td className="p-2 font-bold text-teal-700 bg-teal-50/40">
                      {c > 0 ? `${volSample.toFixed(2)} µL` : '—'}
                      {isOverMax && (
                        <span className="block text-[10px] font-normal text-rose-600 flex items-center gap-0.5 mt-0.5">
                          <AlertTriangle size={10} /> Vượt {maxVol} µL (mẫu loãng)
                        </span>
                      )}
                    </td>
                    <td className="p-2 font-bold text-sky-700 bg-sky-50/40">
                      {c > 0 && maxVol > 0 ? `${volWater.toFixed(2)} µL` : '—'}
                    </td>
                    <td className="p-2">
                      <button
                        onClick={() => setSamples(samples.filter(item => item.id !== s.id))}
                        className="text-slate-400 hover:text-rose-500"
                      >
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
            onClick={() => setSamples([...samples, { id: Date.now(), name: `Mẫu ${samples.length + 1}`, conc: '100' }])}
            className="px-3.5 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={14} /> Thêm mẫu đo
          </button>
          <p className="text-xs text-slate-500">
            Công thức: <code className="bg-slate-100 px-1.5 py-0.5 rounded">V_mẫu = Lượng cần lấy (ng) / Nồng độ (ng/µL)</code>
          </p>
        </div>
      </div>

      {/* Khung kiểm tra nhanh chỉ số tinh sạch NanoDrop */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-base text-slate-900 mb-3">Kiểm tra nhanh độ tinh sạch ({sampleType})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={`p-4 rounded-xl border ${is280Good ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-slate-700">Tỷ số A260 / A280</span>
              <input
                type="number"
                step="0.01"
                value={a260_280}
                onChange={e => setA260_280(e.target.value)}
                className="w-20 p-1 border rounded-lg text-sm font-bold text-center bg-white"
              />
            </div>
            <p className="text-xs text-slate-600">
              {is280Good
                ? `Đạt chuẩn tinh sạch cho ${sampleType} (chuẩn ~${sampleType === 'RNA' ? '2.0' : '1.8'}).`
                : r280 < ideal280[0]
                  ? 'Thấp hơn chuẩn: Có thể lẫn protein hoặc phenol còn sót sau tách chiết.'
                  : 'Cao hơn chuẩn: Thường gặp với RNA tinh sạch hoặc mẫu nồng độ rất thấp.'}
            </p>
          </div>

          <div className={`p-4 rounded-xl border ${is230Good ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-slate-700">Tỷ số A260 / A230</span>
              <input
                type="number"
                step="0.01"
                value={a260_230}
                onChange={e => setA260_230(e.target.value)}
                className="w-20 p-1 border rounded-lg text-sm font-bold text-center bg-white"
              />
            </div>
            <p className="text-xs text-slate-600">
              {is230Good
                ? 'Đạt chuẩn (1.8 – 2.2), ít tạp chất muối hoặc dung môi hữu cơ.'
                : 'Thấp hơn 1.8: Mẫu có thể còn sót muối guanidine (TRIzol/kit cột), ethanol hoặc EDTA.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 1. TÍNH NỒNG ĐỘ MOL ==================== */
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

/* ==================== 2. TÍNH PHA LOÃNG C1V1 = C2V2 ==================== */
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

/* ==================== 3. MASTER MIX PCR / qPCR ==================== */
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

  const resetChecks = () => {
    setReagents(reagents.map(r => ({ ...r, checked: false })));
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
            <button
              onClick={resetChecks}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center gap-1"
            >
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
              <tr
                key={r.id}
                className={`transition-colors ${r.checked ? 'bg-emerald-50/70' : 'hover:bg-slate-50/50'}`}
              >
                <td className="p-2 text-center">
                  <input
                    type="checkbox"
                    checked={!!r.checked}
                    onChange={e => updateReagent(r.id, 'checked', e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                </td>
                <td className="p-2">
                  <input
                    value={r.name}
                    onChange={e => updateReagent(r.id, 'name', e.target.value)}
                    className={`w-full p-1.5 border rounded-lg text-sm bg-white ${
                      r.checked ? 'line-through text-slate-400 border-emerald-200' : ''
                    }`}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    step="0.1"
                    value={r.volPerRxn}
                    onChange={e => updateReagent(r.id, 'volPerRxn', e.target.value)}
                    className={`w-full p-1.5 border rounded-lg text-sm bg-white ${
                      r.checked ? 'text-slate-400 border-emerald-200' : ''
                    }`}
                  />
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
        <button
          onClick={() => setReagents([...reagents, { id: Date.now(), name: 'Thành phần mới', volPerRxn: 0, checked: false }])}
          className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1"
        >
          <Plus size={14} /> Thêm hóa chất
        </button>
        <div className="text-xs text-slate-600 bg-slate-100 px-3 py-2 rounded-xl">
          Tổng thể tích 1 phản ứng: <strong>{totalPerRxn.toFixed(1)} µL</strong> (Hệ số nhân: <strong>{multiplier.toFixed(2)}x</strong>)
        </div>
      </div>
    </div>
  );
}

/* ==================== 4. BUỒNG ĐẾM NEUBAUER ==================== */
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

/* ==================== 5. ĐẾM KHUẨN LẠC TỪ ẢNH ==================== */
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

/* ==================== 6. MULTI-TIMER ĐA NHIỆM ==================== */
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

/* ==================== 7 & 8. SỔ TAY PROTOCOL & GHI CHÚ ĐỒNG BỘ CLOUD ==================== */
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
          Bạn chưa đăng nhập. Hãy đăng nhập Google ở thanh bên trái để lưu và đồng bộ dữ liệu giữa MacBook và iPhone.
        </div>
      )}
      <form onSubmit={handleSave} className="space-y-3 mb-6">
        <input value={heading} onChange={e => setHeading(e.target.value)} placeholder={placeholder} className="w-full p-2.5 border rounded-xl text-sm font-semibold" />
        <textarea rows="4" value={content} onChange={e => setContent(e.target.value)} placeholder="Nội dung chi tiết các bước pha chế, thông số máy, kết quả quan sát..." className="w-full p-2.5 border rounded-xl text-sm" />
        <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5">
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