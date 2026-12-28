package com.sujal.quickfixhub.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "OrderService")
public class OrderService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    private String userName;
    private String userContact;
    private String email;
    private String serviceProviderName;

    // Preserves the existing MySQL column name from the legacy Hibernate schema
    @Column(name = "servideProviderContact")
    private String serviceProviderContact;

    private String date;
    private String time;
    private String serviceTitle;
    private String serviceDescription;
    private String status;

    private String issueImageUrl;
    private String completionImageUrl;
    private Double serviceCharge;

    @Column(length = 1000)
    private String invoiceNotes;

    @Column(length = 4000)
    private String invoiceItemsJson;

    private Double invoiceDiscount;
    private Double invoiceTaxPercent;
    private String paymentStatus;
    private String invoiceBusinessName;
    private String invoiceUpdatedAt;

    private String completedAt;

    public OrderService() {
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getUserContact() {
        return userContact;
    }

    public void setUserContact(String userContact) {
        this.userContact = userContact;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getServiceProviderName() {
        return serviceProviderName;
    }

    public void setServiceProviderName(String serviceProviderName) {
        this.serviceProviderName = serviceProviderName;
    }

    public String getServiceProviderContact() {
        return serviceProviderContact;
    }

    public void setServiceProviderContact(String serviceProviderContact) {
        this.serviceProviderContact = serviceProviderContact;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getServiceTitle() {
        return serviceTitle;
    }

    public void setServiceTitle(String serviceTitle) {
        this.serviceTitle = serviceTitle;
    }

    public String getServiceDescription() {
        return serviceDescription;
    }

    public void setServiceDescription(String serviceDescription) {
        this.serviceDescription = serviceDescription;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getIssueImageUrl() {
        return issueImageUrl;
    }

    public void setIssueImageUrl(String issueImageUrl) {
        this.issueImageUrl = issueImageUrl;
    }

    public String getCompletionImageUrl() {
        return completionImageUrl;
    }

    public void setCompletionImageUrl(String completionImageUrl) {
        this.completionImageUrl = completionImageUrl;
    }

    public Double getServiceCharge() {
        return serviceCharge;
    }

    public void setServiceCharge(Double serviceCharge) {
        this.serviceCharge = serviceCharge;
    }

    public String getInvoiceNotes() {
        return invoiceNotes;
    }

    public void setInvoiceNotes(String invoiceNotes) {
        this.invoiceNotes = invoiceNotes;
    }

    public String getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(String completedAt) {
        this.completedAt = completedAt;
    }

    public String getInvoiceItemsJson() {
        return invoiceItemsJson;
    }

    public void setInvoiceItemsJson(String invoiceItemsJson) {
        this.invoiceItemsJson = invoiceItemsJson;
    }

    public Double getInvoiceDiscount() {
        return invoiceDiscount;
    }

    public void setInvoiceDiscount(Double invoiceDiscount) {
        this.invoiceDiscount = invoiceDiscount;
    }

    public Double getInvoiceTaxPercent() {
        return invoiceTaxPercent;
    }

    public void setInvoiceTaxPercent(Double invoiceTaxPercent) {
        this.invoiceTaxPercent = invoiceTaxPercent;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getInvoiceBusinessName() {
        return invoiceBusinessName;
    }

    public void setInvoiceBusinessName(String invoiceBusinessName) {
        this.invoiceBusinessName = invoiceBusinessName;
    }

    public String getInvoiceUpdatedAt() {
        return invoiceUpdatedAt;
    }

    public void setInvoiceUpdatedAt(String invoiceUpdatedAt) {
        this.invoiceUpdatedAt = invoiceUpdatedAt;
    }
}
