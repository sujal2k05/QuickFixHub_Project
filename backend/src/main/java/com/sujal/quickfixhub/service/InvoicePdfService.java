package com.sujal.quickfixhub.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.sujal.quickfixhub.model.OrderService;
import com.sujal.quickfixhub.model.Provider;
import com.sujal.quickfixhub.model.User;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.text.DecimalFormat;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class InvoicePdfService {

    private static final Color CHARCOAL = new Color(37, 40, 35);
    private static final Color TERRACOTTA = new Color(199, 101, 69);
    private static final Color IVORY = new Color(246, 241, 232);
    private static final Color BORDER = new Color(231, 222, 209);
    private static final Color MUTED = new Color(119, 119, 111);
    private static final Color TEAL_BG = new Color(230, 242, 239);
    private static final Color TEAL_TEXT = new Color(35, 71, 61);
    private static final Color AMBER_BG = new Color(253, 244, 231);
    private static final Color AMBER_TEXT = new Color(184, 115, 46);
    private static final DecimalFormat CURRENCY = new DecimalFormat("#,##0.00");
    private static final DecimalFormat QTY_FMT = new DecimalFormat("#,##0.##");

    private final InvoiceDataService invoiceDataService;

    public InvoicePdfService(InvoiceDataService invoiceDataService) {
        this.invoiceDataService = invoiceDataService;
    }

    @SuppressWarnings("unchecked")
    public byte[] generateInvoice(OrderService order, User user, Provider provider) {
        Map<String, Object> inv = invoiceDataService.buildInvoiceMap(order, user, provider);
        Map<String, Object> customer = (Map<String, Object>) inv.get("customer");
        Map<String, Object> prov = (Map<String, Object>) inv.get("provider");
        List<Map<String, Object>> items = (List<Map<String, Object>>) inv.get("items");

        double subtotal = ((Number) inv.get("subtotal")).doubleValue();
        double discount = ((Number) inv.get("discount")).doubleValue();
        double taxPercent = ((Number) inv.get("taxPercent")).doubleValue();
        double taxAmount = ((Number) inv.get("taxAmount")).doubleValue();
        double total = ((Number) inv.get("total")).doubleValue();
        String paymentStatus = String.valueOf(inv.get("paymentStatus")).toLowerCase();
        boolean isPaid = "paid".equals(paymentStatus);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4, 42, 42, 42, 42);

        try {
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, Color.WHITE);
            Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA, 9, new Color(217, 201, 174));
            Font invoiceTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Color.WHITE);
            Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, MUTED);
            Font valueFont = FontFactory.getFont(FontFactory.HELVETICA, 10, CHARCOAL);
            Font valueBoldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, CHARCOAL);
            Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, TERRACOTTA);
            Font headerCellFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f, CHARCOAL);
            Font totalLabelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, CHARCOAL);
            Font totalValueFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, TERRACOTTA);
            Font footerFont = FontFactory.getFont(FontFactory.HELVETICA, 8, MUTED);

            // Header Banner
            PdfPTable banner = new PdfPTable(2);
            banner.setWidthPercentage(100);
            banner.setWidths(new float[]{60, 40});

            PdfPCell brandCell = new PdfPCell();
            brandCell.setBackgroundColor(CHARCOAL);
            brandCell.setBorder(Rectangle.NO_BORDER);
            brandCell.setPadding(20);
            brandCell.addElement(new Paragraph("QuickFixHub", brandFont));
            Paragraph tagline = new Paragraph("HOME SERVICES PLATFORM  •  SERVICE INVOICE", subtitleFont);
            tagline.setSpacingBefore(4);
            brandCell.addElement(tagline);
            banner.addCell(brandCell);

            PdfPCell invCell = new PdfPCell();
            invCell.setBackgroundColor(CHARCOAL);
            invCell.setBorder(Rectangle.NO_BORDER);
            invCell.setPadding(20);
            invCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            Paragraph invNo = new Paragraph(String.valueOf(inv.get("invoiceNumber")), invoiceTitleFont);
            invNo.setAlignment(Element.ALIGN_RIGHT);
            invCell.addElement(invNo);
            String issuedAt = inv.get("issuedAt") != null && !String.valueOf(inv.get("issuedAt")).isBlank()
                    ? String.valueOf(inv.get("issuedAt"))
                    : LocalDate.now().toString();
            Paragraph invDate = new Paragraph("Issued: " + issuedAt, subtitleFont);
            invDate.setAlignment(Element.ALIGN_RIGHT);
            invDate.setSpacingBefore(4);
            invCell.addElement(invDate);
            if (inv.get("updatedAt") != null && !String.valueOf(inv.get("updatedAt")).isBlank()) {
                Paragraph upd = new Paragraph("Updated: " + inv.get("updatedAt"), subtitleFont);
                upd.setAlignment(Element.ALIGN_RIGHT);
                invCell.addElement(upd);
            }
            banner.addCell(invCell);
            doc.add(banner);

            // Terracotta Accent Bar
            PdfPTable accent = new PdfPTable(1);
            accent.setWidthPercentage(100);
            PdfPCell accentCell = new PdfPCell();
            accentCell.setBackgroundColor(TERRACOTTA);
            accentCell.setBorder(Rectangle.NO_BORDER);
            accentCell.setFixedHeight(4);
            accent.addCell(accentCell);
            accent.setSpacingAfter(20);
            doc.add(accent);

            // Reference & Payment Status Row
            PdfPTable statusRow = new PdfPTable(2);
            statusRow.setWidthPercentage(100);
            statusRow.setWidths(new float[]{68, 32});
            statusRow.setSpacingAfter(18);

            PdfPCell leftInfo = new PdfPCell();
            leftInfo.setBorder(Rectangle.NO_BORDER);
            leftInfo.addElement(new Paragraph("ORDER REFERENCE", labelFont));
            leftInfo.addElement(spacedPara(
                    "Order #" + order.getId() + "  •  " + safe(order.getServiceTitle())
                            + "  (" + safe(order.getDate()) + " at " + safe(order.getTime()) + ")",
                    valueBoldFont, 3
            ));
            statusRow.addCell(leftInfo);

            PdfPCell payBadge = new PdfPCell(new Phrase(
                    "PAYMENT: " + (isPaid ? "PAID" : "UNPAID"),
                    FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, isPaid ? TEAL_TEXT : AMBER_TEXT)
            ));
            payBadge.setBackgroundColor(isPaid ? TEAL_BG : AMBER_BG);
            payBadge.setBorderColor(isPaid ? new Color(47, 93, 80) : AMBER_TEXT);
            payBadge.setBorderWidth(0.75f);
            payBadge.setHorizontalAlignment(Element.ALIGN_CENTER);
            payBadge.setVerticalAlignment(Element.ALIGN_MIDDLE);
            payBadge.setPadding(8);
            statusRow.addCell(payBadge);
            doc.add(statusRow);

            // Parties Cards
            PdfPTable parties = new PdfPTable(2);
            parties.setWidthPercentage(100);
            parties.setWidths(new float[]{50, 50});
            parties.setSpacingAfter(22);

            PdfPCell custCell = createPartyCard("BILLED TO (CUSTOMER)", labelFont);
            custCell.addElement(spacedPara(safe(customer.get("name")), valueBoldFont, 4));
            custCell.addElement(spacedPara("Phone: " + safe(customer.get("contact")), valueFont, 2));
            custCell.addElement(spacedPara("Email: " + safe(customer.get("email")), valueFont, 2));
            if (hasText(customer.get("address"))) {
                custCell.addElement(spacedPara("Address: " + customer.get("address"), valueFont, 2));
            }
            parties.addCell(custCell);

            PdfPCell provCell = createPartyCard("SERVICE PARTNER", labelFont);
            provCell.addElement(spacedPara(safe(prov.get("businessName")), valueBoldFont, 4));
            if (!safe(prov.get("name")).equals(safe(prov.get("businessName")))) {
                provCell.addElement(spacedPara("Partner: " + safe(prov.get("name")), valueFont, 2));
            }
            provCell.addElement(spacedPara("Phone: " + safe(prov.get("contact")), valueFont, 2));
            if (hasText(prov.get("category"))) {
                provCell.addElement(spacedPara("Trade: " + prov.get("category"), valueFont, 2));
            }
            if (hasText(prov.get("location"))) {
                provCell.addElement(spacedPara("Location: " + prov.get("location"), valueFont, 2));
            }
            parties.addCell(provCell);
            doc.add(parties);

            // Itemized Table
            Paragraph detailsHeading = new Paragraph("Itemized Charges", sectionFont);
            detailsHeading.setSpacingAfter(8);
            doc.add(detailsHeading);

            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{50, 12, 19, 19});
            table.setSpacingAfter(14);

            addHeaderCell(table, "ITEM / DESCRIPTION", headerCellFont, Element.ALIGN_LEFT);
            addHeaderCell(table, "QTY", headerCellFont, Element.ALIGN_CENTER);
            addHeaderCell(table, "RATE (INR)", headerCellFont, Element.ALIGN_RIGHT);
            addHeaderCell(table, "AMOUNT (INR)", headerCellFont, Element.ALIGN_RIGHT);

            for (Map<String, Object> item : items) {
                double qty = ((Number) item.get("quantity")).doubleValue();
                double rate = ((Number) item.get("unitPrice")).doubleValue();
                double amount = ((Number) item.get("amount")).doubleValue();
                addBodyCell(table, safe(item.get("description")), valueFont, Element.ALIGN_LEFT);
                addBodyCell(table, QTY_FMT.format(qty), valueFont, Element.ALIGN_CENTER);
                addBodyCell(table, "Rs. " + CURRENCY.format(rate), valueFont, Element.ALIGN_RIGHT);
                addBodyCell(table, "Rs. " + CURRENCY.format(amount), valueBoldFont, Element.ALIGN_RIGHT);
            }
            doc.add(table);

            // Totals Summary
            PdfPTable totals = new PdfPTable(2);
            totals.setWidthPercentage(50);
            totals.setHorizontalAlignment(Element.ALIGN_RIGHT);
            totals.setWidths(new float[]{55, 45});
            totals.setSpacingAfter(22);

            addTotalRow(totals, "Subtotal", "Rs. " + CURRENCY.format(subtotal), valueFont, valueFont, Color.WHITE);
            if (discount > 0) {
                addTotalRow(totals, "Discount", "- Rs. " + CURRENCY.format(discount), valueFont, valueFont, Color.WHITE);
            }
            if (taxPercent > 0) {
                addTotalRow(totals, "Tax / GST (" + QTY_FMT.format(taxPercent) + "%)", "Rs. " + CURRENCY.format(taxAmount), valueFont, valueFont, Color.WHITE);
            }
            addTotalRow(totals, "Total Payable", "Rs. " + CURRENCY.format(total), totalLabelFont, totalValueFont, IVORY);
            doc.add(totals);

            // Notes
            if (hasText(inv.get("invoiceNotes"))) {
                PdfPTable notesTable = new PdfPTable(1);
                notesTable.setWidthPercentage(100);
                notesTable.setSpacingAfter(18);
                PdfPCell notesCell = new PdfPCell();
                notesCell.setBackgroundColor(IVORY);
                notesCell.setBorderColor(BORDER);
                notesCell.setPadding(12);
                notesCell.addElement(new Paragraph("NOTES & WARRANTY TERMS", labelFont));
                notesCell.addElement(spacedPara(String.valueOf(inv.get("invoiceNotes")), valueFont, 4));
                notesTable.addCell(notesCell);
                doc.add(notesTable);
            }

            // Footer
            PdfPTable footer = new PdfPTable(1);
            footer.setWidthPercentage(100);
            PdfPCell fCell = new PdfPCell();
            fCell.setBorder(Rectangle.TOP);
            fCell.setBorderColor(BORDER);
            fCell.setPaddingTop(12);
            fCell.addElement(new Paragraph("QuickFixHub Quality Guarantee", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, CHARCOAL)));
            fCell.addElement(spacedPara(
                    "Thank you for choosing QuickFixHub. Payment is settled directly with the service partner. " +
                    "This is a computer-generated invoice and does not require a physical signature.",
                    footerFont, 4
            ));
            footer.addCell(fCell);
            doc.add(footer);

            doc.close();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate invoice PDF", e);
        }

        return out.toByteArray();
    }

    private PdfPCell createPartyCard(String title, Font labelFont) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(IVORY);
        cell.setBorderColor(BORDER);
        cell.setBorderWidth(0.75f);
        cell.setPadding(14);
        cell.addElement(new Paragraph(title, labelFont));
        return cell;
    }

    private Paragraph spacedPara(String text, Font font, float before) {
        Paragraph p = new Paragraph(text, font);
        p.setSpacingBefore(before);
        return p;
    }

    private void addHeaderCell(PdfPTable table, String text, Font font, int align) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(IVORY);
        cell.setBorderColor(BORDER);
        cell.setPadding(9);
        cell.setHorizontalAlignment(align);
        table.addCell(cell);
    }

    private void addBodyCell(PdfPTable table, String text, Font font, int align) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBorderColor(BORDER);
        cell.setPadding(10);
        cell.setHorizontalAlignment(align);
        table.addCell(cell);
    }

    private void addTotalRow(PdfPTable table, String label, String value, Font lFont, Font vFont, Color bg) {
        PdfPCell lc = new PdfPCell(new Phrase(label, lFont));
        lc.setBackgroundColor(bg);
        lc.setBorderColor(BORDER);
        lc.setPadding(9);
        table.addCell(lc);

        PdfPCell vc = new PdfPCell(new Phrase(value, vFont));
        vc.setBackgroundColor(bg);
        vc.setBorderColor(BORDER);
        vc.setPadding(9);
        vc.setHorizontalAlignment(Element.ALIGN_RIGHT);
        table.addCell(vc);
    }

    private boolean hasText(Object value) {
        return value != null && !String.valueOf(value).trim().isEmpty();
    }

    private String safe(Object value) {
        return hasText(value) ? String.valueOf(value) : "-";
    }
}
