'use client';

import { useState, useEffect } from 'react';
import { getEmployees, getClients } from '../config/users';

export default function DashboardStats() {
    const [stats, setStats] = useState({
        totalEmployees: 0,
        totalClients: 0,
        assignedClients: 0,
        unassignedClients: 0,
    });

    useEffect(() => {
        const employees = getEmployees();
        const clients = getClients();
        const assignedClients = clients.filter(c => c.assignedEmployees.length > 0);
        const unassignedClients = clients.filter(c => c.assignedEmployees.length === 0);

        setStats({
            totalEmployees: employees.length,
            totalClients: clients.length,
            assignedClients: assignedClients.length,
            unassignedClients: unassignedClients.length,
        });
    }, []);

    const statCards = [
        {
            title: 'Total Employees',
            value: stats.totalEmployees,
            icon: '👥',
            color: 'from-blue-500 to-blue-600',
            bgColor: 'from-blue-50 to-blue-100',
        },
        {
            title: 'Total Clients',
            value: stats.totalClients,
            icon: '🤝',
            color: 'from-green-500 to-green-600',
            bgColor: 'from-green-50 to-green-100',
        },
        {
            title: 'Assigned Clients',
            value: stats.assignedClients,
            icon: '✅',
            color: 'from-purple-500 to-purple-600',
            bgColor: 'from-purple-50 to-purple-100',
        },
        {
            title: 'Unassigned Clients',
            value: stats.unassignedClients,
            icon: '⏳',
            color: 'from-orange-500 to-orange-600',
            bgColor: 'from-orange-50 to-orange-100',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, index) => (
                    <div
                        key={index}
                        className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
                    >
                        <div className={`h-2 bg-gradient-to-r ${card.color}`}></div>
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 bg-gradient-to-br ${card.bgColor} rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300`}>
                                    {card.icon}
                                </div>
                                <div className={`text-3xl font-bold bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                                    {card.value}
                                </div>
                            </div>
                            <h3 className="text-sm font-semibold text-gray-600">{card.title}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 rounded-2xl shadow-xl p-8 text-white">
                <div className="flex items-center justify-between">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold">Welcome to Admin Panel</h2>
                        <p className="text-blue-100 max-w-2xl">
                            Manage your employees and clients efficiently. Create new employees, add clients with phone numbers,
                            and assign employees to clients for better organization.
                        </p>
                    </div>
                    <div className="hidden lg:block">
                        <svg className="w-32 h-32 text-white opacity-20" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
                        </svg>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">
                            👥
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Manage Employees</h3>
                            <p className="text-sm text-gray-500">Create and manage employee accounts</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
                            🤝
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Manage Clients</h3>
                            <p className="text-sm text-gray-500">Add clients and assign to employees</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
