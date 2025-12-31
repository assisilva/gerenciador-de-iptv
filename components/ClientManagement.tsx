
import React, { useState } from 'react';
import { UseMockDataReturnType } from '../hooks/useMockData';
import { Client, SubscriptionStatus } from '../types';
import Modal from './Modal';
import { PlusIcon, EditIcon, TrashIcon, WhatsAppIcon, RefreshIcon } from './Icons';
import { formatPhoneNumberForWhatsApp } from '../utils/formatter';

const ClientForm: React.FC<{
    client?: Client | null;
    onSave: (client: Omit<Client, 'id' | 'createdAt'> | Client) => void;
    onClose: () => void;
}> = ({ client, onSave, onClose }) => {
    const [name, setName] = useState(client?.name || '');
    const [email, setEmail] = useState(client?.email || '');
    const [phone, setPhone] = useState(client?.phone || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const clientData = { name, email, phone };
        if (client) {
            onSave({ ...client, ...clientData });
        } else {
            onSave(clientData);
        }
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-300">Nome</label>
                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300">E-mail</label>
                <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-300">Telefone</label>
                <input type="tel" id="phone" value={phone} onChange={e => setPhone(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div className="flex justify-end pt-4 space-x-2">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition">Salvar Cliente</button>
            </div>
        </form>
    );
};


const ClientManagement: React.FC<UseMockDataReturnType> = ({ 
    clients, addClient, updateClient, deleteClient, 
    subscriptions, renewClientLatestSubscription 
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);

    const handleOpenModal = (client?: Client) => {
        setEditingClient(client || null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingClient(null);
        setIsModalOpen(false);
    };

    const handleSaveClient = (clientData: Omit<Client, 'id' | 'createdAt'> | Client) => {
        if ('id' in clientData) {
            updateClient(clientData);
        } else {
            addClient(clientData);
        }
    };
    
    const handleSendMessage = (client: Client) => {
        const phoneNumber = formatPhoneNumberForWhatsApp(client.phone);
        const message = encodeURIComponent(`Olá, ${client.name}! Entramos em contato sobre sua conta IPTV.`);
        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
    };

    const handleRenewClient = (clientId: string) => {
        const success = renewClientLatestSubscription(clientId);
        if (success) {
            alert('A assinatura expirada mais recente do cliente foi renovada com sucesso!');
        } else {
            alert('Este cliente não possui assinaturas expiradas para renovar.');
        }
    };

    const clientHasExpiredSubscription = (clientId: string): boolean => {
        return subscriptions.some(s => s.clientId === clientId && s.status === SubscriptionStatus.Expired);
    };

    const getLatestActiveSubscriptionExpiry = (clientId: string): string | null => {
        const clientActiveSubscriptions = subscriptions.filter(
            s => s.clientId === clientId && s.status === SubscriptionStatus.Active
        );

        if (clientActiveSubscriptions.length === 0) {
            return null;
        }

        clientActiveSubscriptions.sort((a, b) => new Date(b.expirationDate).getTime() - new Date(a.expirationDate).getTime());
        
        return clientActiveSubscriptions[0].expirationDate;
    };
    
    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('pt-BR', {timeZone: 'UTC'});

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white">Gerenciamento de Clientes</h1>
                <button onClick={() => handleOpenModal()} className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Adicionar Cliente
                </button>
            </div>
            
            <div className="bg-gray-800 rounded-lg shadow-lg p-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-gray-700 text-gray-400">
                            <tr>
                                <th className="p-3">Nome</th>
                                <th className="p-3 hidden sm:table-cell">E-mail</th>
                                <th className="p-3 hidden md:table-cell">Telefone</th>
                                <th className="p-3 hidden lg:table-cell">Vencimento</th>
                                <th className="p-3 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.map(client => {
                                const expiryDate = getLatestActiveSubscriptionExpiry(client.id);
                                return (
                                <tr key={client.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="p-3 font-medium">{client.name}</td>
                                    <td className="p-3 hidden sm:table-cell">{client.email}</td>
                                    <td className="p-3 hidden md:table-cell">{client.phone}</td>
                                    <td className="p-3 hidden lg:table-cell">
                                        {expiryDate ? formatDate(expiryDate) : <span className="text-gray-500">Nenhuma ativa</span>}
                                    </td>
                                    <td className="p-3 text-right">
                                        {clientHasExpiredSubscription(client.id) && (
                                            <button onClick={() => handleRenewClient(client.id)} className="p-2 text-blue-400 hover:text-blue-300" title="Renovar Assinatura">
                                                <RefreshIcon className="h-5 w-5"/>
                                            </button>
                                        )}
                                        <button onClick={() => handleSendMessage(client)} className="p-2 text-green-400 hover:text-green-300" title="Enviar WhatsApp"><WhatsAppIcon className="h-5 w-5"/></button>
                                        <button onClick={() => handleOpenModal(client)} className="p-2 text-yellow-400 hover:text-yellow-300" title="Editar"><EditIcon className="h-5 w-5"/></button>
                                        <button onClick={() => deleteClient(client.id)} className="p-2 text-red-500 hover:text-red-400" title="Excluir"><TrashIcon className="h-5 w-5"/></button>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
                 {clients.length === 0 && <p className="text-center text-gray-400 py-8">Nenhum cliente encontrado. Adicione um para começar!</p>}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingClient ? 'Editar Cliente' : 'Adicionar Novo Cliente'}>
                <ClientForm client={editingClient} onSave={handleSaveClient} onClose={handleCloseModal} />
            </Modal>
        </div>
    );
};

export default ClientManagement;
