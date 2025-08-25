export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Solo método POST permitido' });
  }

  try {
    const { file, fileName, fileType } = req.body;
    
    console.log('=== UPLOAD REQUEST ===');
    console.log('File Name:', fileName);
    console.log('File Type:', fileType);
    console.log('File Size (approx):', file ? (file.length * 0.75) + ' bytes' : 'No file');

    if (!file) {
      return res.status(400).json({ 
        success: false,
        error: 'No se proporcionó archivo' 
      });
    }

    // Intentar Cloudinary primero
    try {
      console.log('=== INTENTANDO CLOUDINARY ===');
      
      const formData = new FormData();
      
      // Convertir base64 a blob
      const base64Data = file.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: fileType });
      
      formData.append('file', blob, fileName);
      formData.append('upload_preset', 'whatsapp_uploads');

      const cloudinaryResponse = await fetch('https://api.cloudinary.com/v1_1/dbxvfc2wl/auto/upload', {
        method: 'POST',
        body: formData
      });

      const cloudinaryData = await cloudinaryResponse.json();
      
      if (cloudinaryData.secure_url) {
        console.log('✅ CLOUDINARY SUCCESS:', cloudinaryData.secure_url);
        return res.status(200).json({
          success: true,
          url: cloudinaryData.secure_url,
          service: 'cloudinary'
        });
      }
      
      console.log('❌ Cloudinary falló:', cloudinaryData.error?.message || 'Error desconocido');
      
    } catch (cloudinaryError) {
      console.log('❌ Cloudinary exception:', cloudinaryError.message);
    }

    // Fallback: Imgur
    try {
      console.log('=== FALLBACK: IMGUR ===');
      
      const imgurFormData = new FormData();
      
      // Para Imgur, necesitamos solo la parte base64
      const base64Data = file.split(',')[1];
      imgurFormData.append('image', base64Data);

      const imgurResponse = await fetch('https://api.imgur.com/3/image', {
        method: 'POST',
        headers: {
          'Authorization': 'Client-ID 546c25a59c58ad7'
        },
        body: imgurFormData
      });

      const imgurData = await imgurResponse.json();

      if (imgurData.success && imgurData.data && imgurData.data.link) {
        console.log('✅ IMGUR SUCCESS:', imgurData.data.link);
        return res.status(200).json({
          success: true,
          url: imgurData.data.link,
          service: 'imgur'
        });
      }

      console.log('❌ Imgur falló:', imgurData.data?.error || 'Error desconocido');
      
    } catch (imgurError) {
      console.log('❌ Imgur exception:', imgurError.message);
    }

    // Último recurso: devolver data URL si el archivo es pequeño
    const fileSizeApprox = file.length * 0.75; // Aproximación del tamaño real
    
    if (fileSizeApprox < 5 * 1024 * 1024) { // 5MB
      console.log('⚠️ USANDO DATA URL COMO ÚLTIMO RECURSO');
      return res.status(200).json({
        success: true,
        url: file, // Data URL completa
        service: 'dataurl',
        warning: 'Usando data URL - puede ser lento'
      });
    }

    // Todo falló
    throw new Error('Todos los servicios de upload fallaron y el archivo es muy grande para data URL');

  } catch (error) {
    console.error('❌ ERROR GENERAL EN UPLOAD:', error.message);
    
    return res.status(500).json({
      success: false,
      error: 'Error en upload de archivo',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
}