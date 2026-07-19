/**
 * Sanitiza los datos del carrito para guardar en localStorage
 * Elimina información innecesaria y reduce el tamaño
 */
export const sanitizeCartForStorage = (cartData) => {
    if (!cartData) return null;

    return {
        items: cartData.items?.map(item => ({
            id: item.id,
            cantidad: item.cantidad,
            total: item.total,
            producto: {
                id: item.producto?.id,
                nombre_producto: item.producto?.nombre_producto,
                precio_producto: item.producto?.precio_producto,
                image_producto: item.producto?.image_producto,
                slug_producto: item.producto?.slug_producto,
                publicado_producto: item.producto?.publicado_producto,
                categoria_id: item.producto?.categoria_id,
                categoria_nombre: item.producto?.categoria_nombre,
            },
            disponible: item.disponible,
        })) || [],
        totalUSD: cartData.totalUSD,
        totalVES: cartData.totalVES,
        exchangeRate: cartData.exchangeRate,
        itemCount: cartData.itemCount,
        loading: false,
        cart_code: cartData.cart_code,
    };
};

/**
 * Sanitiza los datos del cliente para guardar en localStorage
 */
export const sanitizeCustomerForStorage = (customerData) => {
    if (!customerData) return null;

    return {
        nombre_carrito: customerData.nombre_carrito || '',
        apellido_carrito: customerData.apellido_carrito || '',
        telefono_carrito: customerData.telefono_carrito || '',
        cedula_carrito: customerData.cedula_carrito || '',
        metodo_pago: customerData.metodo_pago || '',
        metodo_envio: customerData.metodo_envio || '',
        codigo_carrito: customerData.codigo_carrito || '',
    };
};