
import React, { useState, useEffect } from 'react';
import { UseMockDataReturnType } from '../hooks/useMockData';
import { Subscription, SubscriptionStatus, PaymentStatus } from '../types';
import Modal from './Modal';
import { PlusIcon, TrashIcon, RefreshIcon, WhatsAppIcon, EditIcon, CurrencyDollarIcon } from './Icons';
import { formatPhoneNumberForWhatsApp } from '../utils/formatter';

const SubscriptionForm: React.FC<{
    data: UseMockDataReturnType;
    subscription?: Subscription | null;
    onSave: (sub: Omit<Subscription, 'id' | 'expirationDate' | 'status' | 'paymentStatus'> | Subscription) => void;
    onClose: () => void;
}> = ({ data, subscription, onSave, onClose }) => {
    const { clients, plans } = data;
    const [clientId, setClientId] = useState(clients[0]?.id || '');
    const [planId, setPlanId] = useState(plans[0]?.id || '');
    const [activationDate, setActivationDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        if (subscription) {
            setClientId(subscription.clientId);
            setPlanId(subscription.planId);
            setActivationDate(new Date(subscription.activationDate).toISOString().split('T')[0]);
        } else {
             setClientId(clients[0]?.id || '');
             setPlanId(plans[0]?.id || '');
             setActivationDate(new Date().toISOString().split('T')[0]);
        }
    }, [subscription, clients, plans]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!clientId || !planId){
            alert("Por favor, selecione um cliente e um plano.");
            return;
        }

        if (subscription) {
            onSave({ ...subscription, clientId, planId, activationDate });
        } else {
            onSave({ clientId, planId, activationDate });
        }
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="client-select" className="block text-sm font-medium text-gray-300">Cliente</label>
                <select id="client-select" value={clientId} onChange={e => setClientId(e.target.value)} required disabled={!!subscription} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed">
                    <option value="" disabled>Selecione um cliente</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="plan-select" className="block text-sm font-medium text-gray-300">Plano</label>
                <select id="plan-select" value={planId} onChange={e => setPlanId(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                    <option value="" disabled>Selecione um plano</option>
                    {plans.map(p => <option key={p.id} value={p.id}>{p.name} - R${p.price.toFixed(2)}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="activation-date" className="block text-sm font-medium text-gray-300">Data de Ativação</label>
                <input type="date" id="activation-date" value={activationDate} onChange={e => setActivationDate(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div className="flex justify-end pt-4 space-x-2">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition">{subscription ? 'Salvar Alterações' : 'Criar Assinatura'}</button>
            </div>
        </form>
    );
};

const SubscriptionManagement: React.FC<UseMockDataReturnType> = (props) => {
    const { subscriptions, addSubscription, updateSubscription, renewSubscription, deleteSubscription, toggleSubscriptionPaymentStatus, clients, plans } = props;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);

    const handleOpenModal = (sub?: Subscription) => {
        setEditingSubscription(sub || null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingSubscription(null);
        setIsModalOpen(false);
    };
    
    const handleSaveSubscription = (subData: Omit<Subscription, 'id' | 'expirationDate' | 'status' | 'paymentStatus'> | Subscription) => {
        if ('id' in subData) {
            updateSubscription(subData);
        } else {
            addSubscription(subData);
        }
    };

    const getClientName = (clientId: string) => clients.find(c => c.id === clientId)?.name || 'N/A';
    const getPlanName = (planId: string) => plans.find(p => p.id === planId)?.name || 'N/A';
    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('pt-BR', {timeZone: 'UTC'});
    
    const getStatusBadge = (status: SubscriptionStatus) => {
        switch (status) {
            case SubscriptionStatus.Active:
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-200 text-green-800">Ativa</span>;
            case SubscriptionStatus.Expired:
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-200 text-red-800">Expirada</span>;
            case SubscriptionStatus.Pending:
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-200 text-yellow-800">Pendente</span>;
        }
    };

    const getPaymentStatusBadge = (status: PaymentStatus) => {
        switch (status) {
            case PaymentStatus.Paid:
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-200 text-green-800">Pago</span>;
            case PaymentStatus.Unpaid:
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-200 text-yellow-800">Pendente</span>;
        }
    };
    
    const handleSendMessage = (subscription: Subscription) => {
        const client = clients.find(c => c.id === subscription.clientId);
        if (!client) return;

        const phoneNumber = formatPhoneNumberForWhatsApp(client.phone);
        
        const expirationDate = new Date(subscription.expirationDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Normaliza a data de expiração para meia-noite para comparar apenas as datas
        const expirationDateNormalized = new Date(expirationDate.getFullYear(), expirationDate.getMonth(), expirationDate.getDate());
        
        const timeDiff = expirationDateNormalized.getTime() - today.getTime();
        const daysRemaining = Math.round(timeDiff / (1000 * 3600 * 24));

        let messageText = '';
        
        if (subscription.status === SubscriptionStatus.Expired) {
            messageText = `Olá, ${client.name}! Passando para avisar que seu acesso IPTV venceu. Podemos agendar sua renovação?`;
        } else if (daysRemaining === 0) {
            messageText = `Olá, ${client.name}! Passando para avisar que seu acesso IPTV vence hoje. Podemos agendar sua renovação?`;
        } else {
            messageText = `Olá, ${client.name}! Passando para avisar que seu acesso IPTV vence em ${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}. Podemos agendar sua renovação?`;
        }
        
        const message = encodeURIComponent(messageText);
        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white">Gerenciamento de Assinaturas</h1>
                <button onClick={() => handleOpenModal()} className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Nova Assinatura
                </button>
            </div>

            <div className="bg-gray-800 rounded-lg shadow-lg p-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-gray-700 text-gray-400">
                            <tr>
                                <th className="p-3">Cliente</th>
                                <th className="p-3 hidden sm:table-cell">Plano</th>
                                <th className="p-3 hidden md:table-cell">Vence em</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 hidden sm:table-cell">Pagamento</th>
                                <th className="p-3 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subscriptions.map(sub => (
                                <tr key={sub.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="p-3 font-medium">{getClientName(sub.clientId)}</td>
                                    <td className="p-3 hidden sm:table-cell">{getPlanName(sub.planId)}</td>
                                    <td className="p-3 hidden md:table-cell">{formatDate(sub.expirationDate)}</td>
                                    <td className="p-3">{getStatusBadge(sub.status)}</td>
                                    <td className="p-3 hidden sm:table-cell">{getPaymentStatusBadge(sub.paymentStatus)}</td>
                                    <td className="p-3 text-right space-x-1">
                                        <button 
                                            onClick={() => toggleSubscriptionPaymentStatus(sub.id)} 
                                            className={`p-2 inline-flex ${sub.paymentStatus === PaymentStatus.Paid ? 'text-yellow-400 hover:text-yellow-300' : 'text-green-400 hover:text-green-300'}`} 
                                            title={sub.paymentStatus === PaymentStatus.Paid ? 'Marcar como Pendente' : 'Marcar como Pago'}>
                                            <CurrencyDollarIcon className="h-5 w-5"/>
                                        </button>
                                        <button onClick={() => handleSendMessage(sub)} className="p-2 text-green-400 hover:text-green-300 inline-flex" title="Enviar WhatsApp">
                                            <WhatsAppIcon className="h-5 w-5"/>
                                        </button>
                                        {sub.status === SubscriptionStatus.Expired && (
                                            <button onClick={() => renewSubscription(sub.id)} className="p-2 text-blue-400 hover:text-blue-300 inline-flex" title="Renovar">
                                                <RefreshIcon className="h-5 w-5"/>
                                            </button>
                                        )}
                                        <button onClick={() => handleOpenModal(sub)} className="p-2 text-yellow-400 hover:text-yellow-300 inline-flex" title="Editar">
                                            <EditIcon className="h-5 w-5" />
                                        </button>
                                        <button onClick={() => deleteSubscription(sub.id)} className="p-2 text-red-500 hover:text-red-400 inline-flex" title="Excluir">
                                            <TrashIcon className="h-5 w-5"/>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {subscriptions.length === 0 && <p className="text-center text-gray-400 py-8">Nenhuma assinatura encontrada. Adicione uma para começar!</p>}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingSubscription ? 'Editar Assinatura' : 'Criar Nova Assinatura'}>
                <SubscriptionForm data={props} subscription={editingSubscription} onSave={handleSaveSubscription} onClose={handleCloseModal} />
            </Modal>
        </div>
    );
};

export default SubscriptionManagement;
