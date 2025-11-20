'use client';

import { Message } from '../types';

interface ChatMessageProps {
    message: Message;
    isOwn: boolean;
}

export function ChatMessage({ message, isOwn }: ChatMessageProps) {
    return (
        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
            <div
                className={`rounded-lg px-4 py-2 max-w-[70%] break-words ${
                    isOwn
                        ? 'bg-indigo-500 text-white'
                        : 'bg-gray-200 text-gray-900'
                }`}
            >
                <p>{message.text}</p>
                <p className={`text-xs mt-1 ${isOwn ? 'text-indigo-100' : 'text-gray-500'}`}>
                    {new Date(message.timestamp).toLocaleTimeString()}
                </p>
            </div>
        </div>
    );
}