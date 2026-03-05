import React from 'react';
import { Client, Loan } from '../types';
import { Trash2, RotateCcw, User } from 'lucide-react';

interface TrashProps {
  clients: Client[];
  loans: Loan[];
  onRestore: (loanId: string) => void;
  onPermanentDelete: (loanId: string) => void;
}

export default function Trash({ clients, loans, onRestore, onPermanentDelete }: TrashProps) {
  const deletedLoans = loans.filter(l => l.status === 'deleted');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold">Papelera de Reciclaje</h2>
        <p className="text-slate-500 dark:text-slate-400">Registros eliminados recientemente. Puedes restaurarlos o borrarlos permanentemente.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {deletedLoans.map(loan => {
          const client = clients.find(c => c.id === loan.clientId);
          
          return (
            <div key={loan.id} className="glass rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 opacity-80 hover:opacity-100 transition-opacity">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400">
                  <User size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{client?.name || 'Cliente Desconocido'}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">DNI: {client?.dni}</p>
                </div>
              </div>

              <div className="flex flex-col items-center md:items-end">
                <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">Monto del Crédito</p>
                <p className="text-xl font-black text-slate-900 dark:text-white">S/{loan.amountToReturn.toFixed(2)}</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => onRestore(loan.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold text-sm transition-all"
                >
                  <RotateCcw size={16} /> Restaurar
                </button>
                <button
                  onClick={() => onPermanentDelete(loan.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold text-sm transition-all"
                >
                  <Trash2 size={16} /> Eliminar
                </button>
              </div>
            </div>
          );
        })}

        {deletedLoans.length === 0 && (
          <div className="glass rounded-3xl p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Trash2 size={32} />
            </div>
            <p className="text-slate-500">La papelera está vacía.</p>
          </div>
        )}
      </div>
    </div>
  );
}
