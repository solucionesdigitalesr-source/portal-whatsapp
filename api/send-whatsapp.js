export default async function handler(req, res) {
  // Configurar CORS para todos los requests
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Manejar preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Solo método POST permitido' 
    });
  }

  try {
    const { botId, apiKey, phoneNumber, message, mediaUrl } = req.body;

    console.log('=== INICIO ENVÍO WHATSAPP ===');
    console.log('Bot ID:', botId);
    console.log('Número:', phoneNumber);
    console.log('Mensaje:', message.substring(0, 50) + '...');
    console.log('Media URL:', mediaUrl ? 'Presente' : 'No');

    // Validaciones básicas
    if (!botId || !apiKey || !phoneNumber || !message) {
      return res.status(400).json({
        success: false,
        error: 'Faltan campos obligatorios: botId, apiKey, phoneNumber, message'
      });
    }

    // Preparar payload para Builderbot
    const requestBody = {
      messages: {
        content: message
      },
      number: phoneNumber,
      checkIfExists: false
    };

    // Agregar media si existe
    if (mediaUrl && mediaUrl.trim() !== '') {
      requestBody.messages.mediaUrl = mediaUrl;
      console.log('Media agregada al request');
    }

    console.log('=== ENVIANDO A BUILDERBOT ===');
    console.log('URL:', `https://app.builderbot.cloud/api/v2/${botId}/messages`);

    // Llamar a Builderbot API
    const response = await fetch(`https://app.builderbot.cloud/api/v2/${botId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-builderbot': apiKey
      },
      body: JSON.stringify(requestBody)
    });

    const responseText = await response.text();
    console.log('=== RESPUESTA BUILDERBOT ===');
    console.log('Status:', response.status);
    console.log('Response Text:', responseText);

    let responseData = {};
    try {
      responseData = JSON.parse(responseText);
    } catch (e) {
      console.log('Respuesta no es JSON válido');
      responseData = { rawResponse: responseText };
    }

    if (!response.ok) {
      const errorMsg = responseData.message || responseData.error || `HTTP ${response.status}`;
      console.log('ERROR:', errorMsg);
      
      return res.status(response.status).json({
        success: false,
        error: errorMsg,
        details: responseData
      });
    }

    // Respuesta exitosa
    console.log('✅ ENVÍO EXITOSO');
    return res.status(200).json({
      success: true,
      message: 'Mensaje enviado correctamente',
      data: responseData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ ERROR GENERAL:', error.message);
    console.error('Stack:', error.stack);
    
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
}