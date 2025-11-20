const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

export async function sendWhatsAppMessage(to: string, message: string) {
    console.log('Sending WhatsApp message with:', {
        phoneNumberId: WHATSAPP_PHONE_NUMBER_ID,
        to,
        hasToken: !!WHATSAPP_TOKEN
    });

    if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_NUMBER_ID) {
        throw new Error('Missing WhatsApp configuration. Please check your environment variables.');
    }

    try {
        const url = `https://graph.facebook.com/v17.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;
        console.log('Making request to:', url);

        const payload = {
            messaging_product: "whatsapp",
            to: to,
            type: "template",
            template: {
                name: "hello_world",
                language: {
                    code: "en_US"
                }
            }
        };

        console.log('Request payload:', JSON.stringify(payload, null, 2));

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json();
        
        if (!response.ok) {
            console.error('WhatsApp API error:', data);
            throw new Error(`WhatsApp API error: ${JSON.stringify(data)}`);
        }

        console.log('WhatsApp API response:', data);
        return data;
    } catch (error) {
        console.error('Error sending WhatsApp message:', error);
        throw error;
    }
}