
import React from 'react';
import { UseMockDataReturnType } from '../hooks/useMockData';
import StatCard from './StatCard';
import { UsersIcon, CurrencyDollarIcon, CalendarIcon, CreditCardIcon } from './Icons';
import { Subscription, SubscriptionStatus, PaymentStatus } from '../types';

const Dashboard: React.FC<UseMockDataReturnType> = ({ clients, plans, subscriptions }) => {
  const activeSubscriptions = subscriptions.filter(s => s.status === SubscriptionStatus.Active);
  
  const activeAndPaidSubscriptions = subscriptions.filter(s => 
    s.status === SubscriptionStatus.Active && s.paymentStatus === PaymentStatus.Paid
  );

  const pendingPaymentSubscriptions = activeSubscriptions.filter(s => s.paymentStatus === PaymentStatus.Unpaid);

  const monthlyRevenue = activeAndPaidSubscriptions.reduce((total, sub) => {
    const plan = plans.find(p => p.id === sub.planId);
    if (plan) {
      return total + (plan.price / (plan.durationInDays / 30));
    }
    return total;
  }, 0);

  const expiringSoon = subscriptions.filter(s => {
    if (s.status !== SubscriptionStatus.Active) return false;
    const expirationDate = new Date(s.expirationDate);
    const today = new Date();
    const daysUntilExpiration = (expirationDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
    return daysUntilExpiration <= 7 && daysUntilExpiration > 0;
  });

  const getClientName = (clientId: string) => clients.find(c => c.id === clientId)?.name || 'Cliente Desconhecido';
  const getPlanName = (planId: string) => plans.find(p => p.id === planId)?.name || 'Plano Desconhecido';

  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('pt-BR');

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Painel</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total de Clientes" value={clients.length} icon={<UsersIcon />} color="bg-blue-500" />
        <StatCard title="Assinaturas Ativas" value={activeSubscriptions.length} icon={<CreditCardIcon />} color="bg-green-500" />
        <StatCard title="Receita Mensal Est." value={`R$${monthlyRevenue.toFixed(2)}`} icon={<CurrencyDollarIcon />} color="bg-yellow-500" />
        <StatCard title="Pagamentos Pendentes" value={pendingPaymentSubscriptions.length} icon={<CurrencyDollarIcon />} color="bg-orange-500" />
      </div>

      <div className="bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-white">Assinaturas Vencendo em Breve (7 dias)</h2>
        {expiringSoon.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-gray-700 text-gray-400">
                <tr>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Plano</th>
                  <th className="p-3">Vence em</th>
                </tr>
              </thead>
              <tbody>
                {expiringSoon.map(sub => (
                  <tr key={sub.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                    <td className="p-3">{getClientName(sub.clientId)}</td>
                    <td className="p-3">{getPlanName(sub.planId)}</td>
                    <td className="p-3 text-red-400 font-medium">{formatDate(sub.expirationDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400 text-center py-4">Nenhuma assinatura vencerá nos próximos 7 dias.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
