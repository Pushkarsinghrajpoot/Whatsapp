export interface Message {
    id: string;
    text: string;
    from: string;
    to: string;
    timestamp: number;
    type: 'sent' | 'received';
}

export interface Contact {
    phoneNumber: string;
    lastMessage?: string;
    unreadCount: number;
    timestamp: number;
}