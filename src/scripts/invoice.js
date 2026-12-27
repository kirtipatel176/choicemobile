/**
 * Choice Mobile A4 Consumer & Business Invoice Generator
 * Builds a genuine multi-page PDF 1.4 document client-side (no fake static PDFs)
 * and provides a printable A4 HTML invoice template using verified order & store data.
 */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pdfEscape(str) {
  return String(str ?? '')
    .replace(/[^\x20-\x7E]/g, (ch) => {
      if (ch === '₹') return 'INR ';
      if (ch === '·') return '-';
      if (ch === '—' || ch === '–') return '-';
      if (ch === '−') return '-';
      return ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function numberToWords(amount, currencyCode = 'USD') {
  const whole = Math.floor(Math.max(0, Number(amount) || 0));
  const cents = Math.round((Math.max(0, Number(amount) || 0) - whole) * 100);
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function belowThousand(n) {
    let out = '';
    if (n >= 100) {
      out += ones[Math.floor(n / 100)] + ' Hundred ';
      n %= 100;
    }
    if (n >= 20) {
      out += tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    } else if (n > 0) {
      out += ones[n];
    }
    return out.trim();
  }

  function convert(n) {
    if (n === 0) return 'Zero';
    const scales = ['', 'Thousand', 'Million', 'Billion'];
    let i = 0;
    const parts = [];
    while (n > 0) {
      const chunk = n % 1000;
      if (chunk) {
        parts.unshift(belowThousand(chunk) + (scales[i] ? ' ' + scales[i] : ''));
      }
      n = Math.floor(n / 1000);
      i++;
    }
    return parts.join(' ').trim();
  }

  const unit = currencyCode === 'INR' ? 'Rupees' : 'Dollars';
  const subUnit = currencyCode === 'INR' ? 'Paise' : 'Cents';
  const wholeText = `${convert(whole)} ${unit}`;
  return cents > 0 ? `${wholeText} and ${convert(cents)} ${subUnit} Only` : `${wholeText} Only`;
}

function wrapText(text, maxChars) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) {
      if (line) lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

/**
 * Generates a multi-page A4 PDF (595.28 x 841.89 pt) Blob directly from the order record.
 */
export function buildOrderInvoicePdfBlob(order, storeMeta, formatMoneyFn) {
  const W = 595.28;
  const H = 841.89;
  const M = 42;
  const contentW = W - M * 2;
  const fmt = (val) => pdfEscape(formatMoneyFn(val, order.currency));

  const pages = [];
  let cmds = [];
  let y = H - M;

  const pushPage = () => {
    pages.push(cmds.join('\n'));
    cmds = [];
    y = H - M;
  };

  const text = (x, yy, str, size = 10, font = 'F1', rgb = [0.08, 0.13, 0.23]) => {
    cmds.push(
      `BT /${font} ${size} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${yy.toFixed(2)} Tm (${pdfEscape(str)}) Tj ET`
    );
  };

  const textRight = (rightX, yy, str, size = 10, font = 'F1', rgb = [0.08, 0.13, 0.23]) => {
    const clean = pdfEscape(str);
    const estWidth = clean.length * size * (font === 'F2' ? 0.54 : 0.5);
    text(Math.max(M, rightX - estWidth), yy, clean, size, font, rgb);
  };

  const line = (x1, y1, x2, y2, width = 0.6, rgb = [0.88, 0.9, 0.94]) => {
    cmds.push(
      `${width} w ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
  };

  const rect = (x, yy, w, h, rgb = [0.96, 0.97, 0.99]) => {
    cmds.push(`${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg ${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };

  const drawHeader = (pageNum) => {
    // Top brand header
    text(M, y - 4, storeMeta.businessName || 'Choice Mobile', 18, 'F2', [0.1, 0.34, 0.84]);
    textRight(W - M, y - 2, order.invoiceType === 'business' ? 'TAX / BUSINESS INVOICE' : 'CONSUMER INVOICE', 12, 'F2', [0.08, 0.13, 0.23]);
    y -= 20;

    const addrLines = wrapText(storeMeta.businessAddress, 62);
    for (const al of addrLines) {
      text(M, y, al, 8.5, 'F1', [0.33, 0.39, 0.48]);
      y -= 12;
    }
    text(M, y, `Contact: ${storeMeta.storePhone}${storeMeta.gstin ? ` | Tax ID / GSTIN: ${storeMeta.gstin}` : ''}`, 8.5, 'F1', [0.33, 0.39, 0.48]);

    // Right metadata block
    const metaTop = H - M - 22;
    textRight(W - M, metaTop, `Invoice No: ${order.invoiceNumber}`, 9, 'F2');
    textRight(W - M, metaTop - 13, `Invoice Date: ${order.orderDateFormatted}`, 9, 'F1', [0.33, 0.39, 0.48]);
    textRight(W - M, metaTop - 26, `Order ID: #${order.id}`, 9, 'F1', [0.33, 0.39, 0.48]);
    textRight(W - M, metaTop - 39, `Page ${pageNum}`, 8.5, 'F1', [0.45, 0.5, 0.58]);

    y -= 16;
    line(M, y, W - M, y, 1, [0.85, 0.88, 0.93]);
    y -= 18;
  };

  const drawTableHeader = () => {
    rect(M, y - 16, contentW, 20, [0.92, 0.95, 1]);
    text(M + 6, y - 10, '#', 8.5, 'F2');
    text(M + 24, y - 10, 'Description & Variant', 8.5, 'F2');
    text(M + 255, y - 10, 'Qty', 8.5, 'F2');
    textRight(M + 345, y - 10, 'Unit Price', 8.5, 'F2');
    textRight(M + 415, y - 10, 'Discount', 8.5, 'F2');
    textRight(W - M - 6, y - 10, 'Amount', 8.5, 'F2');
    y -= 24;
  };

  drawHeader(1);

  // Customer Billing & Shipping two-column block
  rect(M, y - 76, contentW, 82, [0.97, 0.98, 0.99]);
  const boxTop = y - 12;
  text(M + 12, boxTop, 'BILLING DETAILS', 8, 'F2', [0.33, 0.39, 0.48]);
  text(M + 270, boxTop, 'SHIPPING ADDRESS', 8, 'F2', [0.33, 0.39, 0.48]);

  const billName = order.invoiceType === 'business' && order.businessInfo?.company
    ? order.businessInfo.company
    : order.address.name;
  text(M + 12, boxTop - 15, billName, 9.5, 'F2');
  text(M + 12, boxTop - 28, order.address.street, 8.5, 'F1', [0.25, 0.3, 0.38]);
  text(M + 12, boxTop - 40, `${order.address.cityStateZip}, ${order.address.country}`, 8.5, 'F1', [0.25, 0.3, 0.38]);
  if (order.invoiceType === 'business' && order.businessInfo?.taxId) {
    text(M + 12, boxTop - 52, `Customer Tax ID / GSTIN: ${order.businessInfo.taxId}`, 8.5, 'F1', [0.1, 0.34, 0.84]);
  } else {
    text(M + 12, boxTop - 52, `Contact: ${order.phoneMasked || order.phone}`, 8.5, 'F1', [0.33, 0.39, 0.48]);
  }

  text(M + 270, boxTop - 15, order.address.name, 9.5, 'F2');
  text(M + 270, boxTop - 28, order.address.street, 8.5, 'F1', [0.25, 0.3, 0.38]);
  text(M + 270, boxTop - 40, `${order.address.cityStateZip}, ${order.address.country}`, 8.5, 'F1', [0.25, 0.3, 0.38]);
  text(M + 270, boxTop - 52, `Delivery: ${order.shippingTitle} (${order.deliveryRange})`, 8.5, 'F1', [0.33, 0.39, 0.48]);

  y -= 98;
  drawTableHeader();

  // Build rows including complimentary gifts
  const rows = [];
  let serial = 1;
  for (const item of order.items) {
    rows.push({
      serial: String(serial++),
      title: `${item.brand ? item.brand + ' ' : ''}${item.name}`,
      sub: [item.variant, item.hsn ? `HSN: ${item.hsn}` : ''].filter(Boolean).join(' | '),
      qty: String(item.qty),
      unit: fmt(item.unitPrice),
      disc: item.discount > 0 ? `-${fmt(item.discount)}` : fmt(0),
      total: fmt(item.lineTotal),
      isGift: false,
    });
    for (const g of item.gifts || []) {
      rows.push({
        serial: '',
        title: `Complimentary Gift: ${g.name}`,
        sub: `${g.variant ? g.variant + ' | ' : ''}Original value: ${fmt(g.retailValue || 0)}`,
        qty: String(item.qty),
        unit: fmt(g.retailValue || 0),
        disc: `-${fmt(g.retailValue || 0)}`,
        total: 'FREE (0.00)',
        isGift: true,
      });
    }
  }

  let currentPage = 1;
  for (const row of rows) {
    const descLines = wrapText(row.title, 42);
    const rowHeight = Math.max(28, descLines.length * 12 + (row.sub ? 14 : 6));
    if (y - rowHeight < 170) {
      text(M, 36, `Continued on page ${currentPage + 1}...`, 8.5, 'F1', [0.45, 0.5, 0.58]);
      pushPage();
      currentPage += 1;
      drawHeader(currentPage);
      drawTableHeader();
    }

    text(M + 6, y - 4, row.serial, 9, 'F1');
    let ly = y - 4;
    for (const dl of descLines) {
      text(M + 24, ly, dl, 9, row.isGift ? 'F1' : 'F2', row.isGift ? [0.07, 0.53, 0.37] : [0.08, 0.13, 0.23]);
      ly -= 12;
    }
    if (row.sub) {
      text(M + 24, ly, row.sub.slice(0, 56), 7.8, 'F1', [0.35, 0.41, 0.5]);
    }
    text(M + 258, y - 4, row.qty, 9, 'F1');
    textRight(M + 345, y - 4, row.unit, 9, 'F1');
    textRight(M + 415, y - 4, row.disc, 9, 'F1');
    textRight(W - M - 6, y - 4, row.total, 9, 'F2', row.isGift ? [0.07, 0.53, 0.37] : [0.08, 0.13, 0.23]);

    y -= rowHeight;
    line(M, y + 4, W - M, y + 4, 0.5, [0.91, 0.93, 0.96]);
    y -= 4;
  }

  if (y < 185) {
    pushPage();
    currentPage += 1;
    drawHeader(currentPage);
  }

  y -= 10;
  // Payment summary box (right) + payment method & amount in words (left)
  const summaryX = W - M - 220;
  text(M, y, 'PAYMENT INFORMATION', 8.5, 'F2', [0.33, 0.39, 0.48]);
  text(M, y - 15, `Payment Method: ${order.paymentLabel}`, 9, 'F1');
  text(M, y - 29, `Payment Status: ${order.paymentStatus}`, 9, 'F2', order.paymentStatus === 'Paid' ? [0.07, 0.53, 0.37] : [0.08, 0.13, 0.23]);
  const wordsWrapped = wrapText(`Amount in Words: ${numberToWords(order.total, order.currency?.code)}`, 44);
  let wy = y - 46;
  for (const wl of wordsWrapped) {
    text(M, wy, wl, 8.2, 'F1', [0.33, 0.39, 0.48]);
    wy -= 11;
  }

  const sumRows = [
    ['Subtotal', fmt(order.subtotal)],
    ...(order.productDiscount > 0 ? [['Product discount', `-${fmt(order.productDiscount)}`]] : []),
    ...(order.couponDiscount > 0 ? [[`Coupon (${order.promoCode || 'Promo'})`, `-${fmt(order.couponDiscount)}`]] : []),
    ['Shipping', order.shipping === 0 ? 'Free' : fmt(order.shipping)],
    ['Applicable tax (included)', order.includedTax > 0 ? fmt(order.includedTax) : 'As calculated'],
  ];
  let sy = y;
  for (const [label, val] of sumRows) {
    text(summaryX, sy, label, 9, 'F1', [0.33, 0.39, 0.48]);
    textRight(W - M, sy, val, 9, 'F1');
    sy -= 15;
  }
  line(summaryX, sy + 5, W - M, sy + 5, 0.8, [0.85, 0.88, 0.93]);
  sy -= 8;
  text(summaryX, sy, 'Total Payable', 11, 'F2');
  textRight(W - M, sy, fmt(order.total), 11, 'F2', [0.1, 0.34, 0.84]);

  // Footer
  line(M, 78, W - M, 78, 0.6, [0.88, 0.9, 0.94]);
  text(M, 62, 'Thank you for shopping with Choice Mobile. Devices ship factory-unlocked with applicable warranty.', 8.5, 'F1', [0.33, 0.39, 0.48]);
  text(M, 48, 'Terms: Standard 14-day return window applies to unopened/eligible devices per store policy. Electronically generated invoice.', 7.8, 'F1', [0.45, 0.5, 0.58]);
  textRight(W - M, 48, 'Authorised Signatory - Choice Mobile', 8, 'F2', [0.33, 0.39, 0.48]);

  pushPage();

  // Assemble PDF 1.4 binary structure with accurate byte offsets
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const font1Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const font2Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  const pageIds = [];
  const pagesObjPlaceholder = addObj(''); // reserved index 3

  for (const stream of pages) {
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesObjPlaceholder} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${font1Id} 0 R /F2 ${font2Id} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesObjPlaceholder - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesObjPlaceholder} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

/**
 * Renders the printable A4 invoice view in a clean print window using Choice Mobile's logo and verified order data.
 */
export function openPrintableA4Invoice(order, storeMeta, formatMoneyFn) {
  const fmt = (val) => escapeHtml(formatMoneyFn(val, order.currency));
  const billName =
    order.invoiceType === 'business' && order.businessInfo?.company
      ? order.businessInfo.company
      : order.address.name;

  const rowsHtml = order.items
    .map((item, index) => {
      const mainRow = `
        <tr>
          <td>${index + 1}</td>
          <td>
            <strong>${escapeHtml(item.brand ? `${item.brand} ${item.name}` : item.name)}</strong>
            <div class="inv-sub">${escapeHtml(item.variant || '')}${item.hsn ? ` · HSN ${escapeHtml(item.hsn)}` : ''}</div>
          </td>
          <td class="num">${item.qty}</td>
          <td class="num">${fmt(item.unitPrice)}</td>
          <td class="num">${item.discount > 0 ? `−${fmt(item.discount)}` : fmt(0)}</td>
          <td class="num"><strong>${fmt(item.lineTotal)}</strong></td>
        </tr>`;
      const giftRows = (item.gifts || [])
        .map(
          (g) => `
          <tr class="inv-gift-row">
            <td></td>
            <td>
              <strong>Complimentary gift: ${escapeHtml(g.name)}</strong>
              <div class="inv-sub">${escapeHtml(g.variant || '')} · Original value ${fmt(g.retailValue || 0)}</div>
            </td>
            <td class="num">${item.qty}</td>
            <td class="num">${fmt(g.retailValue || 0)}</td>
            <td class="num">−${fmt(g.retailValue || 0)}</td>
            <td class="num" style="color:#11885E;font-weight:700;">FREE</td>
          </tr>`
        )
        .join('');
      return mainRow + giftRows;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Choice Mobile Invoice ${escapeHtml(order.id)}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Google Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #15223B; background: #F6F8FC; }
    .inv-sheet { width: 210mm; min-height: 297mm; margin: 20px auto; padding: 18mm; background: #FFFFFF; border-radius: 12px; box-shadow: 0 12px 32px rgba(21,34,59,0.08); display: flex; flex-direction: column; }
    .inv-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; padding-bottom: 18px; border-bottom: 1px solid #E1E6EF; }
    .inv-brand { display: flex; align-items: center; gap: 12px; }
    .inv-brand img { height: 38px; width: auto; }
    .inv-meta { text-align: right; font-size: 13px; color: #55647B; line-height: 1.55; }
    .inv-meta strong { color: #15223B; font-size: 14px; display: block; margin-bottom: 4px; }
    .inv-addrs { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin: 20px 0; padding: 16px; background: #F6F8FC; border-radius: 12px; font-size: 13px; line-height: 1.55; }
    .inv-addrs h4 { margin: 0 0 6px; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: #55647B; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
    thead { display: table-header-group; }
    th { text-align: left; padding: 10px 8px; background: #EAF3FF; color: #15223B; font-size: 12px; font-weight: 600; border-bottom: 1px solid #D5E4FF; }
    td { padding: 11px 8px; border-bottom: 1px solid #E1E6EF; vertical-align: top; }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .inv-sub { font-size: 11.5px; color: #55647B; margin-top: 2px; }
    .inv-summary { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 24px; margin-top: 24px; }
    .inv-totals { border: 1px solid #E1E6EF; border-radius: 12px; padding: 14px 16px; font-size: 13px; }
    .inv-row { display: flex; justify-content: space-between; padding: 5px 0; }
    .inv-row--total { border-top: 1px solid #E1E6EF; margin-top: 8px; padding-top: 10px; font-size: 16px; font-weight: 700; color: #1A56D5; }
    .inv-foot { margin-top: auto; padding-top: 18px; border-top: 1px solid #E1E6EF; display: flex; justify-content: space-between; gap: 16px; font-size: 11.5px; color: #55647B; }
    .inv-toolbar { text-align: center; padding: 14px; }
    .inv-toolbar button { padding: 10px 22px; border: 0; border-radius: 10px; background: #1A56D5; color: #fff; font: 600 14px inherit; cursor: pointer; }
    @media print { body { background: #fff; } .inv-sheet { margin: 0; padding: 0; box-shadow: none; width: auto; min-height: auto; } .inv-toolbar { display: none; } }
  </style>
</head>
<body>
  <div class="inv-toolbar"><button onclick="window.print()">Print / Save A4 PDF</button></div>
  <main class="inv-sheet">
    <header class="inv-head">
      <div>
        <div class="inv-brand">
          <img src="./src/assets/choice.svg" alt="Choice Mobile logo">
          <strong style="font-size:20px;">${escapeHtml(storeMeta.businessName)}</strong>
        </div>
        <p style="margin:8px 0 0;font-size:12.5px;color:#55647B;max-width:340px;line-height:1.5;">
          ${escapeHtml(storeMeta.businessAddress)}<br>
          ${escapeHtml(storeMeta.storePhone)}${storeMeta.gstin ? ` · GSTIN: ${escapeHtml(storeMeta.gstin)}` : ''}
        </p>
      </div>
      <div class="inv-meta">
        <strong>${order.invoiceType === 'business' ? 'BUSINESS INVOICE' : 'CONSUMER INVOICE'}</strong>
        Invoice #: ${escapeHtml(order.invoiceNumber)}<br>
        Invoice date: ${escapeHtml(order.orderDateFormatted)}<br>
        Order #: ${escapeHtml(order.id)}
      </div>
    </header>

    <section class="inv-addrs">
      <div>
        <h4>Billing Details</h4>
        <strong>${escapeHtml(billName)}</strong><br>
        ${escapeHtml(order.address.street)}<br>
        ${escapeHtml(order.address.cityStateZip)}, ${escapeHtml(order.address.country)}<br>
        ${order.invoiceType === 'business' && order.businessInfo?.taxId ? `Tax ID / GSTIN: ${escapeHtml(order.businessInfo.taxId)}` : `Contact: ${escapeHtml(order.phoneMasked || order.phone)}`}
      </div>
      <div>
        <h4>Shipping Address</h4>
        <strong>${escapeHtml(order.address.name)}</strong><br>
        ${escapeHtml(order.address.street)}${order.address.landmark ? `, ${escapeHtml(order.address.landmark)}` : ''}<br>
        ${escapeHtml(order.address.cityStateZip)}, ${escapeHtml(order.address.country)}<br>
        ${escapeHtml(order.shippingTitle)} · ${escapeHtml(order.deliveryRange)}
      </div>
    </section>

    <table>
      <thead>
        <tr>
          <th style="width:36px;">#</th>
          <th>Product &amp; Variant</th>
          <th class="num">Qty</th>
          <th class="num">Unit Price</th>
          <th class="num">Discount</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <section class="inv-summary">
      <div style="font-size:13px;line-height:1.6;">
        <strong>Payment Details</strong><br>
        Method: ${escapeHtml(order.paymentLabel)}<br>
        Status: <span style="color:#11885E;font-weight:600;">${escapeHtml(order.paymentStatus)}</span><br>
        <span style="color:#55647B;font-size:12px;">Amount in words: ${escapeHtml(numberToWords(order.total, order.currency?.code))}</span>
      </div>
      <div class="inv-totals">
        <div class="inv-row"><span>Subtotal</span><span>${fmt(order.subtotal)}</span></div>
        ${order.productDiscount > 0 ? `<div class="inv-row"><span>Product discount</span><span style="color:#11885E;">−${fmt(order.productDiscount)}</span></div>` : ''}
        ${order.couponDiscount > 0 ? `<div class="inv-row"><span>Coupon (${escapeHtml(order.promoCode || 'Promo')})</span><span style="color:#11885E;">−${fmt(order.couponDiscount)}</span></div>` : ''}
        <div class="inv-row"><span>Shipping</span><span style="color:#11885E;">${order.shipping === 0 ? 'Free' : fmt(order.shipping)}</span></div>
        <div class="inv-row"><span>Applicable taxes</span><span>${order.includedTax > 0 ? `${fmt(order.includedTax)} (included)` : 'As calculated'}</span></div>
        <div class="inv-row inv-row--total"><span>Total Payable</span><span>${fmt(order.total)}</span></div>
      </div>
    </section>

    <footer class="inv-foot">
      <div>Thank you for choosing Choice Mobile. Standard store warranty and 14-day return policy apply.</div>
      <div style="text-align:right;white-space:nowrap;"><strong>Authorised Signatory</strong><br>Choice Mobile</div>
    </footer>
  </main>
</body>
</html>`;

  const w = window.open('', '_blank', 'noopener');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
}
