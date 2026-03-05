import React, { useState } from 'react';
import { User, CreditCard, Calendar, Phone, MapPin, Save, Clock } from 'lucide-react';
import { Client, Loan } from '../types';
import { addDays, format } from 'date-fns';
import { es } from 'date-fns/locale';

interface NewLoanProps {
  onAddLoan: (client: Omit<Client, 'id' | 'createdAt'>, loan: Omit<Loan, 'id' | 'clientId' | 'startDate' | 'status' | 'remainingAmount'>) => void;
}

export default function NewLoan({ onAddLoan }: NewLoanProps) {
  const [formData, setFormData] = useState({
    name: '',
    dni: '',
    address: '',
    phone: '',
    amountGiven: '',
    amountToReturn: '',
    dailyQuota: '',
    interestPercent: '20',
    termDays: '24',
  });

  const expirationDate = formData.termDays ? addDays(new Date(), parseInt(formData.termDays)) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const amountGiven = parseFloat(formData.amountGiven);
    const amountToReturn = parseFloat(formData.amountToReturn);
    const termDays = parseInt(formData.termDays);
    const dailyQuota = parseFloat(formData.dailyQuota) || (amountToReturn / termDays);
    
    onAddLoan(
      {
        name: formData.name,
        dni: formData.dni,
        address: formData.address,
        phone: formData.phone,
      },
      {
        amountGiven,
        amountToReturn,
        termDays,
        dailyQuota,
      }
    );

    setFormData({
      name: '',
      dni: '',
      address: '',
      phone: '',
      amountGiven: '',
      amountToReturn: '',
      dailyQuota: '',
      interestPercent: '20',
      termDays: '24',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      const given = parseFloat(newData.amountGiven);
      const interest = parseFloat(newData.interestPercent);
      const toReturn = parseFloat(newData.amountToReturn);
      const days = parseInt(newData.termDays);
      const quota = parseFloat(newData.dailyQuota);

      if (name === 'amountGiven' || name === 'interestPercent') {
        if (!isNaN(given) && !isNaN(interest)) {
          const calculatedReturn = given + (given * (interest / 100));
          newData.amountToReturn = calculatedReturn.toFixed(2);
          if (!isNaN(days) && days > 0) {
            newData.dailyQuota = (calculatedReturn / days).toFixed(2);
          }
        }
      } else if (name === 'amountToReturn') {
        if (!isNaN(given) && !isNaN(toReturn) && given !== 0) {
          newData.interestPercent = (((toReturn - given) / given) * 100).toFixed(2);
          if (!isNaN(days) && days > 0) {
            newData.dailyQuota = (toReturn / days).toFixed(2);
          }
        }
      } else if (name === 'dailyQuota') {
        if (!isNaN(quota) && !isNaN(days)) {
          const calculatedReturn = quota * days;
          newData.amountToReturn = calculatedReturn.toFixed(2);
          if (!isNaN(given) && given !== 0) {
            newData.interestPercent = (((calculatedReturn - given) / given) * 100).toFixed(2);
          }
        }
      } else if (name === 'termDays') {
        if (!isNaN(toReturn) && !isNaN(days) && days > 0) {
          newData.dailyQuota = (toReturn / days).toFixed(2);
        }
      }
      
      return newData;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold">Nuevo Crédito</h2>
        <p className="text-slate-500 dark:text-slate-400">Registra un nuevo préstamo para un cliente.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass rounded-3xl p-6 md:p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Client Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <User size={16} /> Información del Cliente
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5">Nombre Completo</label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ej. Juan Pérez"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5">DNI / Documento</label>
                  <input
                    required
                    type="text"
                    name="dni"
                    value={formData.dni}
                    onChange={handleChange}
                    placeholder="Documento"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5">Teléfono</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      required
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="987654321"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5">Dirección</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    required
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Av. Principal 123"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Loan Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <CreditCard size={16} /> Detalles del Crédito
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Monto Entregado</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">S/</span>
                    <input
                      required
                      type="number"
                      name="amountGiven"
                      value={formData.amountGiven}
                      onChange={handleChange}
                      placeholder="0.00"
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Intereses (%)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
                    <input
                      required
                      type="number"
                      name="interestPercent"
                      value={formData.interestPercent}
                      onChange={handleChange}
                      placeholder="20"
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Monto a Devolver</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">S/</span>
                    <input
                      required
                      type="number"
                      name="amountToReturn"
                      value={formData.amountToReturn}
                      onChange={handleChange}
                      placeholder="0.00"
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Cuota Diaria</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">S/</span>
                    <input
                      required
                      type="number"
                      name="dailyQuota"
                      value={formData.dailyQuota}
                      onChange={handleChange}
                      placeholder="0.00"
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Plazo (Días)</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      required
                      type="number"
                      name="termDays"
                      value={formData.termDays}
                      onChange={handleChange}
                      placeholder="24"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Vencimiento</label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <div className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-bold">
                      {expirationDate ? format(expirationDate, 'dd/MM/yyyy') : '--/--/----'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
          >
            <Save size={20} />
            Registrar Crédito
          </button>
        </div>
      </form>
    </div>
  );
}
