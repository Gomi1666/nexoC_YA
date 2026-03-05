import React from 'react';
import { Client, Loan, Payment } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CheckCircle2, Clock, History as HistoryIcon, User, Calendar } from 'lucide-react';
import { addDays } from 'date-fns';

interface HistoryProps {
  clients: Client[];
  loans: Loan[];
  payments: Payment[];
}

export default function History({ clients, loans, payments }: HistoryProps) {
  const completedLoans = loans.filter(l => l.status === 'completed');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold">Historial de Créditos</h2>
        <p className="text-slate-500 dark:text-slate-400">Registro de todos los créditos finalizados y liquidados.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {completedLoans.map(loan => {
          const client = clients.find(c => c.id === loan.clientId);
          const loanPayments = payments.filter(p => p.loanId === loan.id);
          
          return (
            <div key={loan.id} className="glass rounded-3xl p-6 overflow-hidden border-l-8 border-l-emerald-500">
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                    <User size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">{client?.name || 'Cliente Desconocido'}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">DNI: {client?.dni}</p>
                    <div className="mt-2 flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                      <CheckCircle2 size={14} /> Liquidado
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-8 flex-1 max-w-2xl">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">Total Pagado</p>
                    <p className="text-xl font-black text-slate-900 dark:text-white">S/{loan.amountToReturn.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">Plazo</p>
                    <p className="text-xl font-bold text-slate-800 dark:text-slate-200">{loan.termDays} días</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">Vencimiento</p>
                    <p className="text-xl font-bold text-slate-800 dark:text-slate-200">
                      {format(addDays(loan.startDate, loan.termDays), 'dd/MM/yy')}
                    </p>
                  </div>
                  <div className="hidden md:block">
                    <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">Finalizado el</p>
                    <p className="text-xl font-bold text-slate-800 dark:text-slate-200">
                      {loan.lastPaymentDate ? format(loan.lastPaymentDate, 'dd/MM/yy') : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2">
                  <HistoryIcon size={14} /> Resumen de Pagos
                </h4>
                <div className="flex flex-wrap gap-2">
                  {loanPayments.map((p, idx) => (
                    <div 
                      key={p.id} 
                      className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 text-[10px] font-bold"
                    >
                      P{idx + 1}: <span className="text-emerald-600">S/{p.amount.toFixed(0)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {completedLoans.length === 0 && (
          <div className="glass rounded-3xl p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <HistoryIcon size={32} />
            </div>
            <p className="text-slate-500">Aún no hay créditos finalizados en el historial.</p>
          </div>
        )}
      </div>
    </div>
  );
}
