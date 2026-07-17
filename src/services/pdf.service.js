import PDFDocument from 'pdfkit';

/**
 * Genera el PDF de una factura y lo escribe directamente en el stream
 * de respuesta HTTP (res). No se guarda en disco ni en storage.
 */
export function generarFacturaPDF(pedido, res) {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=factura-${pedido.numero_factura || pedido.id}.pdf`
  );

  doc.pipe(res);

  // ── Encabezado ──────────────────────────────
  doc
    .fontSize(20)
    .fillColor('#d4a843')
    .text('TROPICAL BURGER', { align: 'left' })
    .fontSize(10)
    .fillColor('#666')
    .text('El sabor auténtico que te hace volver')
    .moveDown(1.5);

  doc
    .fontSize(14)
    .fillColor('#000')
    .text(`Factura N° ${pedido.numero_factura || pedido.id}`, { align: 'right' })
    .fontSize(10)
    .fillColor('#666')
    .text(`Fecha: ${new Date(pedido.fecha).toLocaleString('es-EC')}`, { align: 'right' })
    .moveDown(1);

  // ── Datos del cliente ───────────────────────
  doc
    .fontSize(11)
    .fillColor('#000')
    .text(`Cliente: ${pedido.profiles?.nombre_completo || 'N/D'}`)
    .text(`Teléfono: ${pedido.profiles?.telefono || 'N/D'}`)
    .text(`Estado del pedido: ${pedido.estado}`)
    .moveDown(1);

  // ── Tabla de productos ──────────────────────
  const startY = doc.y;
  doc.fontSize(10).fillColor('#000');
  doc.text('Producto', 50, startY, { width: 220, continued: false });
  doc.text('Cant.', 270, startY, { width: 50 });
  doc.text('P. Unit.', 330, startY, { width: 80 });
  doc.text('Subtotal', 420, startY, { width: 80 });

  doc
    .moveTo(50, startY + 15)
    .lineTo(500, startY + 15)
    .strokeColor('#ccc')
    .stroke();

  let y = startY + 22;
  (pedido.pedido_detalle || []).forEach(item => {
    doc.fontSize(9).fillColor('#333');
    doc.text(item.productos?.nombre || `Producto #${item.producto_id}`, 50, y, { width: 220 });
    doc.text(String(item.cantidad), 270, y, { width: 50 });
    doc.text(`$${Number(item.precio_unitario).toFixed(2)}`, 330, y, { width: 80 });
    doc.text(`$${Number(item.subtotal).toFixed(2)}`, 420, y, { width: 80 });
    y += 20;
  });

  doc.moveTo(50, y + 5).lineTo(500, y + 5).strokeColor('#ccc').stroke();

  // ── Total ────────────────────────────────────
  doc
    .fontSize(12)
    .fillColor('#000')
    .text(`TOTAL: $${Number(pedido.total).toFixed(2)}`, 330, y + 15, { width: 170, align: 'right' });

  // ── Pie de página ────────────────────────────
  doc
    .fontSize(8)
    .fillColor('#999')
    .text(
      'Este documento es un comprobante generado digitalmente por Tropical Burger.',
      50,
      750,
      { align: 'center', width: 500 }
    );

  doc.end();
}
