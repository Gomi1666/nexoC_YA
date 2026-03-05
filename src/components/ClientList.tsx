import React, { useState, useMemo } from 'react';
import { Client, Loan } from '../types';
import { format, differenceInDays, addDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { User, Calendar, DollarSign, MapPin, Phone, Search, Clock, ArrowUpDown } from 'lucide-react';

interface ClientListProps {
  clients: Client[];
  loans: Loan[];
}

type SortOption = 'name' | 'remaining' | 'expiration' | 'recent';

export default function ClientList({ clients, loans }: ClientListProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name');

  const sortedAndFilteredClients = useMemo(() => {
    const filtered = clients.filter(client => 
      client.name.toLowerCase().includes(search.toLowerCase()) ||
      client.dni.includes(search)
    );

    return [...filtered].sort((a, b) => {
      const aLoans = loans.filter(l => l.clientId === a.id && l.status === 'active');
      const bLoans = loans.filter(l => l.clientId === b.id && l.status === 'active');

      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'remaining': {
          const aRemaining = aLoans.reduce((sum, l) => sum + l.remainingAmount, 0);
          const bRemaining = bLoans.reduce((sum, l) => sum + l.remainingAmount, 0);
          return bRemaining - aRemaining;
        }
        case 'expiration': {
          const aMinExp = aLoans.length > 0 
            ? Math.min(...aLoans.map(l => addDays(l.startDate, l.termDays).getTime()))
            : Infinity;
          const bMinExp = bLoans.length > 0 
            ? Math.min(...bLoans.map(l => addDays(l.startDate, l.termDays).getTime()))
            : Infinity;
          return aMinExp - bMinExp;
        }
        case 'recent':
          return b.createdAt - a.createdAt;
        default:
          return 0;
      }
    });
  }, [clients, loans, search, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold">Todos los Clientes</h2>
          <p className="text-slate-500 dark:text-slate-400">Información detallada de todos tus clientes activos.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar cliente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl glass border-none focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          
          <div className="relative flex-1 sm:w-56">
            <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl glass border-none focus:ring-2 focus:ring-emerald-500 outline-none appearance-none cursor-pointer font-bold text-slate-700 dark:text-slate-200"
            >
              <option value="name">Nombre (A-Z)</option>
              <option value="remaining">Monto Restante (Mayor)</option>
              <option value="expiration">Vencimiento (Próximo)</option>
              <option value="recent">Registro (Reciente)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {sortedAndFilteredClients.map(client => {
          const clientLoans = loans.filter(l => l.clientId === client.id && l.status === 'active');
          
          return (
            <div key={client.id} className="glass rounded-3xl p-6 overflow-hidden relative">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Basic Info */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <User size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">{client.name}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">DNI: {client.dni}</p>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-slate-700 dark:text-slate-300 font-medium">
                    <p className="flex items-center gap-2"><Phone size={14} /> {client.phone}</p>
                    <p className="flex items-center gap-2"><MapPin size={14} /> {client.address}</p>
                  </div>
                </div>

                {/* Loan Details */}
                {clientLoans.length > 0 ? (
                  clientLoans.map(loan => {
                    const daysRemaining = Math.max(0, loan.termDays - differenceInDays(Date.now(), loan.startDate));
                    const progress = ((loan.amountToReturn - loan.remainingAmount) / loan.amountToReturn) * 100;

                    return (
                      <React.Fragment key={loan.id}>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Monto Restante</p>
                              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">S/{loan.remainingAmount.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Días Restantes</p>
                              <p className="text-xl font-bold text-slate-700 dark:text-slate-200">{daysRemaining} días</p>
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
                              <span>Progreso de Pago</span>
                              <span>{progress.toFixed(0)}%</span>
                            </div>
                            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Próximo Pago</p>
                            <p className="font-bold text-slate-700 dark:text-slate-200">
                              {format(new Date(), 'EEEE dd MMMM', { locale: es })}
                            </p>
                          </div>
                          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Fecha de Inicio</p>
                            <p className="font-bold text-slate-700 dark:text-slate-200">
                              {format(loan.startDate, 'dd/MM/yyyy')}
                            </p>
                          </div>
                          <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
                            <p className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 mb-1">Vencimiento</p>
                            <p className="font-bold text-emerald-700 dark:text-emerald-300">
                              {format(addDays(loan.startDate, loan.termDays), 'dd/MM/yyyy')}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-center lg:justify-end">
                          <div className="text-center lg:text-right space-y-2">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">Monto Entregado</p>
                              <p className="text-lg font-bold text-slate-700 dark:text-slate-200">S/{loan.amountGiven.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">Intereses (+{(((loan.amountToReturn - loan.amountGiven) / loan.amountGiven) * 100).toFixed(0)}%)</p>
                              <p className="text-lg font-bold text-amber-600 dark:text-amber-400">S/{(loan.amountToReturn - loan.amountGiven).toFixed(2)}</p>
                            </div>
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">Total a Devolver</p>
                              <p className="text-2xl font-black text-slate-900 dark:text-white">S/{loan.amountToReturn.toFixed(2)}</p>
                              <p className="text-xs text-slate-500 mt-1 font-medium">Cuota: S/{loan.dailyQuota.toFixed(2)}/día</p>
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <div className="lg:col-span-3 flex items-center justify-center py-8 text-slate-400 italic">
                    Este cliente no tiene créditos activos.
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {sortedAndFilteredClients.length === 0 && (
          <div className="glass rounded-3xl p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <User size={32} />
            </div>
            <p className="text-slate-500">
              {search ? `No se encontraron clientes para "${search}"` : 'No hay clientes registrados aún.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
