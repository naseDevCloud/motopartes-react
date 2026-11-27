// src/utils/generateCotizacionMessage.js

const generarMensajeCotizacion = (cot) => {
    let mensaje = '';

    // Encabezado
    mensaje += `🏍️ *COTIZACIÓN #${cot.ref_mensaje}*\n\n`;
    mensaje += `*Cliente:* ${cot.nombre_carrito}\n`;
    mensaje += `*Cédula:* ${cot.cedula_carrito}\n`;
    
    // Si viene de la creación manual, no tiene fecha de BD, así que la generamos
    const fecha = cot.creado_el ? new Date(cot.creado_el).toLocaleDateString('es-VE') : new Date().toLocaleDateString('es-VE');
    mensaje += `*Fecha:* ${fecha}\n\n`;

    // Productos
    mensaje += `━━━━━━━━━━━━━━━━\n`;
    mensaje += `*PRODUCTOS SOLICITADOS:*\n`;

    if (cot.items && cot.items.length > 0) {
        cot.items.forEach((item) => {
            // Si viene de la API, el nombre está en item.producto. Si viene del front, viene directo
            const nombreProd = item.producto || item.nombre_producto;
            const precio = item.precio_unitario || item.precio;
            
            mensaje += `📦 *${nombreProd}*\n`;
            if (item.codigo_producto) {
                mensaje += `   REF: ${item.codigo_producto}\n`;
            }
            
            // ✅ AGREGAMOS LA VARIANTE SI EXISTE
            if (item.variante_elegida) {
                mensaje += `   Color/Modelo: *${item.variante_elegida}*\n`;
            }

            mensaje += `   Cantidad: ${item.cantidad} | Precio: $${precio} | Subtotal: $${item.subtotal || (precio * item.cantidad).toFixed(2)}\n`;

            if (item.es_pago_efectivo || item.tipo_precio_elegido === 'oferta_usd') {
                mensaje += `   💵 *Pago en efectivo por oferta*\n`;
            }
        });
    } else {
        mensaje += `📦 Sin productos\n`;
    }

    mensaje += `━━━━━━━━━━━━━━━━\n\n`;

    // Totales
    // Los montos llegan del backend como string decimal ('8.00'), así que se
    // convierten a número para mostrarlos siempre con 2 decimales.
    const descuentoCumpleanos = Number(cot.monto_descuento_cumpleanos || 0);
    const porcentajeCumpleanos = Number(cot.porcentaje_descuento_cumpleanos || 0);

    if (descuentoCumpleanos > 0) {
        // Subtotal antes del descuento: deja ver la cascada (base -> cumpleaños).
        const subtotalBruto = Number(cot.total_pagar || 0) + descuentoCumpleanos;
        mensaje += `🧾 *Subtotal:* $${subtotalBruto.toFixed(2)}\n`;
        mensaje += `🎂 *Descuento de Cumpleaños (-${porcentajeCumpleanos.toFixed(2)}%):* -$${descuentoCumpleanos.toFixed(2)}\n`;
    }

    mensaje += `💰 *TOTAL $: $${cot.total_pagar}*\n`;
    if (cot.total_pagar_bs && cot.total_pagar_bs !== '0') {
        mensaje += `💰 *TOTAL Bs: ${cot.total_pagar_bs}*\n`;
    }

    const incluyeEfectivo = cot.incluye_pago_efectivo ||
        (cot.items && cot.items.some(i => i.es_pago_efectivo || i.tipo_precio_elegido === 'oferta_usd'));

    if (incluyeEfectivo) {
        mensaje += `\n⚠️ *AVISO:* Esta cotización incluye producto(s) con oferta válida SOLO pagando en *efectivo USD*. El monto en efectivo se te confirmará al coordinar el pago.\n`;
    }

    mensaje += `\n💳 *Método de pago:* ${cot.metodo_pago_display || cot.metodo_pago}\n`;
    mensaje += `   *Método de envío:* ${cot.metodo_envio_display || cot.metodo_envio}\n\n`;

    mensaje += `✨ *¿Cómo finalizar tu compra?*\n`;
    mensaje += `1️⃣ Realiza el pago por ${cot.metodo_pago_display || cot.metodo_pago}\n`;
    mensaje += `2️⃣ Envía tu comprobante a este WhatsApp\n`;
    mensaje += `3️⃣ Coordina la entrega con nuestra tienda\n\n`;

    mensaje += `⚠️ *Importante:* Esta cotización tiene validez de 24 horas.\n`;
    mensaje += `¿Tienes alguna duda? ¡Estamos para ayudarte! 🤝\n\n`;

    if (cot.metodo_envio === 'retiro' || cot.metodo_envio_display?.includes('Retiro')) {
        mensaje += `🏪 *RETIRO EN TIENDA:*\n`;
        mensaje += `━━━━━━━━━━━━━━━━\n`;
        mensaje += `📍 *Dirección:* Av. Principal, C.C. Probiker, Local 5\n`;
        mensaje += `🕐 *Horario:* Lun-Vie 8AM-5PM | Sáb 8AM-2PM\n`;
        mensaje += `📄 *Requisitos:* Comprobante + Cédula\n`;
        mensaje += `✨ *Listo en 2 horas*\n`;
    }

    return mensaje;
};

export default generarMensajeCotizacion;