'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getContactsForUser, getClientsForUser, getClients, Contact, Client } from '../config/users';

interface Message {
    id: string;
    text: string;
    from: string;
    to: string;
    timestamp: number;
    type: 'sent' | 'received';
}

type ContactOrClient = Contact | Client;

interface ChatInterfaceProps {
    onSwitchToPanel?: () => void;
}

export default function ChatInterfaceEnhanced({ onSwitchToPanel }: ChatInterfaceProps) {
    const { user, logout } = useAuth();
    const [selectedContact, setSelectedContact] = useState<ContactOrClient | null>(null);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [status, setStatus] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const getContactsList = (): ContactOrClient[] => {
        if (!user) return [];
        if (user.role === 'admin') return getClients();
        if (user.role === 'employee') return getClientsForUser(user);
        if (user.role === 'user' || user.role === 'limited') return getContactsForUser(user.role);
        return [];
    };

    const contacts = getContactsList();
    const filteredContacts = contacts.filter(contact =>
        contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.phoneNumber.includes(searchQuery)
    );

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const eventSource = new EventSource('/api/messages');
        eventSource.onmessage = (event) => {
            const newMessage = JSON.parse(event.data);
            setMessages(prev => [...prev, newMessage]);
        };
        eventSource.onerror = () => eventSource.close();
        return () => eventSource.close();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedContact || !message.trim()) return;

        setStatus('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: '+' + selectedContact.phoneNumber,
                    message: message.trim(),
                }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to send message');

            const newMessage: Message = {
                id: Date.now().toString(),
                text: message,
                from: 'me',
                to: selectedContact.phoneNumber,
                timestamp: Date.now(),
                type: 'sent'
            };

            setMessages(prev => [...prev, newMessage]);
            setMessage('');
            setStatus('Message sent successfully!');
            setTimeout(() => setStatus(''), 3000);
        } catch (error: any) {
            setStatus(`Error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredMessages = selectedContact
        ? messages.filter(msg => msg.to === selectedContact.phoneNumber || msg.from === selectedContact.phoneNumber)
        : [];

    return (
        <div className="flex h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
            {/* Enhanced Sidebar */}
            <div className="w-96 bg-white border-r border-gray-200 flex flex-col shadow-xl">
                {/* Premium Header */}
                <div className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 p-6 text-white relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center text-white font-bold border-2 border-white/30 shadow-lg">
                                    {user?.displayName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h2 className="font-bold text-lg">{user?.displayName}</h2>
                                    <p className="text-xs text-emerald-100 capitalize flex items-center">
                                        <span className="w-2 h-2 bg-green-300 rounded-full mr-1.5 animate-pulse"></span>
                                        {user?.role}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                {onSwitchToPanel && user?.role === 'admin' && (
                                    <button
                                        onClick={onSwitchToPanel}
                                        className="p-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-xl rounded-xl transition-all duration-200 border border-white/30 shadow-lg hover:shadow-xl"
                                        title="Admin Panel"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </button>
                                )}
                                <button
                                    onClick={logout}
                                    className="p-2.5 bg-white/20 hover:bg-red-500/90 backdrop-blur-xl rounded-xl transition-all duration-200 border border-white/30 shadow-lg hover:shadow-xl"
                                    title="Logout"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Enhanced Search */}
                <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <div className="relative">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search contacts..."
                            className="w-full pl-11 pr-4 py-3 bg-white border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-400 shadow-sm hover:shadow-md"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-3.5 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-3 p-0.5 hover:bg-gray-200 rounded-full"
                            >
                                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>

                {/* Enhanced Contacts List */}
                <div className="flex-1 overflow-y-auto">
                    {filteredContacts.length === 0 ? (
                        <div className="flex items-center justify-center h-full p-6">
                            <div className="text-center">
                                <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <span className="text-4xl">😔</span>
                                </div>
                                <p className="text-gray-500 font-medium">{searchQuery ? 'No contacts found' : 'No clients assigned yet'}</p>
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="mt-3 text-emerald-600 text-sm font-medium hover:underline"
                                    >
                                        Clear search
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="p-2">
                            {filteredContacts.map((contact) => (
                                <div
                                    key={contact.id}
                                    onClick={() => setSelectedContact(contact)}
                                    className={`mb-2 p-4 rounded-2xl cursor-pointer transition-all duration-200 group ${
                                        selectedContact?.id === contact.id
                                            ? 'bg-gradient-to-r from-emerald-50 to-green-50 shadow-lg scale-[1.02] border-2 border-emerald-200'
                                            : 'hover:bg-gray-50 hover:shadow-md border-2 border-transparent'
                                    }`}
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className="relative">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg ${
                                                selectedContact?.id === contact.id
                                                    ? 'bg-gradient-to-br from-emerald-500 to-green-600'
                                                    : 'bg-gradient-to-br from-emerald-400 to-teal-500 group-hover:from-emerald-500 group-hover:to-teal-600'
                                            } transition-all duration-200`}>
                                                {contact.avatar || '👤'}
                                            </div>
                                            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-400 border-2 border-white rounded-full"></div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-gray-900 truncate text-lg">{contact.name}</h3>
                                            <p className="text-sm text-gray-500 truncate flex items-center">
                                                <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                </svg>
                                                +{contact.phoneNumber}
                                            </p>
                                        </div>
                                        {selectedContact?.id === contact.id && (
                                            <svg className="w-6 h-6 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Enhanced Chat Area */}
            <div className="flex-1 flex flex-col">
                {selectedContact ? (
                    <>
                        {/* Premium Chat Header */}
                        <div className="bg-white border-b border-gray-200 p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="relative">
                                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg">
                                            {selectedContact.avatar || '👤'}
                                        </div>
                                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 border-2 border-white rounded-full"></div>
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-gray-900 text-lg">{selectedContact.name}</h2>
                                        <p className="text-sm text-gray-500 flex items-center">
                                            <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                                            +{selectedContact.phoneNumber}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button className="p-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                    </button>
                                    <button className="p-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Premium Messages Area */}
                        <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-gray-50 to-slate-50">
                            <div className="max-w-4xl mx-auto space-y-4">
                                {filteredMessages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex ${msg.type === 'sent' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                                    >
                                        <div
                                            className={`max-w-md px-5 py-3 rounded-3xl shadow-lg ${
                                                msg.type === 'sent'
                                                    ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-br-md'
                                                    : 'bg-white text-gray-900 rounded-bl-md border border-gray-200'
                                            }`}
                                        >
                                            <p className="break-words leading-relaxed">{msg.text}</p>
                                            <p className={`text-xs mt-2 ${msg.type === 'sent' ? 'text-emerald-100' : 'text-gray-400'} flex items-center justify-end`}>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                {msg.type === 'sent' && (
                                                    <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>
                        </div>

                        {/* Premium Input Area */}
                        <div className="bg-white border-t border-gray-200 p-5">
                            {status && (
                                <div className={`mb-3 p-3 rounded-xl text-sm font-medium flex items-center ${
                                    status.includes('Error')
                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}>
                                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    {status}
                                </div>
                            )}
                            <form onSubmit={handleSubmit} className="flex items-end space-x-3">
                                <div className="flex-1 relative">
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Type your message..."
                                        rows={1}
                                        className="w-full px-5 py-4 pr-12 border-2 border-gray-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none text-gray-900 placeholder-gray-400 bg-gray-50 shadow-sm hover:shadow-md transition-all duration-200"
                                        disabled={isLoading}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSubmit(e);
                                            }
                                        }}
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-4 bottom-4 text-gray-400 hover:text-gray-600 transition-colors"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </button>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading || !message.trim()}
                                    className="p-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-2xl hover:from-emerald-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:hover:scale-100"
                                >
                                    {isLoading ? (
                                        <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : (
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                        </svg>
                                    )}
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-slate-50">
                        <div className="text-center max-w-md">
                            <div className="w-40 h-40 bg-gradient-to-br from-emerald-100 via-green-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                                <svg className="w-20 h-20 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-3">Select a Contact</h3>
                            <p className="text-gray-500 leading-relaxed">Choose a contact from the list to start your conversation and send messages</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
