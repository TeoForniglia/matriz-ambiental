import React, { useState, useEffect } from 'react';
// IMPORTANTE: Descomenta la siguiente línea en tu proyecto local para usar Supabase
// import { supabase } from './supabaseClient'; 
import { 
  LayoutDashboard, AlertTriangle, CheckCircle, Search, Menu, Filter, Plus, X, Save, 
  Pencil, Trash2, Paperclip, UploadCloud, FileText, LogOut, Lock, Mail, PieChart, 
  BarChart3, Download, Calendar, ChevronLeft, ChevronRight, ShieldAlert, History, Bell, MapPin
} from 'lucide-react';

// --- DATOS SIMULADOS ---
const MOCK_DATA = [
  { id: 1, legal_ref: 'Ley 11.723', description: 'Ley General del Ambiente', category: 'Legal/Admin', status: 'compliant', next_due: new Date().toISOString(), evidence_url: 'https://ejemplo.com', latitude: -34.6037, longitude: -58.3816 },
  { id: 2, legal_ref: 'Res. 33/19', description: 'Permiso de vuelco', category: 'Efluentes', status: 'warning', next_due: new Date(Date.now() + 86400000 * 3).toISOString(), evidence_url: null, latitude: null, longitude: null },
  { id: 3, legal_ref: 'Dec. 351/79', description: 'Medición PAT', category: 'Seguridad', status: 'high_risk', next_due: new Date(Date.now() - 86400000 * 2).toISOString(), evidence_url: null, latitude: null, longitude: null }
];

const MOCK_LOGS = [
  { id: 1, user_email: 'admin@empresa.com', action: 'CREAR', target: 'Ley 11.723', created_at: new Date(Date.now() - 10000000).toISOString() },
  { id: 2, user_email: 'operador@empresa.com', action: 'EDITAR', target: 'Res. 33/19', created_at: new Date(Date.now() - 5000000).toISOString() }
];

// --- COMPONENTES UI ---
const SimpleDonutChart = ({ data }) => {
  const total = data.reduce((acc, curr) => acc + curr.value, 0);
  let cumulativePercent = 0;
  if (total === 0) return <div className="text-gray-400 text-xs text-center py-4">Sin datos</div>;
  return (
    <div className="relative w-32 h-32 flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        {data.map((slice, i) => {
          const percent = slice.value / total;
          const dashArray = percent * 314;
          const dashOffset = -cumulativePercent * 314;
          cumulativePercent += percent;
          return <circle key={i} r="40" cx="50" cy="50" fill="transparent" stroke={slice.color} strokeWidth="16" strokeDasharray={`${dashArray} 314`} strokeDashoffset={dashOffset} className="transition-all duration-1000 ease-out"/>;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-xl font-bold text-gray-700">{total}</span></div>
    </div>
  );
};

const CalendarView = ({ obligations }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const getDaysInMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const getObligationsForDay = (day) => obligations.filter(obs => {
    if (!obs.next_due) return false;
    const d = new Date(obs.next_due);
    return d.getDate() === day && d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Calendar className="text-emerald-600" /> {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-full"><ChevronLeft size={20}/></button>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-full"><ChevronRight size={20}/></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-4 mb-4">{['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(d => <div key={d} className="text-center text-sm font-bold text-gray-400 uppercase">{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dayEvents = getObligationsForDay(day);
          const isToday = new Date().getDate() === day && new Date().getMonth() === currentDate.getMonth();
          return (
            <div key={day} className={`min-h-[80px] border rounded-lg p-1 text-xs ${isToday ? 'bg-emerald-50 border-emerald-200' : 'border-gray-100'}`}>
              <div className={`font-bold mb-1 ${isToday ? 'text-emerald-700' : 'text-gray-400'}`}>{day}</div>
              <div className="space-y-1">
                {dayEvents.map(ev => (
                  <div key={ev.id} className={`px-1 py-0.5 rounded truncate border-l-2 ${ev.status === 'compliant' ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>{ev.legal_ref}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- APP PRINCIPAL ---

export default function App() {
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [obligations, setObligations] = useState([]);
  const [logs, setLogs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // UI States
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');

  // Form con Coordenadas
  const [formData, setFormData] = useState({ 
    legal_ref: '', description: '', category: 'Legal/Admin', status: 'compliant', next_due: '', 
    evidence_url: null, latitude: null, longitude: null 
  });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [locating, setLocating] = useState(false); // Estado para el GPS

  // Auth States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    // REAL: supabase.auth.getSession()...
  }, []);

  useEffect(() => {
    if (session) {
      fetchObligations();
      fetchLogs();
    }
  }, [session]);

  useEffect(() => {
    const today = new Date();
    const alerts = obligations.filter(obs => {
      if (!obs.next_due || obs.status === 'compliant') return false;
      const diffDays = Math.ceil((new Date(obs.next_due) - today) / (1000 * 60 * 60 * 24));
      return diffDays <= 7;
    }).map(obs => ({ ...obs, daysLeft: Math.ceil((new Date(obs.next_due) - today) / (1000 * 60 * 60 * 24)) }));
    setNotifications(alerts);
  }, [obligations]);

  // --- FUNCIONES GEOLOCALIZACIÓN ---
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocalización no soportada por este navegador.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocating(false);
        alert("Ubicación capturada correctamente.");
      },
      (error) => {
        console.error("Error de GPS:", error);
        alert("No se pudo obtener la ubicación. Verifique los permisos.");
        setLocating(false);
      }
    );
  };

  // --- LOGGING SYSTEM ---
  async function logAction(action, target, details = '') {
    const userEmail = session?.user?.email || 'unknown';
    try {
      const newLog = { id: Math.random(), user_email: userEmail, action, target, created_at: new Date().toISOString() };
      setLogs(prev => [newLog, ...prev]);
      // REAL: await supabase.from('audit_logs').insert([...]);
    } catch (err) { console.error("Error logging:", err); }
  }

  // --- FETCH ---
  async function fetchObligations() {
    setLoading(true);
    setTimeout(() => { setObligations(MOCK_DATA); setLoading(false); }, 500);
    // REAL: const { data } = await supabase.from('obligations').select('*').order('created_at', { ascending: false });
  }

  async function fetchLogs() {
    setLogs(MOCK_LOGS);
    // REAL: const { data } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50);
  }

  const handleLogin = async (e) => {
    e.preventDefault(); setAuthLoading(true);
    setTimeout(() => { setSession({ user: { email } }); setAuthLoading(false); }, 1000);
    // REAL: await supabase.auth.signInWithPassword...
  };

  const handleLogout = async () => { setSession(null); setObligations([]); };

  async function uploadEvidenceReal() {
    if (!file) return null;
    return "https://mock.com/file.pdf";
    // REAL: Supabase storage upload...
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const publicUrl = file ? await uploadEvidenceReal() : formData.evidence_url;
    const payload = { ...formData, evidence_url: publicUrl, next_due: formData.next_due || new Date().toISOString() };

    if (isEditing) {
      setObligations(obligations.map(o => o.id === editingId ? { ...o, ...payload } : o));
      // REAL: await supabase.from('obligations').update(payload).eq('id', editingId);
      logAction('EDITAR', payload.legal_ref, 'Actualización de datos');
    } else {
      const newOb = { id: Math.random(), ...payload, created_at: new Date() };
      setObligations([newOb, ...obligations]);
      // REAL: await supabase.from('obligations').insert({...});
      logAction('CREAR', payload.legal_ref, 'Nueva obligación cargada');
    }
    setShowModal(false);
    alert("¡Guardado!");
  }

  const handleDelete = (id) => { 
    if(confirm("¿Borrar?")) {
      const target = obligations.find(o => o.id === id)?.legal_ref || 'Desconocido';
      setObligations(obligations.filter(o => o.id !== id));
      // REAL: await supabase.from('obligations').delete().eq('id', id);
      logAction('ELIMINAR', target, 'Registro borrado permanentemente');
    }
  };

  // Helpers
  const handleOpenCreate = () => { 
    setFormData({ legal_ref: '', description: '', category: 'Legal/Admin', status: 'compliant', next_due: new Date().toISOString().split('T')[0], evidence_url: null, latitude: null, longitude: null }); 
    setFile(null); setIsEditing(false); setShowModal(true); 
  };
  const handleEdit = (obs) => { 
    setFormData({ ...obs, next_due: obs.next_due ? obs.next_due.split('T')[0] : '' }); 
    setFile(null); setIsEditing(true); setEditingId(obs.id); setShowModal(true); 
  };
  const handleExport = () => { alert("Exportando..."); };

  const filtered = obligations.filter(obs => {
    const matchSearch = obs.legal_ref.toLowerCase().includes(searchTerm.toLowerCase()) || obs.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = categoryFilter === 'Todas' || obs.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const chartDataStatus = [
    { label: 'Al día', value: obligations.filter(o => o.status === 'compliant').length, color: '#10b981' },
    { label: 'Revisar', value: obligations.filter(o => o.status === 'warning').length, color: '#f59e0b' },
    { label: 'Riesgo', value: obligations.filter(o => o.status === 'high_risk').length, color: '#ef4444' }
  ];

  if (!session) return (
    <div className="flex h-screen bg-gray-50 items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
        <div className="inline-flex p-3 bg-emerald-100 text-emerald-600 rounded-xl mb-4"><Lock size={28}/></div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">EcoMatrix Login</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" required placeholder="Email" className="w-full p-3 border rounded-lg" value={email} onChange={e=>setEmail(e.target.value)} />
          <input type="password" required placeholder="Contraseña" className="w-full p-3 border rounded-lg" value={password} onChange={e=>setPassword(e.target.value)} />
          <button disabled={authLoading} className="w-full bg-emerald-600 text-white p-3 rounded-lg font-bold hover:bg-emerald-700 transition">{authLoading ? '...' : 'Entrar'}</button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-slate-800">
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="h-16 flex items-center justify-center border-b border-gray-100 font-bold text-emerald-700 text-xl">EcoMatrix</div>
        <nav className="p-4 space-y-2 flex-1">
          <button onClick={() => setActiveTab('dashboard')} className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg font-medium transition ${activeTab === 'dashboard' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}><LayoutDashboard size={20} /> <span>Dashboard</span></button>
          <button onClick={() => setActiveTab('matrix')} className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg font-medium transition ${activeTab === 'matrix' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}><FileText size={20} /> <span>Matriz Legal</span></button>
          <button onClick={() => setActiveTab('calendar')} className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg font-medium transition ${activeTab === 'calendar' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}><Calendar size={20} /> <span>Calendario</span></button>
          <button onClick={() => setActiveTab('audit')} className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg font-medium transition ${activeTab === 'audit' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}><History size={20} /> <span>Auditoría</span></button>
        </nav>
        <div className="p-4 border-t"><button onClick={handleLogout} className="flex items-center space-x-3 text-gray-500 hover:text-red-600 w-full px-4 py-2"><LogOut size={18}/> <span>Salir</span></button></div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">
            {activeTab === 'dashboard' && 'Dashboard Ejecutivo'}
            {activeTab === 'matrix' && 'Gestión de Matriz Legal'}
            {activeTab === 'calendar' && 'Calendario de Vencimientos'}
            {activeTab === 'audit' && 'Registro de Auditoría'}
          </h1>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 rounded-full hover:bg-gray-100 relative transition-colors">
                <Bell size={20} className="text-gray-600" />
                {notifications.length > 0 && <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">{notifications.length}</span>}
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 animate-in fade-in zoom-in duration-200">
                  <div className="p-3 border-b border-gray-100 bg-gray-50 rounded-t-xl"><h4 className="text-sm font-bold text-gray-700">Alertas de Vencimiento</h4></div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? <div className="p-4 text-center text-gray-400 text-sm">Todo en orden 🎉</div> : notifications.map((note, idx) => (
                      <div key={idx} className="p-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => {setActiveTab('matrix'); setSearchTerm(note.legal_ref); setShowNotifications(false);}}>
                        <div className="flex items-start gap-3">
                          <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${note.daysLeft < 0 ? 'bg-red-500' : 'bg-amber-500'}`}></div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{note.legal_ref}</p>
                            <p className="text-xs text-gray-500">{note.description.substring(0, 40)}...</p>
                            <p className={`text-xs font-bold mt-1 ${note.daysLeft < 0 ? 'text-red-600' : 'text-amber-600'}`}>{note.daysLeft < 0 ? `Venció hace ${Math.abs(note.daysLeft)} días` : `Vence en ${note.daysLeft} días`}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold">{session.user.email[0].toUpperCase()}</div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center"><div><p className="text-gray-500 text-xs uppercase font-bold">Cumplimiento</p><h3 className="text-3xl font-bold text-gray-800">{Math.round((obligations.filter(o=>o.status==='compliant').length/(obligations.length||1))*100)}%</h3></div><div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle size={24}/></div></div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center"><div><p className="text-gray-500 text-xs uppercase font-bold">Riesgos</p><h3 className="text-3xl font-bold text-red-500">{obligations.filter(o=>o.status!=='compliant').length}</h3></div><div className="p-3 bg-red-50 text-red-500 rounded-lg"><AlertTriangle size={24}/></div></div>
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center lg:row-span-2"><h4 className="text-sm font-bold text-gray-600 mb-4">Estado General</h4><SimpleDonutChart data={chartDataStatus} /></div>
            </div>
          )}

          {activeTab === 'matrix' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-300">
              <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between gap-4 bg-gray-50/50">
                <div className="flex flex-1 gap-4">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input type="text" placeholder="Buscar..." className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} />
                  </div>
                  <select className="p-2 text-sm border rounded-lg bg-white" value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}>
                    <option value="Todas">Todas</option>
                    <option value="Legal/Admin">Legal/Admin</option>
                    <option value="Residuos">Residuos</option>
                    <option value="Efluentes">Efluentes</option>
                    <option value="Seguridad">Seguridad</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleExport} className="bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"><Download size={16}/> Exportar</button>
                  <button onClick={handleOpenCreate} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"><Plus size={16}/> Nueva</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
                    <tr>
                      <th className="px-6 py-3">Ref. Legal</th>
                      <th className="px-6 py-3">Descripción</th>
                      <th className="px-6 py-3">Vencimiento</th>
                      <th className="px-6 py-3 text-center">Evidencia</th>
                      <th className="px-6 py-3 text-center">Ubicación</th>
                      <th className="px-6 py-3 text-center">Estado</th>
                      <th className="px-6 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filtered.map(obs => (
                      <tr key={obs.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 font-medium text-gray-900">{obs.legal_ref}</td>
                        <td className="px-6 py-3 truncate max-w-xs">{obs.description}</td>
                        <td className="px-6 py-3 text-xs font-mono">{obs.next_due ? obs.next_due.split('T')[0] : '-'}</td>
                        <td className="px-6 py-3 text-center">
                          {obs.evidence_url ? <a href={obs.evidence_url} target="_blank" className="text-blue-600 hover:underline flex justify-center"><Paperclip size={16}/></a> : <span className="text-gray-300">-</span>}
                        </td>
                        <td className="px-6 py-3 text-center">
                          {(obs.latitude && obs.longitude) ? 
                            <a href={`https://www.google.com/maps?q=${obs.latitude},${obs.longitude}`} target="_blank" className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-xs hover:bg-emerald-100"><MapPin size={14}/> Mapa</a> 
                            : <span className="text-gray-300">-</span>
                          }
                        </td>
                        <td className="px-6 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold border ${obs.status==='compliant'?'bg-emerald-50 text-emerald-700 border-emerald-200':'bg-red-50 text-red-700 border-red-200'}`}>{obs.status==='compliant' ? 'OK' : 'REVISAR'}</span>
                        </td>
                        <td className="px-6 py-3 text-right flex justify-end gap-2">
                          <button onClick={()=>handleEdit(obs)} className="text-blue-600 hover:bg-blue-50 p-1 rounded"><Pencil size={16}/></button>
                          <button onClick={()=>handleDelete(obs.id)} className="text-red-600 hover:bg-red-50 p-1 rounded"><Trash2 size={16}/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && <div className="animate-in fade-in duration-300"><CalendarView obligations={obligations} /></div>}

          {activeTab === 'audit' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-300">
              <div className="p-4 bg-gray-50 border-b border-gray-100"><h3 className="font-bold text-gray-700 flex items-center gap-2"><ShieldAlert size={18}/> Registro de Actividad</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
                    <tr><th className="px-6 py-3">Fecha</th><th className="px-6 py-3">Usuario</th><th className="px-6 py-3">Acción</th><th className="px-6 py-3">Objetivo</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {logs.map(log => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 font-mono text-xs">{new Date(log.created_at).toLocaleString()}</td>
                        <td className="px-6 py-3">{log.user_email}</td>
                        <td className="px-6 py-3"><span className={`px-2 py-1 rounded text-xs font-bold ${log.action==='CREAR'?'bg-green-100 text-green-700':log.action==='ELIMINAR'?'bg-red-100 text-red-700':'bg-blue-100 text-blue-700'}`}>{log.action}</span></td>
                        <td className="px-6 py-3 font-medium">{log.target}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {showModal && (
          <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
              <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
                <h3 className="font-bold text-gray-800">{isEditing?'Editar':'Nueva'} Obligación</h3>
                <button onClick={()=>setShowModal(false)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div><label className="text-xs font-bold text-gray-500 uppercase">Referencia</label><input required className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={formData.legal_ref} onChange={e=>setFormData({...formData, legal_ref: e.target.value})} /></div>
                <div><label className="text-xs font-bold text-gray-500 uppercase">Vencimiento</label><input type="date" required className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={formData.next_due} onChange={e=>setFormData({...formData, next_due: e.target.value})} /></div>
                <div><label className="text-xs font-bold text-gray-500 uppercase">Descripción</label><textarea required className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none h-20 resize-none" value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} /></div>
                
                {/* EVIDENCIA + GPS */}
                <div className="flex gap-2">
                  <div className="flex-1 p-3 bg-slate-50 border border-dashed border-slate-300 rounded-lg">
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                      <UploadCloud size={18}/> {file ? file.name : (formData.evidence_url ? 'Cambiar Archivo' : 'Subir Evidencia')}
                      <input type="file" className="hidden" onChange={e=>setFile(e.target.files[0])} />
                    </label>
                  </div>
                  <button type="button" onClick={handleGetLocation} className="px-3 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg flex items-center justify-center hover:bg-blue-100" title="Capturar Ubicación Actual">
                    {locating ? '...' : <MapPin size={20}/>}
                  </button>
                </div>
                {formData.latitude && <p className="text-xs text-emerald-600 flex items-center gap-1"><MapPin size={12}/> Ubicación: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}</p>}

                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-xs font-bold text-gray-500 uppercase">Categoría</label><select className="w-full mt-1 p-2 border rounded-lg bg-white" value={formData.category} onChange={e=>setFormData({...formData, category: e.target.value})}><option value="Legal/Admin">Legal/Admin</option><option value="Residuos">Residuos</option><option value="Efluentes">Efluentes</option><option value="Seguridad">Seguridad</option></select></div>
                  <div><label className="text-xs font-bold text-gray-500 uppercase">Estado</label><select className="w-full mt-1 p-2 border rounded-lg bg-white" value={formData.status} onChange={e=>setFormData({...formData, status: e.target.value})}><option value="compliant">Al día</option><option value="warning">Revisar</option><option value="high_risk">Riesgo Alto</option></select></div>
                </div>
                <button disabled={uploading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg mt-2 flex justify-center gap-2 disabled:opacity-50"><Save size={18}/> {uploading ? 'Guardando...' : 'Guardar'}</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}