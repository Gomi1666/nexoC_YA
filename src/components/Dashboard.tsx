import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, Users, CreditCard, Clock, Download } from 'lucide-react';
import { Client, Loan, Payment } from '../types';
import { format, startOfDay, subDays, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';

interface DashboardProps {
  clients: Client[];
  loans: Loan[];
  payments: Payment[];
}

export default function Dashboard({ clients, loans, payments }: DashboardProps) {
  const stats = useMemo(() => {
    const totalLent = loans.reduce((acc, l) => acc + l.amountGiven, 0);
    const totalToCollect = loans.reduce((acc, l) => acc + l.amountToReturn, 0);
    const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);
    const totalRemaining = totalToCollect - totalCollected;
    
    return {
      totalLent,
      totalCollected,
      totalRemaining,
      activeLoans: loans.filter(l => l.status === 'active').length,
    };
  }, [loans, payments]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      const dayPayments = payments.filter(p => isSameDay(p.date, date));
      const total = dayPayments.reduce((acc, p) => acc + p.amount, 0);
      
      return {
        name: format(date, 'EEE', { locale: es }),
        amount: total,
      };
    });
    return last7Days;
  }, [payments]);

  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

  const pieData = [
    { name: 'Cobrado', value: stats.totalCollected },
    { name: 'Pendiente', value: stats.totalRemaining },
  ];

  const downloadCSV = () => {
    const headers = ['Fecha', 'Cliente', 'DNI', 'Monto (S/)', 'ID Préstamo', 'Estado'];
    const rows = payments.map(p => {
      const loan = loans.find(l => l.id === p.loanId);
      const client = clients.find(c => c.id === loan?.clientId);
      return [
        format(p.date, 'dd/MM/yyyy HH:mm'),
        client?.name || 'N/A',
        client?.dni || 'N/A',
        p.amount.toFixed(2),
        p.loanId.slice(0, 8),
        p.status === 'paid' ? 'Pagado' : 'No Pagado'
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `movimientos_cobroya_${format(new Date(), 'dd_MM_yyyy')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold">Control Financiero</h2>
          <p className="text-slate-500 dark:text-slate-400">Análisis detallado del flujo de dinero y rendimiento.</p>
        </div>
        <button
          onClick={downloadCSV}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-500/20 transition-all"
        >
          <Download size={20} />
          Descargar Movimientos
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass rounded-3xl p-6 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Wallet size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Total Cobrado</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">S/{stats.totalCollected.toFixed(2)}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
            <TrendingUp size={14} /> +12% vs ayer
          </div>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <CreditCard size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Por Cobrar</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">S/{stats.totalRemaining.toFixed(2)}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-bold">
            <Clock size={14} /> En proceso
          </div>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Capital Prestado</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">S/{stats.totalLent.toFixed(2)}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-bold">
            <TrendingUp size={14} /> Crecimiento constante
          </div>
        </div>

        <div className="glass rounded-3xl p-6 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Créditos Activos</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{stats.activeLoans}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400 font-bold">
            <Users size={14} /> Clientes fieles
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 glass rounded-3xl p-6 space-y-6">
          <h3 className="font-bold text-lg">Recaudación Últimos 7 Días</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#475569', fontWeight: 'bold' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#475569', fontWeight: 'bold' }}
                  tickFormatter={(value) => `S/${value}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    backgroundColor: 'rgba(255, 255, 255, 0.9)'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorAmount)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="glass rounded-3xl p-6 space-y-6">
          <h3 className="font-bold text-lg">Estado de Cartera</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Cobrado</span>
              </div>
              <span className="font-bold text-slate-900 dark:text-white">S/{stats.totalCollected.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Pendiente</span>
              </div>
              <span className="font-bold text-slate-900 dark:text-white">S/{stats.totalRemaining.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
