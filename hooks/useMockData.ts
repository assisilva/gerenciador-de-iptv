
import { useState, useEffect } from 'react';
import { Client, Plan, Subscription, SubscriptionStatus, PaymentStatus } from '../types';

const initialClients: Client[] = [
  { id: 'c1', name: 'João da Silva', email: 'joao.silva@example.com', phone: '11-98765-4321', createdAt: new Date(2023, 0, 15).toISOString() },
  { id: 'c2', name: 'Maria Oliveira', email: 'maria.oliveira@example.com', phone: '21-91234-5678', createdAt: new Date(2023, 1, 20).toISOString() },
  { id: 'c3', name: 'Pedro Souza', email: 'pedro.souza@example.com', phone: '31-99999-8888', createdAt: new Date(2023, 2, 10).toISOString() },
];

const initialPlans: Plan[] = [
  { id: 'p1', name: 'Mensal', price: 30.00, durationInDays: 30, description: 'Acesso completo por 30 dias.' },
  { id: 'p2', name: 'Semestral', price: 150.00, durationInDays: 182, description: 'Acesso completo por 6 meses.' },
  { id: 'p3', name: 'Anual', price: 250.00, durationInDays: 365, description: 'Acesso completo por 1 ano.' },
];

const initialSubscriptions: Subscription[] = [
  { id: 's1', clientId: 'c1', planId: 'p2', activationDate: new Date(new Date().setDate(new Date().getDate() - 60)).toISOString(), expirationDate: new Date(new Date().setDate(new Date().getDate() + 122)).toISOString(), status: SubscriptionStatus.Active, paymentStatus: PaymentStatus.Paid },
  { id: 's2', clientId: 'c2', planId: 'p1', activationDate: new Date(new Date().setDate(new Date().getDate() - 40)).toISOString(), expirationDate: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(), status: SubscriptionStatus.Expired, paymentStatus: PaymentStatus.Paid },
  { id: 's3', clientId: 'c3', planId: 'p3', activationDate: new Date(new Date().setDate(new Date().getDate() - 300)).toISOString(), expirationDate: new Date(new Date().setDate(new Date().getDate() + 65)).toISOString(), status: SubscriptionStatus.Active, paymentStatus: PaymentStatus.Unpaid },
  { id: 's4', clientId: 'c1', planId: 'p1', activationDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(), expirationDate: new Date(new Date().setDate(new Date().getDate() + 25)).toISOString(), status: SubscriptionStatus.Active, paymentStatus: PaymentStatus.Paid },
];

export const useMockData = () => {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(initialSubscriptions);

  useEffect(() => {
    const interval = setInterval(() => {
      setSubscriptions(subs => 
        subs.map(sub => {
          if (new Date(sub.expirationDate) < new Date() && sub.status === SubscriptionStatus.Active) {
            return { ...sub, status: SubscriptionStatus.Expired };
          }
          return sub;
        })
      );
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const addClient = (client: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = { ...client, id: `c${Date.now()}`, createdAt: new Date().toISOString() };
    setClients(prev => [...prev, newClient]);
  };

  const updateClient = (updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
  };

  const deleteClient = (clientId: string) => {
    setClients(prev => prev.filter(c => c.id !== clientId));
    setSubscriptions(prev => prev.filter(s => s.clientId !== clientId));
  };
  
  const addPlan = (plan: Omit<Plan, 'id'>) => {
    const newPlan: Plan = { ...plan, id: `p${Date.now()}` };
    setPlans(prev => [...prev, newPlan]);
  };

  const updatePlan = (updatedPlan: Plan) => {
    setPlans(prev => prev.map(p => p.id === updatedPlan.id ? updatedPlan : p));
  };

  const deletePlan = (planId: string) => {
    setPlans(prev => prev.filter(p => p.id !== planId));
  };
  
  const addSubscription = (sub: Omit<Subscription, 'id' | 'expirationDate' | 'status' | 'paymentStatus'>) => {
    const plan = plans.find(p => p.id === sub.planId);
    if (!plan) return;
    const activationDate = new Date(sub.activationDate);
    const expirationDate = new Date(new Date(activationDate).setDate(new Date(activationDate).getDate() + plan.durationInDays));
    const newSubscription: Subscription = { 
        ...sub, 
        id: `s${Date.now()}`,
        expirationDate: expirationDate.toISOString(), 
        status: new Date() > expirationDate ? SubscriptionStatus.Expired : SubscriptionStatus.Active,
        paymentStatus: PaymentStatus.Unpaid,
    };
    setSubscriptions(prev => [...prev, newSubscription]);
  };

  const updateSubscription = (updatedSub: Subscription) => {
    const plan = plans.find(p => p.id === updatedSub.planId);
    if (!plan) return;

    const activationDate = new Date(updatedSub.activationDate);
    // Adiciona um dia para corrigir problemas de fuso horário na data de ativação
    activationDate.setDate(activationDate.getDate() + 1);

    const expirationDate = new Date(activationDate);
    expirationDate.setDate(activationDate.getDate() + plan.durationInDays);

    const finalSub = {
        ...updatedSub,
        expirationDate: expirationDate.toISOString(),
        status: new Date() > expirationDate ? SubscriptionStatus.Expired : SubscriptionStatus.Active
    };

    setSubscriptions(prev => prev.map(s => s.id === finalSub.id ? finalSub : s));
  };

  const renewSubscription = (subscriptionId: string) => {
    setSubscriptions(prev => prev.map(sub => {
      if (sub.id === subscriptionId) {
        const plan = plans.find(p => p.id === sub.planId);
        if (!plan) return sub;
        const newExpirationDate = new Date(sub.expirationDate);
        newExpirationDate.setDate(newExpirationDate.getDate() + plan.durationInDays);
        return {
          ...sub,
          activationDate: sub.expirationDate,
          expirationDate: newExpirationDate.toISOString(),
          status: SubscriptionStatus.Active,
          paymentStatus: PaymentStatus.Unpaid,
        };
      }
      return sub;
    }));
  };

  const deleteSubscription = (subscriptionId: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== subscriptionId));
  };

  const toggleSubscriptionPaymentStatus = (subscriptionId: string) => {
    setSubscriptions(prev => prev.map(sub => {
        if (sub.id === subscriptionId) {
            return {
                ...sub,
                paymentStatus: sub.paymentStatus === PaymentStatus.Paid ? PaymentStatus.Unpaid : PaymentStatus.Paid
            };
        }
        return sub;
    }));
  };
  
  const renewClientLatestSubscription = (clientId: string) => {
    const clientSubscriptions = subscriptions.filter(
      s => s.clientId === clientId && s.status === SubscriptionStatus.Expired
    );

    if (clientSubscriptions.length === 0) {
      console.warn(`Nenhuma assinatura expirada encontrada para o cliente ${clientId}`);
      return false;
    }

    // Ordena por data de expiração para encontrar a mais recente
    clientSubscriptions.sort((a, b) => new Date(b.expirationDate).getTime() - new Date(a.expirationDate).getTime());
    
    const latestExpiredSubscription = clientSubscriptions[0];
    
    renewSubscription(latestExpiredSubscription.id);
    return true;
  };

  return {
    clients, addClient, updateClient, deleteClient,
    plans, addPlan, updatePlan, deletePlan,
    subscriptions, addSubscription, updateSubscription, renewSubscription, deleteSubscription,
    toggleSubscriptionPaymentStatus,
    renewClientLatestSubscription
  };
};

export type UseMockDataReturnType = ReturnType<typeof useMockData>;
