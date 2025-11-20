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

export default function ChatInterface({ onSwitchToPanel }: ChatInterfaceProps) {
    const { user, logout } = useAuth();
    const [selectedContact, setSelectedContact] = useState<ContactOrClient | null>(null);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [status, setStatus] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Get contacts based on user role - supports both legacy and new system
    const getContactsList = (): ContactOrClient[] => {
        if (!user) return [];
        
        // Admin can see all clients
        if (user.role === 'admin') {
            return getClients();
        }
        
        // For employees, show assigned clients
        if (user.role === 'employee') {
            return getClientsForUser(user);
        }
        
        // For legacy roles (user, limited), use old contact system
        if (user.role === 'user' || user.role === 'limited') {
            return getContactsForUser(user.role);
        }
        
        return [];
    };

    const contacts = getContactsList();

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
            console.log('Received new message:', newMessage);
            setMessages(prev => [...prev, newMessage]);
        };

        eventSource.onerror = (error) => {
            console.error('EventSource failed:', error);
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedContact || !message.trim()) return;

        setStatus('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    to: '+' + selectedContact.phoneNumber,
                    message: message.trim(),
                }),
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Failed to send message');
            }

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
            console.error('Error:', error);
            setStatus(`Error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredMessages = selectedContact
        ? messages.filter(msg => 
            msg.to === selectedContact.phoneNumber || msg.from === selectedContact.phoneNumber
          )
        : [];

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar - Contact List */}
            <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 text-white">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-green-600 font-bold mr-3">
                                {user?.displayName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h2 className="font-semibold">{user?.displayName}</h2>
                                <p className="text-xs text-green-100 capitalize">{user?.role}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            {onSwitchToPanel && user?.role === 'admin' && (
                                <button
                                    onClick={onSwitchToPanel}
                                    className="flex items-center space-x-2 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                                    title="Switch to Admin Panel"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <span className="text-sm font-medium">Admin Panel</span>
                                </button>
                            )}
                            <button
                                onClick={logout}
                                className="p-2 hover:bg-green-600 rounded-lg transition-colors"
                                title="Logout"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="p-3 border-b border-gray-200">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search contacts..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>

                {/* Contacts List */}
                <div className="flex-1 overflow-y-auto">
                    {contacts.length === 0 ? (
                        <div className="flex items-center justify-center h-full p-6">
                            <div className="text-center">
                                <div className="text-4xl mb-3">📭</div>
                                <p className="text-gray-500 text-sm">No clients assigned yet</p>
                            </div>
                        </div>
                    ) : (
                        contacts.map((contact) => (
                            <div
                                key={contact.id}
                                onClick={() => setSelectedContact(contact)}
                                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                                    selectedContact?.id === contact.id ? 'bg-green-50 border-l-4 border-l-green-500' : ''
                                }`}
                            >
                                <div className="flex items-center">
                                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-xl mr-3">
                                        {contact.avatar || '👤'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-gray-900 truncate">{contact.name}</h3>
                                        <p className="text-sm text-gray-500 truncate">+{contact.phoneNumber}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col">
                {selectedContact ? (
                    <>
                        {/* Chat Header */}
                        <div className="bg-white border-b border-gray-200 p-4 shadow-sm">
                            <div className="flex items-center">
                                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-lg mr-3">
                                    {selectedContact.avatar || '👤'}
                                </div>
                                <div>
                                    <h2 className="font-semibold text-gray-900">{selectedContact.name}</h2>
                                    <p className="text-sm text-gray-500">+{selectedContact.phoneNumber}</p>
                                </div>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 bg-gray-50" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23d1d5db\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}>
                            {filteredMessages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex mb-4 ${msg.type === 'sent' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg shadow ${
                                            msg.type === 'sent'
                                                ? 'bg-green-500 text-white rounded-br-none'
                                                : 'bg-white text-gray-900 rounded-bl-none'
                                        }`}
                                    >
                                        <p className="break-words">{msg.text}</p>
                                        <p className={`text-xs mt-1 ${msg.type === 'sent' ? 'text-green-100' : 'text-gray-500'}`}>
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input */}
                        <div className="bg-white border-t border-gray-200 p-4">
                            {status && (
                                <div className={`mb-3 p-2 rounded-lg text-sm ${
                                    status.includes('Error')
                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                        : 'bg-green-50 text-green-700 border border-green-200'
                                }`}>
                                    {status}
                                </div>
                            )}
                            <form onSubmit={handleSubmit} className="flex items-end space-x-2">
                                <div className="flex-1">
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Type a message..."
                                        rows={1}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none text-gray-900"
                                        disabled={isLoading}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSubmit(e);
                                            }
                                        }}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading || !message.trim()}
                                    className="bg-green-500 text-white p-3 rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                    <div className="flex-1 flex items-center justify-center bg-gray-50">
                        <div className="text-center">
                            <div className="w-32 h-32 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-16 h-16 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">Select a Contact</h3>
                            <p className="text-gray-500">Choose a contact from the list to start messaging</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
