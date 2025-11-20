import { NextResponse } from 'next/server';

// Store connected clients
const clients = new Set<ReadableStreamDefaultController>();

// Function to send message to all connected clients
export function sendMessageToClients(message: any) {
    clients.forEach(client => {
        client.enqueue(`data: ${JSON.stringify(message)}\n\n`);
    });
}

// SSE endpoint
export async function GET() {
    const stream = new ReadableStream({
        start(controller) {
            clients.add(controller);
            
            // Remove client when connection closes
            return () => {
                clients.delete(controller);
            };
        }
    });

    return new NextResponse(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}