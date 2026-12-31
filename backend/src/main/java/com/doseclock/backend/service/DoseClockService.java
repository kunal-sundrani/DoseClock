package com.doseclock.backend.service;

import com.doseclock.backend.entity.DoctorVisit;
import com.doseclock.backend.entity.Expense;
import com.doseclock.backend.entity.MedicalReport;
import com.doseclock.backend.entity.Medicine;
import com.doseclock.backend.entity.ReminderLog;
import com.doseclock.backend.repository.DoctorVisitRepository;
import com.doseclock.backend.repository.ExpenseRepository;
import com.doseclock.backend.repository.MedicalReportRepository;
import com.doseclock.backend.repository.MedicineRepository;
import com.doseclock.backend.repository.ReminderLogRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
public class DoseClockService {

    private static final Set<String> ALLOWED_STATUSES =
            Set.of("taken", "skipped", "snoozed", "pending", "upcoming");

    private static final String DEFAULT_REFILL_CHANNELS = "Email, SMS, WhatsApp, In-app";

    private final MedicineRepository medicineRepository;
    private final ExpenseRepository expenseRepository;
    private final DoctorVisitRepository doctorVisitRepository;
    private final MedicalReportRepository medicalReportRepository;
    private final ReminderLogRepository reminderLogRepository;

    private final AtomicBoolean caregiverConsentGranted = new AtomicBoolean(true);

    public DoseClockService(
            MedicineRepository medicineRepository,
            ExpenseRepository expenseRepository,
            DoctorVisitRepository doctorVisitRepository,
            MedicalReportRepository medicalReportRepository,
            ReminderLogRepository reminderLogRepository) {
        this.medicineRepository = medicineRepository;
        this.expenseRepository = expenseRepository;
        this.doctorVisitRepository = doctorVisitRepository;
        this.medicalReportRepository = medicalReportRepository;
        this.reminderLogRepository = reminderLogRepository;
    }

    private static final Sort BY_ID_ASC = Sort.by(Sort.Direction.ASC, "id");

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll(BY_ID_ASC);
    }

    @Transactional
    public Medicine createMedicine(Medicine medicine) {
        if (medicine.getName() == null || medicine.getName().isBlank()) {
            throw new IllegalArgumentException("Medicine name is required.");
        }
        medicine.setId(null);
        medicine.setName(medicine.getName().trim());
        if (medicine.getStrength() != null) medicine.setStrength(medicine.getStrength().trim());
        if (medicine.getDoseLabel() == null || medicine.getDoseLabel().isBlank()) {
            medicine.setDoseLabel("1 tablet");
        }
        if (medicine.getTabletsPerDose() <= 0) {
            medicine.setTabletsPerDose(1);
        }
        if (medicine.getPeriod() == null || medicine.getPeriod().isBlank()) {
            medicine.setPeriod("Morning");
        }
        if (medicine.getStatus() == null || medicine.getStatus().isBlank()) {
            medicine.setStatus(medicine.isActive() ? "pending" : "upcoming");
        } else {
            medicine.setStatus(medicine.getStatus().trim().toLowerCase(Locale.ROOT));
        }
        if (medicine.getAvailableTablets() < 0) {
            medicine.setAvailableTablets(0);
        }
        if (medicine.getUnitPrice() == null) {
            medicine.setUnitPrice(BigDecimal.ZERO);
        }
        return medicineRepository.save(medicine);
    }

    @Transactional
    public Medicine updateMedicine(Long medicineId, Medicine payload) {
        Medicine existing = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found with id " + medicineId));

        if (payload.getName() != null) {
            if (payload.getName().isBlank()) {
                throw new IllegalArgumentException("Medicine name cannot be blank.");
            }
            existing.setName(payload.getName().trim());
        }
        if (payload.getStrength() != null) existing.setStrength(payload.getStrength().trim());
        if (payload.getDoseLabel() != null && !payload.getDoseLabel().isBlank()) {
            existing.setDoseLabel(payload.getDoseLabel().trim());
        }
        if (payload.getTabletsPerDose() > 0) {
            existing.setTabletsPerDose(payload.getTabletsPerDose());
        }
        if (payload.getScheduleTime() != null) existing.setScheduleTime(payload.getScheduleTime().trim());
        if (payload.getPeriod() != null && !payload.getPeriod().isBlank()) {
            existing.setPeriod(payload.getPeriod().trim());
        }
        if (payload.getAvailableTablets() >= 0) {
            existing.setAvailableTablets(payload.getAvailableTablets());
        }
        if (payload.getUnitPrice() != null) {
            existing.setUnitPrice(payload.getUnitPrice());
        }
        if (payload.getExpiryDate() != null) {
            existing.setExpiryDate(payload.getExpiryDate());
        }
        if (payload.getStartNote() != null) {
            existing.setStartNote(payload.getStartNote().isBlank() ? null : payload.getStartNote().trim());
        }
        boolean nextActive = payload.isActive();
        existing.setActive(nextActive);
        if (!nextActive) {
            existing.setStatus("upcoming");
        } else if ("upcoming".equalsIgnoreCase(existing.getStatus())) {
            existing.setStatus("pending");
        }
        return medicineRepository.save(existing);
    }

    @Transactional
    public Medicine updateDoseStatus(Long medicineId, String newStatus) {
        if (newStatus == null || newStatus.isBlank()) {
            throw new IllegalArgumentException("Status is required.");
        }
        String normalizedNew = newStatus.trim().toLowerCase(Locale.ROOT);
        if (!ALLOWED_STATUSES.contains(normalizedNew)) {
            throw new IllegalArgumentException(
                    "Invalid status '" + newStatus + "'. Allowed: taken, skipped, snoozed, pending, upcoming.");
        }

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found with id " + medicineId));

        String previousStatus = medicine.getStatus() == null
                ? ""
                : medicine.getStatus().trim().toLowerCase(Locale.ROOT);

        boolean wasTaken = "taken".equals(previousStatus);
        boolean willBeTaken = "taken".equals(normalizedNew);

        if (!wasTaken && willBeTaken) {
            int updatedStock = Math.max(0, medicine.getAvailableTablets() - medicine.getTabletsPerDose());
            medicine.setAvailableTablets(updatedStock);
        } else if (wasTaken && !willBeTaken) {
            medicine.setAvailableTablets(medicine.getAvailableTablets() + medicine.getTabletsPerDose());
        }
        // skipped and snoozed transitions (without crossing 'taken') MUST NOT change stock.

        medicine.setStatus(normalizedNew);
        return medicineRepository.save(medicine);
    }

    @Transactional
    public Medicine updateStock(Long medicineId, int availableTablets) {
        if (availableTablets < 0) {
            throw new IllegalArgumentException("availableTablets must be 0 or greater.");
        }
        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found with id " + medicineId));
        medicine.setAvailableTablets(availableTablets);
        return medicineRepository.save(medicine);
    }

    @Transactional
    public Map<String, Object> refillMedicine(Long medicineId, Integer qty) {
        int refillQty = (qty == null) ? 10 : qty;
        if (refillQty <= 0) {
            throw new IllegalArgumentException("Refill quantity must be greater than 0.");
        }

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Medicine not found with id " + medicineId));

        int newStock = medicine.getAvailableTablets() + refillQty;
        medicine.setAvailableTablets(newStock);
        Medicine savedMedicine = medicineRepository.save(medicine);

        BigDecimal unitPrice = medicine.getUnitPrice() != null ? medicine.getUnitPrice() : BigDecimal.ZERO;
        BigDecimal totalCost = unitPrice.multiply(BigDecimal.valueOf(refillQty));
        Expense expense = expenseRepository.save(new Expense(
                LocalDate.now(),
                medicine.getName() + " (" + refillQty + " tabs)",
                "Refill",
                totalCost));

        ReminderLog log = reminderLogRepository.save(new ReminderLog(
                "In-app",
                "Refill recorded for " + medicine.getName() + ": +" + refillQty
                        + " tablets (new stock: " + newStock + ").",
                "Simulated",
                LocalDateTime.now()));

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("medicine", savedMedicine);
        response.put("expense", expense);
        response.put("reminderLog", log);
        return response;
    }

    public boolean isCaregiverConsentGranted() {
        return caregiverConsentGranted.get();
    }

    public Map<String, Object> setCaregiverConsent(boolean consentGranted) {
        caregiverConsentGranted.set(consentGranted);
        reminderLogRepository.save(new ReminderLog(
                "In-app",
                consentGranted
                        ? "Caregiver access resumed by patient (demo)."
                        : "Caregiver access paused by patient (demo).",
                "Simulated",
                LocalDateTime.now()));

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("consentGranted", consentGranted);
        response.put("message", consentGranted
                ? "Caregiver access is enabled."
                : "Caregiver access is paused by the patient.");
        return response;
    }

    public Map<String, Object> getCaregiverSummary() {
        if (!caregiverConsentGranted.get()) {
            Map<String, Object> paused = new LinkedHashMap<>();
            paused.put("consentGranted", false);
            paused.put("message", "Caregiver access is paused by the patient.");
            return paused;
        }

        List<Medicine> medicines = medicineRepository.findAll(BY_ID_ASC);
        long takenCount = medicines.stream()
                .filter(m -> "taken".equalsIgnoreCase(m.getStatus()))
                .count();
        long skippedCount = medicines.stream()
                .filter(m -> "skipped".equalsIgnoreCase(m.getStatus()))
                .count();
        long snoozedCount = medicines.stream()
                .filter(m -> "snoozed".equalsIgnoreCase(m.getStatus()))
                .count();
        long pendingCount = medicines.stream()
                .filter(m -> "pending".equalsIgnoreCase(m.getStatus()))
                .count();
        List<Medicine> lowStock = medicines.stream()
                .filter(m -> m.isActive() && m.getAvailableTablets() <= 5)
                .toList();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("consentGranted", true);
        summary.put("patientName", "Kunal Sundrani");
        summary.put("demoMode", true);
        summary.put("takenCount", takenCount);
        summary.put("skippedCount", skippedCount);
        summary.put("snoozedCount", snoozedCount);
        summary.put("pendingCount", pendingCount);
        summary.put("lowStockMedicines", lowStock);
        summary.put("medicines", medicines);
        summary.put("upcomingVisits", doctorVisitRepository.findAll(BY_ID_ASC));
        summary.put("recentReminders", reminderLogRepository.findAllByOrderByCreatedAtDesc());
        summary.put("disclaimer", "Synthetic demo data only. Not medical or dosing advice.");
        return summary;
    }

    public List<MedicalReport> getAllReports() {
        return medicalReportRepository.findAll(BY_ID_ASC);
    }

    @Transactional
    public MedicalReport createReport(MedicalReport report) {
        if (report.getStatus() != null
                && report.getStatus().trim().equalsIgnoreCase("Needs manual entry")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Report marked 'Needs manual entry' cannot be auto-saved. Please review and enter readable values manually.");
        }
        return medicalReportRepository.save(report);
    }

    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll(BY_ID_ASC);
    }

    @Transactional
    public Expense createExpense(Expense expense) {
        return expenseRepository.save(expense);
    }

    public List<DoctorVisit> getAllVisits() {
        return doctorVisitRepository.findAll(BY_ID_ASC);
    }

    @Transactional
    public DoctorVisit createVisit(DoctorVisit visit) {
        if (visit.getStatus() == null || visit.getStatus().isBlank()) {
            visit.setStatus("Scheduled");
        }
        return doctorVisitRepository.save(visit);
    }

    public Map<String, Object> generateDoctorQuestions() {
        List<Medicine> medicines = medicineRepository.findAll(BY_ID_ASC);
        List<MedicalReport> reports = medicalReportRepository.findAll();
        List<String> questions = new ArrayList<>();

        // 1. Prompts for skipped doses
        for (Medicine m : medicines) {
            if ("skipped".equalsIgnoreCase(m.getStatus())) {
                questions.add("I missed a scheduled dose of " + m.getName()
                        + " (" + m.getScheduleTime() + "). Can we review if this timing works best for my routine?");
            }
        }

        // 2. Prompts for low-stock medicines (<= 5 tablets)
        for (Medicine m : medicines) {
            if (m.isActive() && m.getAvailableTablets() <= 5) {
                questions.add(m.getName() + " is running low (" + m.getAvailableTablets()
                        + " tablets left). Should we include a refill plan for this cycle?");
            }
        }

        // 3. Prompts based on recent synthetic glucose trends
        boolean hasGlucoseReport = reports.stream()
                .anyMatch(r -> {
                    String title = r.getTitle() != null ? r.getTitle().toLowerCase(Locale.ROOT) : "";
                    String summary = r.getSummary() != null ? r.getSummary().toLowerCase(Locale.ROOT) : "";
                    return title.contains("glucose") || title.contains("hba1c")
                            || summary.contains("glucose") || summary.contains("hba1c");
                });
        if (hasGlucoseReport) {
            questions.add("Based on my recent demo HbA1c & fasting glucose report, what lifestyle or monitoring checks should we discuss at this follow-up?");
        }

        if (questions.isEmpty()) {
            questions.add("Are there any routine follow-up tests or reminders I should keep track of before my next visit?");
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("questions", questions);
        result.put("source", "Rule-based from synthetic demo records");
        result.put("note", "Discussion prompts only — not clinical or dosing advice.");
        return result;
    }

    public List<ReminderLog> getAllReminders() {
        return reminderLogRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public ReminderLog logTestReminder(String channels, String message) {
        String resolvedChannels = (channels == null || channels.isBlank())
                ? DEFAULT_REFILL_CHANNELS
                : channels.trim();
        String resolvedMessage = (message == null || message.isBlank())
                ? "Simulated test reminder for Kunal Sundrani (demo) via " + resolvedChannels + "."
                : message.trim();
        return reminderLogRepository.save(new ReminderLog(
                resolvedChannels,
                resolvedMessage,
                "Simulated",
                LocalDateTime.now()));
    }
}
