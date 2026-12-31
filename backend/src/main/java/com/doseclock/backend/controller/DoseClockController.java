package com.doseclock.backend.controller;

import com.doseclock.backend.entity.DoctorVisit;
import com.doseclock.backend.entity.Expense;
import com.doseclock.backend.entity.MedicalReport;
import com.doseclock.backend.entity.Medicine;
import com.doseclock.backend.entity.ReminderLog;
import com.doseclock.backend.service.DoseClockService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class DoseClockController {

    private final DoseClockService doseClockService;

    public DoseClockController(DoseClockService doseClockService) {
        this.doseClockService = doseClockService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "service", "DoseClock Backend");
    }

    // --- Medicines ---

    @GetMapping("/medicines")
    public List<Medicine> getMedicines() {
        return doseClockService.getAllMedicines();
    }

    @PostMapping("/medicines")
    public ResponseEntity<Medicine> createMedicine(@Valid @RequestBody Medicine medicine) {
        Medicine saved = doseClockService.createMedicine(medicine);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @org.springframework.web.bind.annotation.PutMapping("/medicines/{id}")
    public Medicine updateMedicine(
            @PathVariable Long id,
            @Valid @RequestBody Medicine medicine) {
        return doseClockService.updateMedicine(id, medicine);
    }

    @PatchMapping("/medicines/{id}/status")
    public Medicine updateDoseStatus(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body) {
        Object statusValue = body == null ? null : body.get("status");
        String status = statusValue == null ? null : statusValue.toString();
        return doseClockService.updateDoseStatus(id, status);
    }

    @PatchMapping("/medicines/{id}/stock")
    public Medicine updateStock(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body) {
        Object stockValue = body == null ? null : body.get("availableTablets");
        if (stockValue == null) {
            throw new IllegalArgumentException("availableTablets is required.");
        }
        int availableTablets;
        try {
            availableTablets = Integer.parseInt(stockValue.toString());
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("availableTablets must be a valid integer.");
        }
        return doseClockService.updateStock(id, availableTablets);
    }

    @PostMapping("/medicines/{id}/refill")
    public Map<String, Object> refillMedicine(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body) {
        Integer qty = 10;
        if (body != null && body.get("quantity") != null) {
            try {
                qty = Integer.parseInt(body.get("quantity").toString());
            } catch (NumberFormatException ex) {
                throw new IllegalArgumentException("quantity must be a valid integer.");
            }
        }
        return doseClockService.refillMedicine(id, qty);
    }

    // --- Caregiver ---

    @GetMapping("/caregiver/summary")
    public Map<String, Object> getCaregiverSummary() {
        return doseClockService.getCaregiverSummary();
    }

    @PatchMapping("/caregiver/consent")
    public Map<String, Object> updateCaregiverConsent(
            @RequestBody(required = false) Map<String, Object> body) {
        Object consentValue = body == null ? null : body.get("consentGranted");
        if (consentValue == null) {
            throw new IllegalArgumentException("consentGranted is required.");
        }
        boolean consentGranted = Boolean.parseBoolean(consentValue.toString());
        return doseClockService.setCaregiverConsent(consentGranted);
    }

    // --- Reports ---

    @GetMapping("/reports")
    public List<MedicalReport> getReports() {
        return doseClockService.getAllReports();
    }

    @PostMapping("/reports")
    public ResponseEntity<MedicalReport> createReport(@Valid @RequestBody MedicalReport report) {
        MedicalReport saved = doseClockService.createReport(report);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // --- Expenses ---

    @GetMapping("/expenses")
    public List<Expense> getExpenses() {
        return doseClockService.getAllExpenses();
    }

    @PostMapping("/expenses")
    public ResponseEntity<Expense> createExpense(@Valid @RequestBody Expense expense) {
        Expense saved = doseClockService.createExpense(expense);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // --- Visits ---

    @GetMapping("/visits")
    public List<DoctorVisit> getVisits() {
        return doseClockService.getAllVisits();
    }

    @PostMapping("/visits")
    public ResponseEntity<DoctorVisit> createVisit(@Valid @RequestBody DoctorVisit visit) {
        DoctorVisit saved = doseClockService.createVisit(visit);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/visits/questions")
    public Map<String, Object> getVisitQuestions() {
        return doseClockService.generateDoctorQuestions();
    }

    // --- Reminders ---

    @GetMapping("/reminders")
    public List<ReminderLog> getReminders() {
        return doseClockService.getAllReminders();
    }

    @PostMapping("/reminders/test")
    public ResponseEntity<ReminderLog> sendTestReminder(
            @RequestBody(required = false) Map<String, Object> body) {
        String channels = body != null && body.get("channels") != null
                ? body.get("channels").toString()
                : null;
        String message = body != null && body.get("message") != null
                ? body.get("message").toString()
                : null;
        ReminderLog saved = doseClockService.logTestReminder(channels, message);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}
