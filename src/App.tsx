import { useState, useEffect } from 'react';
import Layout from './components/Layout';
import NewLoan from './components/NewLoan';
import Collection from './components/Collection';
import ClientList from './components/ClientList';
import Dashboard from './components/Dashboard';
import History from './components/History';
import Trash from './components/Trash';
import { Client, Loan, Payment, View } from './types';

export default function App() {
  const [view, setView] = useState<View>('collect');
  const [clients, setClients] = useState<Client[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedClients = localStorage.getItem('cobroya_clients');
    const savedLoans = localStorage.getItem('cobroya_loans');
    const savedPayments = localStorage.getItem('cobroya_payments');

    if (savedClients) setClients(JSON.parse(savedClients));
    if (savedLoans) setLoans(JSON.parse(savedLoans));
    if (savedPayments) setPayments(JSON.parse(savedPayments));
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cobroya_clients', JSON.stringify(clients));
    localStorage.setItem('cobroya_loans', JSON.stringify(loans));
    localStorage.setItem('cobroya_payments', JSON.stringify(payments));
  }, [clients, loans, payments]);

  const handleAddLoan = (
    clientData: Omit<Client, 'id' | 'createdAt'>, 
    loanData: Omit<Loan, 'id' | 'clientId' | 'startDate' | 'status' | 'remainingAmount'>
  ) => {
    const clientId = crypto.randomUUID();
    const loanId = crypto.randomUUID();
    
    const newClient: Client = {
      ...clientData,
      id: clientId,
      createdAt: Date.now(),
    };

    const newLoan: Loan = {
      ...loanData,
      id: loanId,
      clientId,
      startDate: Date.now(),
      status: 'active',
      remainingAmount: loanData.amountToReturn,
    };

    setClients(prev => [...prev, newClient]);
    setLoans(prev => [...prev, newLoan]);
    setView('collect');
  };

  const handleRegisterPayment = (loanId: string, amount: number, status: 'paid' | 'not_paid') => {
    const paymentId = crypto.randomUUID();
    const newPayment: Payment = {
      id: paymentId,
      loanId,
      amount,
      date: Date.now(),
      status,
    };

    setPayments(prev => [...prev, newPayment]);

    // Update loan remaining amount and status
    setLoans(prev => prev.map(loan => {
      if (loan.id === loanId) {
        const newRemaining = Math.max(0, loan.remainingAmount - amount);
        const isCompleted = newRemaining <= 0;
        
        return {
          ...loan,
          remainingAmount: newRemaining,
          status: isCompleted ? 'completed' : loan.status,
          lastPaymentDate: Date.now(),
        };
      }
      return loan;
    }));
  };

  const handleEditLoan = (loanId: string, updates: Partial<Loan>) => {
    setLoans(prev => prev.map(loan => loan.id === loanId ? { ...loan, ...updates } : loan));
  };

  const handleDeleteLoan = (loanId: string) => {
    setLoans(prev => prev.map(loan => loan.id === loanId ? { ...loan, status: 'deleted' } : loan));
  };

  const handleDeletePayment = (paymentId: string) => {
    const paymentToDelete = payments.find(p => p.id === paymentId);
    if (!paymentToDelete) return;

    // Remove the payment
    setPayments(prev => prev.filter(p => p.id !== paymentId));

    // Restore the loan amount
    setLoans(prev => prev.map(loan => {
      if (loan.id === paymentToDelete.loanId) {
        const restoredAmount = loan.remainingAmount + paymentToDelete.amount;
        // If it was completed, it might become active again
        return {
          ...loan,
          remainingAmount: restoredAmount,
          status: restoredAmount > 0 ? 'active' : loan.status
        };
      }
      return loan;
    }));
  };

  const handleUpdatePayment = (paymentId: string, newAmount: number) => {
    const payment = payments.find(p => p.id === paymentId);
    if (!payment) return;

    const diff = newAmount - payment.amount;

    // Update payment
    setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, amount: newAmount } : p));

    // Update loan
    setLoans(prev => prev.map(loan => {
      if (loan.id === payment.loanId) {
        const newRemaining = Math.max(0, loan.remainingAmount - diff);
        return {
          ...loan,
          remainingAmount: newRemaining,
          status: newRemaining <= 0 ? 'completed' : 'active'
        };
      }
      return loan;
    }));
  };

  const handleRestoreLoan = (loanId: string) => {
    setLoans(prev => prev.map(loan => loan.id === loanId ? { ...loan, status: 'active' } : loan));
  };

  const handlePermanentDelete = (loanId: string) => {
    setLoans(prev => prev.filter(loan => loan.id !== loanId));
    setPayments(prev => prev.filter(p => p.loanId !== loanId));
  };

  return (
    <Layout currentView={view} setView={setView}>
      {view === 'new' && <NewLoan onAddLoan={handleAddLoan} />}
      {view === 'collect' && (
        <Collection 
          clients={clients} 
          loans={loans} 
          payments={payments}
          onRegisterPayment={handleRegisterPayment}
          onEditLoan={handleEditLoan}
          onDeleteLoan={handleDeleteLoan}
          onDeletePayment={handleDeletePayment}
          onUpdatePayment={handleUpdatePayment}
        />
      )}
      {view === 'clients' && <ClientList clients={clients} loans={loans} />}
      {view === 'dashboard' && <Dashboard clients={clients} loans={loans} payments={payments} />}
      {view === 'history' && <History clients={clients} loans={loans} payments={payments} />}
      {view === 'trash' && (
        <Trash 
          clients={clients} 
          loans={loans} 
          onRestore={handleRestoreLoan} 
          onPermanentDelete={handlePermanentDelete} 
        />
      )}
    </Layout>
  );
}
