import React, { useState, useMemo } from 'react';
import { Search, Check, X, Edit2, Trash2, DollarSign, Clock, Trash, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Client, Loan, Payment } from '../types';
import { format, differenceInDays, addDays } from 'date-fns';
import { es } from 'date-fns/locale';

interface CollectionProps {
  clients: Client[];
  loans: Loan[];
  payments: Payment[];
  onRegisterPayment: (loanId: string, amount: number, status: 'paid' | 'not_paid') => void;
  onEditLoan: (loanId: string, updates: Partial<Loan>) => void;
  onDeleteLoan: (loanId: string) => void;
  onDeletePayment: (paymentId: string) => void;
  onUpdatePayment: (paymentId: string, amount: number) => void;
}

export default function Collection({ 
  clients, 
  loans, 
  payments, 
  onRegisterPayment, 
  onEditLoan, 
  onDeleteLoan,
  onDeletePayment,
  onUpdatePayment
}: CollectionProps) {
  const [search, setSearch] = useState('');
  const [editingLoanId, setEditingLoanId] = useState<string | null>(null);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editPaymentAmount, setEditPaymentAmount] = useState('');

  // Filter active loans and sort them (collected ones go to the end)
  const activeLoans = useMemo(() => {
    const today = new Date().setHours(0, 0, 0, 0);
    
    return loans
      .filter(l => l.status === 'active')
      .map(loan => ({
        loan,
        client: clients.find(c => c.id === loan.clientId)!,
        hasPaidToday: payments.some(p => p.loanId === loan.id && new Date(p.date).setHours(0, 0, 0, 0) === today)
      }))
      .sort((a, b) => {
        if (a.hasPaidToday === b.hasPaidToday) return 0;
        return a.hasPaidToday ? 1 : -1;
      });
  }, [loans, clients, payments]);

  const filteredLoans = activeLoans.filter(item => 
    item.client.name.toLowerCase().includes(search.toLowerCase()) ||
    item.client.dni.includes(search)
  );

  const recentMovements = useMemo(() => {
    return [...payments]
      .sort((a, b) => b.date - a.date)
      .slice(0, 5)
      .map(p => ({
        payment: p,
        loan: loans.find(l => l.id === p.loanId),
        client: clients.find(c => c.id === loans.find(l => l.id === p.loanId)?.clientId)
      }));
  }, [payments, loans, clients]);

  const handlePayment = (loanId: string, amount: number, status: 'paid' | 'not_paid') => {
    onRegisterPayment(loanId, amount, status);
    setSearch(''); // Clear search after payment
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Clientes por Cobrar</h2>
          <p className="text-slate-500 dark:text-slate-400">Gestiona los cobros diarios de tus clientes.</p>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre o DNI..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl glass border-none focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {search.length > 0 ? (
            filteredLoans.length > 0 ? (
              filteredLoans.map(({ loan, client, hasPaidToday }) => {
                return (
                  <motion.div
                    layout
                    key={loan.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`glass rounded-3xl p-6 border-l-8 transition-all ${
                      hasPaidToday ? 'border-l-emerald-500 opacity-60 grayscale-[0.5]' : 'border-l-amber-500'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">{client.name}</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">DNI: {client.dni}</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setEditingLoanId(loan.id);
                            setEditAmount(loan.dailyQuota.toFixed(2));
                          }}
                          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-emerald-500 transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">Cuota Diaria</p>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">S/{loan.dailyQuota.toFixed(2)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">Restante</p>
                        <p className="text-xl font-bold text-slate-900 dark:text-slate-100">S/{loan.remainingAmount.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="mb-6 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400" />
                        <span className="text-[10px] uppercase font-bold text-slate-500">Vencimiento</span>
                      </div>
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                        {format(addDays(loan.startDate, loan.termDays), 'dd/MM/yyyy')}
                      </span>
                    </div>

                  {editingLoanId === loan.id ? (
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500">Monto Personalizado</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                        <button 
                          onClick={() => {
                            handlePayment(loan.id, parseFloat(editAmount), 'paid');
                            setEditingLoanId(null);
                          }}
                          className="bg-emerald-500 text-white p-2 rounded-xl"
                        >
                          <Check size={20} />
                        </button>
                        <button 
                          onClick={() => setEditingLoanId(null)}
                          className="bg-slate-200 dark:bg-slate-700 p-2 rounded-xl"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <button
                        disabled={hasPaidToday}
                        onClick={() => handlePayment(loan.id, loan.dailyQuota, 'paid')}
                        className={`flex-1 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                          hasPaidToday 
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed' 
                            : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                        }`}
                      >
                        <Check size={18} />
                        {hasPaidToday ? 'Cobrado' : 'Pagó'}
                      </button>
                      <button
                        disabled={hasPaidToday}
                        onClick={() => handlePayment(loan.id, 0, 'not_paid')}
                        className={`flex-1 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                          hasPaidToday 
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed' 
                            : 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20'
                        }`}
                      >
                        <X size={18} />
                        No Pagó
                      </button>
                    </div>
                  )}
                </motion.div>
                );
              })
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full py-12 text-center text-slate-500 italic"
              >
                No se encontraron clientes que coincidan con la búsqueda.
              </motion.div>
            )
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-12 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl"
            >
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Search size={32} />
              </div>
              <div className="text-center">
                <p className="font-bold text-slate-700 dark:text-slate-200">Busca un cliente para cobrar</p>
                <p className="text-sm text-slate-500">Escribe su nombre o DNI en el cuadro de arriba</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Recent Movements */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Clock size={20} className="text-emerald-500" /> Últimos Movimientos
        </h3>
        <div className="glass rounded-3xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Cliente</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Fecha</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Monto</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Restante</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Vencimiento</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Días</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Estado</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentMovements.map(({ payment, client, loan }) => {
                const daysRemaining = loan ? Math.max(0, loan.termDays - differenceInDays(Date.now(), loan.startDate)) : 0;
                
                return (
                  <tr key={payment.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold">{client?.name || 'Desconocido'}</p>
                      <p className="text-xs text-slate-500">{client?.dni}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                      {format(payment.date, 'dd MMM, HH:mm', { locale: es })}
                    </td>
                    <td className="px-6 py-4">
                      {editingPaymentId === payment.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={editPaymentAmount}
                            onChange={(e) => setEditPaymentAmount(e.target.value)}
                            className="w-20 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold"
                          />
                          <button 
                            onClick={() => {
                              onUpdatePayment(payment.id, parseFloat(editPaymentAmount));
                              setEditingPaymentId(null);
                            }}
                            className="p-1.5 bg-emerald-500 text-white rounded-lg"
                          >
                            <Check size={14} />
                          </button>
                          <button 
                            onClick={() => setEditingPaymentId(null)}
                            className="p-1.5 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          S/{payment.amount.toFixed(2)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          S/{loan?.remainingAmount.toFixed(2) || '0.00'}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">Restante</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          {loan ? format(addDays(loan.startDate, loan.termDays), 'dd/MM/yy') : '--/--/--'}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">Vence</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          {daysRemaining} días
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">Plazo</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        payment.status === 'paid' 
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {payment.status === 'paid' ? 'Pagado' : 'No Pagó'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingPaymentId(payment.id);
                            setEditPaymentAmount(payment.amount.toString());
                          }}
                          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 rounded-lg transition-colors"
                          title="Editar monto"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => onDeletePayment(payment.id)}
                          className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg transition-colors"
                          title="Eliminar cobro y restaurar monto"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {recentMovements.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No hay movimientos registrados hoy.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
