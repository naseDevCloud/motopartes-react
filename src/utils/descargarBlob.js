/**
 * Fuerza la descarga de un Blob en el navegador.
 *
 * Crea un objeto URL temporal, lo asocia a un <a download> y lo revoca al
 * terminar para no filtrar memoria.
 *
 * @param {Blob} blob Contenido del archivo.
 * @param {string} nombreArchivo Nombre sugerido de descarga.
 */
export const descargarBlob = (blob, nombreArchivo = 'documento.pdf') => {
    if (!(blob instanceof Blob)) {
        throw new Error('El archivo recibido no es válido.');
    }

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');

    enlace.href = url;
    enlace.download = nombreArchivo || 'documento.pdf';
    enlace.rel = 'noopener';
    enlace.style.display = 'none';

    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    // Dar tiempo al navegador a iniciar la descarga antes de revocar la URL.
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
};

export default descargarBlob;
