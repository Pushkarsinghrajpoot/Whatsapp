import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        
        console.log('⚡ Received webhook payload:', JSON.stringify(body, null, 2));

        // Verify this is a WhatsApp message webhook
        if (!body.entry?.[0]?.changes?.[0]?.value) {
            console.log('❌ Invalid webhook payload structure');
            return NextResponse.json({ status: 'invalid_payload' }, { status: 400 });
        }

        const value = body.entry[0].changes[0].value;

        // Check if this is a message notification
        if (value.messages && value.messages.length > 0) {
            const message = value.messages[0];
            
            console.log('📩 Received message:', {
                messageId: message.id,
                from: message.from,
                timestamp: new Date(parseInt(message.timestamp) * 1000).toISOString(),
                type: message.type
            });

            // Handle different message types
            switch (message.type) {
                case 'text':
                    if (message.text?.body) {
                        console.log('💬 Text message:', message.text.body);
                        const processedMessage = {
                            id: message.id,
                            from: message.from,
                            text: message.text.body,
                            timestamp: parseInt(message.timestamp) * 1000,
                            type: 'received'
                        };
                        console.log('✅ Processed message:', processedMessage);
                        
                        // Import needs to be dynamic in Edge runtime
                        const { sendMessageToClients } = await import('../messages/route');
                        sendMessageToClients(processedMessage);
                    }
                    break;

                case 'image':
                    console.log('🖼️ Image message received');
                    break;

                case 'document':
                    console.log('📄 Document message received');
                    break;

                default:
                    console.log(`📎 Other message type received: ${message.type}`);
            }
        } else if (value.statuses && value.statuses.length > 0) {
            // Handle message status updates
            const status = value.statuses[0];
            console.log('📊 Message status update:', {
                messageId: status.id,
                status: status.status,
                timestamp: new Date(parseInt(status.timestamp) * 1000).toISOString()
            });
        }

        // Acknowledge the webhook
        return NextResponse.json({ status: 'ok' });
    } catch (error) {
        console.error('❌ Webhook error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        
        // Get verification parameters from Meta
        const mode = searchParams.get('hub.mode');
        const token = searchParams.get('hub.verify_token');
        const challenge = searchParams.get('hub.challenge');

        // Get your verify token from environment variables
        const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

        if (!VERIFY_TOKEN) {
            console.error('WHATSAPP_VERIFY_TOKEN is not set in environment variables');
            return new Response('Configuration Error', { status: 500 });
        }

        console.log('Webhook verification request received');
        console.log('mode:', mode);
        console.log('token:', token);
        console.log('challenge:', challenge);
        console.log('Expected verify token:', VERIFY_TOKEN);
        console.log('Tokens match:', token === VERIFY_TOKEN);

        // Verify the mode and token
        if (mode !== 'subscribe') {
            console.log('Webhook verification failed: invalid mode');
            return new Response('Invalid mode', { status: 403 });
        }

        if (token !== VERIFY_TOKEN) {
            console.log('Webhook verification failed: token mismatch');
            console.log(`Received token: "${token}"`);
            console.log(`Expected token: "${VERIFY_TOKEN}"`);
            return new Response('Invalid verify token', { status: 403 });
        }

        if (!challenge) {
            console.log('Webhook verification failed: no challenge');
            return new Response('Challenge not provided', { status: 400 });
        }

        console.log('Webhook verified successfully');
        console.log('Returning challenge:', challenge);
        return new Response(challenge, {
            status: 200,
            headers: { 'Content-Type': 'text/plain' }
        });
    } catch (error) {
        console.error('Error during webhook verification:', error);
        return new Response('Internal Server Error', { status: 500 });
    }
}