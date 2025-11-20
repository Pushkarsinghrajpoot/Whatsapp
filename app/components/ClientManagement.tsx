'use client';

import { useState, useEffect } from 'react';
import { getClients, saveClient, deleteClient, getEmployees, Client, Employee } from '../config/users';

export default function ClientManagement() {
    const [clients, setClients] = useState<Client[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        phoneNumber: '',
        assignedEmployees: [] as string[],
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setClients(getClients());
        setEmployees(getEmployees());
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const client: Client = {
            id: editingClient?.id || Date.now().toString(),
            name: formData.name,
            phoneNumber: formData.phoneNumber,
            assignedEmployees: formData.assignedEmployees,
            avatar: '👤',
            createdAt: editingClient?.createdAt || Date.now(),
        };

        saveClient(client);
        loadData();
        closeModal();
    };

    const handleEdit = (client: Client) => {
        setEditingClient(client);
        setFormData({
            name: client.name,
            phoneNumber: client.phoneNumber,
            assignedEmployees: client.assignedEmployees,
        });
        setShowModal(true);
    };

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this client?')) {
            deleteClient(id);
            loadData();
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingClient(null);
        setFormData({
            name: '',
            phoneNumber: '',
            assignedEmployees: [],
        });
    };

    const openCreateModal = () => {
        setEditingClient(null);
        setFormData({
            name: '',
            phoneNumber: '',
            assignedEmployees: [],
        });
        setShowModal(true);
    };

    const toggleEmployeeAssignment = (employeeId: string) => {
        setFormData(prev => ({
            ...prev,
            assignedEmployees: prev.assignedEmployees.includes(employeeId)
                ? prev.assignedEmployees.filter(id => id !== employeeId)
                : [...prev.assignedEmployees, employeeId]
        }));
    };

    const getEmployeeNames = (employeeIds: string[]) => {
        return employeeIds
            .map(id => employees.find(e => e.id === id)?.name)
            .filter(Boolean)
            .join(', ') || 'Unassigned';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Client Management</h2>
                    <p className="text-gray-500 mt-1">Add clients and assign them to employees</p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Add Client</span>
                </button>
            </div>

            {/* Client List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {clients.map((client) => (
                    <div
                        key={client.id}
                        className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
                    >
                        <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-600"></div>
                        <div className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center text-white text-2xl shadow-md">
                                        {client.avatar}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{client.name}</h3>
                                        <p className="text-xs text-gray-500">+{client.phoneNumber}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-2 mb-4">
                                <div className="flex items-start text-sm">
                                    <svg className="w-4 h-4 mr-2 mt-0.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    <div>
                                        <p className="font-medium text-gray-700">Assigned To:</p>
                                        <p className={`text-xs ${client.assignedEmployees.length > 0 ? 'text-green-600' : 'text-orange-500'}`}>
                                            {getEmployeeNames(client.assignedEmployees)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex space-x-2">
                                <button
                                    onClick={() => handleEdit(client)}
                                    className="flex-1 bg-green-50 text-green-600 px-4 py-2 rounded-lg font-medium hover:bg-green-100 transition-colors duration-200 flex items-center justify-center space-x-1"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                    <span>Edit</span>
                                </button>
                                <button
                                    onClick={() => handleDelete(client.id)}
                                    className="flex-1 bg-red-50 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-100 transition-colors duration-200 flex items-center justify-center space-x-1"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    <span>Delete</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {clients.length === 0 && (
                    <div className="col-span-full text-center py-12">
                        <div className="text-6xl mb-4">🤝</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Clients Yet</h3>
                        <p className="text-gray-500 mb-4">Create your first client to get started</p>
                        <button
                            onClick={openCreateModal}
                            className="bg-green-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-600 transition-colors"
                        >
                            Add Client
                        </button>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
                            <h3 className="text-2xl font-bold">
                                {editingClient ? 'Edit Client' : 'Add New Client'}
                            </h3>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Client Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Phone Number *
                                </label>
                                <div className="flex items-center space-x-2">
                                    <span className="px-3 py-3 bg-gray-100 border border-gray-300 rounded-lg text-gray-700 font-medium">
                                        +
                                    </span>
                                    <input
                                        type="tel"
                                        value={formData.phoneNumber}
                                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value.replace(/\D/g, '') })}
                                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
                                        placeholder="919999999999"
                                        required
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">Enter number with country code (e.g., 919999999999)</p>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    Assign Employees
                                </label>
                                {employees.length === 0 ? (
                                    <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
                                        No employees available. Create employees first to assign them to clients.
                                    </p>
                                ) : (
                                    <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3">
                                        {employees.map((employee) => (
                                            <label
                                                key={employee.id}
                                                className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={formData.assignedEmployees.includes(employee.id)}
                                                    onChange={() => toggleEmployeeAssignment(employee.id)}
                                                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                                                />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-900">{employee.name}</p>
                                                    <p className="text-xs text-gray-500">@{employee.username}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 bg-gray-100 text-gray-700 px-4 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg"
                                >
                                    {editingClient ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
