
import React, { useState } from 'react';
import { UseMockDataReturnType } from '../hooks/useMockData';
import { Plan } from '../types';
import Modal from './Modal';
import { PlusIcon, EditIcon, TrashIcon } from './Icons';

const PlanForm: React.FC<{
    plan?: Plan | null;
    onSave: (plan: Omit<Plan, 'id'> | Plan) => void;
    onClose: () => void;
}> = ({ plan, onSave, onClose }) => {
    const [name, setName] = useState(plan?.name || '');
    const [price, setPrice] = useState(plan?.price || 0);
    const [durationInDays, setDurationInDays] = useState(plan?.durationInDays || 30);
    const [description, setDescription] = useState(plan?.description || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const planData = { name, price, durationInDays, description };
        if (plan) {
            onSave({ ...plan, ...planData });
        } else {
            onSave(planData);
        }
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="plan-name" className="block text-sm font-medium text-gray-300">Nome do Plano</label>
                <input type="text" id="plan-name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="plan-price" className="block text-sm font-medium text-gray-300">Preço (R$)</label>
                    <input type="number" step="0.01" id="plan-price" value={price} onChange={e => setPrice(parseFloat(e.target.value))} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                </div>
                 <div>
                    <label htmlFor="plan-duration" className="block text-sm font-medium text-gray-300">Duração (dias)</label>
                    <input type="number" id="plan-duration" value={durationInDays} onChange={e => setDurationInDays(parseInt(e.target.value))} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                </div>
            </div>
            <div>
                <label htmlFor="plan-description" className="block text-sm font-medium text-gray-300">Descrição</label>
                <textarea id="plan-description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"></textarea>
            </div>
            <div className="flex justify-end pt-4 space-x-2">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition">Salvar Plano</button>
            </div>
        </form>
    );
};

const PlanManagement: React.FC<UseMockDataReturnType> = ({ plans, addPlan, updatePlan, deletePlan }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

    const handleOpenModal = (plan?: Plan) => {
        setEditingPlan(plan || null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingPlan(null);
        setIsModalOpen(false);
    };

    const handleSavePlan = (planData: Omit<Plan, 'id'> | Plan) => {
        if ('id' in planData) {
            updatePlan(planData);
        } else {
            addPlan(planData);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white">Gerenciamento de Planos</h1>
                <button onClick={() => handleOpenModal()} className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Adicionar Plano
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map(plan => (
                    <div key={plan.id} className="bg-gray-800 rounded-lg shadow-lg p-6 flex flex-col justify-between">
                        <div>
                            <h3 className="text-xl font-bold text-blue-400">{plan.name}</h3>
                            <p className="text-3xl font-extrabold text-white my-3">R${plan.price.toFixed(2)}</p>
                            <p className="text-gray-400 text-sm mb-4">{plan.durationInDays} dias</p>
                            <p className="text-gray-300">{plan.description}</p>
                        </div>
                        <div className="flex justify-end mt-6 space-x-2">
                            <button onClick={() => handleOpenModal(plan)} className="p-2 text-yellow-400 hover:text-yellow-300"><EditIcon className="h-5 w-5"/></button>
                            <button onClick={() => deletePlan(plan.id)} className="p-2 text-red-500 hover:text-red-400"><TrashIcon className="h-5 w-5"/></button>
                        </div>
                    </div>
                ))}
            </div>
             {plans.length === 0 && <div className="bg-gray-800 rounded-lg shadow-lg p-6"><p className="text-center text-gray-400 py-8">Nenhum plano encontrado. Adicione um para começar!</p></div>}

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingPlan ? 'Editar Plano' : 'Adicionar Novo Plano'}>
                <PlanForm plan={editingPlan} onSave={handleSavePlan} onClose={handleCloseModal} />
            </Modal>
        </div>
    );
};

export default PlanManagement;
