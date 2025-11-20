import { NextResponse } from 'next/server';
import { sendWhatsAppMessage } from '@/app/services/whatsapp';

export async function POST(request: Request) {
    try {
        console.log('Received request to send WhatsApp message');
        const body = await request.json();
        const { to, message } = body;

        console.log('Request body:', { to, message });

        if (!to || !message) {
            console.error('Missing required fields');
            return NextResponse.json(
                { error: 'Missing required fields: "to" and "message" are required' },
                { status: 400 }
            );
        }

        // Format the phone number
        const formattedNumber = to.startsWith('+') ? to.substring(1) : to;
        console.log('Formatted number:', formattedNumber);

        const response = await sendWhatsAppMessage(formattedNumber, message);
        console.log('WhatsApp API response:', response);
        
        return NextResponse.json(response);
    } catch (error: any) {
        console.error('Error in WhatsApp API route:', error);
        return NextResponse.json(
            { 
                error: error.message || 'Failed to send message',
                details: error.toString()
            },
            { status: 500 }
        );
    }
}