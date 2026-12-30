package com.doseclock.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "medicines")
public class Medicine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    private String strength;
    private String doseLabel;

    @Min(0)
    private int tabletsPerDose;

    private String scheduleTime;
    private String period; // Morning, Night, Upcoming
    private String status; // taken, skipped, snoozed, pending, upcoming
    private boolean active;

    @Min(0)
    private int availableTablets;

    private BigDecimal unitPrice;
    private LocalDate expiryDate;
    private String startNote;

    public Medicine() {
    }

    public Medicine(
            String name,
            String strength,
            String doseLabel,
            int tabletsPerDose,
            String scheduleTime,
            String period,
            String status,
            boolean active,
            int availableTablets,
            BigDecimal unitPrice,
            LocalDate expiryDate,
            String startNote) {
        this.name = name;
        this.strength = strength;
        this.doseLabel = doseLabel;
        this.tabletsPerDose = tabletsPerDose;
        this.scheduleTime = scheduleTime;
        this.period = period;
        this.status = status;
        this.active = active;
        this.availableTablets = availableTablets;
        this.unitPrice = unitPrice;
        this.expiryDate = expiryDate;
        this.startNote = startNote;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getStrength() {
        return strength;
    }

    public void setStrength(String strength) {
        this.strength = strength;
    }

    public String getDoseLabel() {
        return doseLabel;
    }

    public void setDoseLabel(String doseLabel) {
        this.doseLabel = doseLabel;
    }

    public int getTabletsPerDose() {
        return tabletsPerDose;
    }

    public void setTabletsPerDose(int tabletsPerDose) {
        this.tabletsPerDose = tabletsPerDose;
    }

    public String getScheduleTime() {
        return scheduleTime;
    }

    public void setScheduleTime(String scheduleTime) {
        this.scheduleTime = scheduleTime;
    }

    public String getPeriod() {
        return period;
    }

    public void setPeriod(String period) {
        this.period = period;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public int getAvailableTablets() {
        return availableTablets;
    }

    public void setAvailableTablets(int availableTablets) {
        this.availableTablets = availableTablets;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    public String getStartNote() {
        return startNote;
    }

    public void setStartNote(String startNote) {
        this.startNote = startNote;
    }
}
