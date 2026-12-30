package com.doseclock.backend.config;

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
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements SmartInitializingSingleton {

    private final MedicineRepository medicineRepository;
    private final DoctorVisitRepository doctorVisitRepository;
    private final MedicalReportRepository medicalReportRepository;
    private final ExpenseRepository expenseRepository;
    private final ReminderLogRepository reminderLogRepository;

    public DataSeeder(
            MedicineRepository medicineRepository,
            DoctorVisitRepository doctorVisitRepository,
            MedicalReportRepository medicalReportRepository,
            ExpenseRepository expenseRepository,
            ReminderLogRepository reminderLogRepository) {
        this.medicineRepository = medicineRepository;
        this.doctorVisitRepository = doctorVisitRepository;
        this.medicalReportRepository = medicalReportRepository;
        this.expenseRepository = expenseRepository;
        this.reminderLogRepository = reminderLogRepository;
    }

    @Override
    public void afterSingletonsInstantiated() {
        if (medicineRepository.count() == 0) {
            medicineRepository.saveAll(List.of(
                    new Medicine(
                            "DemoMed A",
                            "500 mg",
                            "1 tablet",
                            1,
                            "8:00 AM",
                            "Morning",
                            "taken",
                            true,
                            7,
                            BigDecimal.valueOf(8),
                            LocalDate.of(2027, 4, 27),
                            null),
                    new Medicine(
                            "DemoMed C",
                            "100 mg",
                            "1 tablet",
                            1,
                            "8:00 PM",
                            "Night",
                            "skipped",
                            true,
                            3,
                            BigDecimal.valueOf(8),
                            LocalDate.of(2027, 6, 6),
                            null),
                    new Medicine(
                            "DemoMed B",
                            "250 mg",
                            "1 tablet",
                            1,
                            "9:00 AM",
                            "Upcoming",
                            "upcoming",
                            false,
                            0,
                            BigDecimal.valueOf(6),
                            null,
                            "Starts 7 Jan 2027")
            ));
        }

        if (doctorVisitRepository.count() == 0) {
            doctorVisitRepository.save(new DoctorVisit(
                    "Dr. Meera (demo)",
                    "City Health Clinic",
                    LocalDate.of(2027, 1, 11),
                    "10:30 AM",
                    "Follow-up consultation",
                    "Scheduled"));
        }

        if (medicalReportRepository.count() == 0) {
            medicalReportRepository.saveAll(List.of(
                    new MedicalReport(
                            "Complete Blood Count (Demo)",
                            LocalDate.of(2026, 12, 10),
                            "Lab report",
                            "Verified",
                            "Synthetic demo CBC panel uploaded for walkthrough. Values are for display only."),
                    new MedicalReport(
                            "HbA1c & Fasting Glucose",
                            LocalDate.of(2026, 12, 20),
                            "Lab report",
                            "Verified",
                            "Synthetic demo trend: HbA1c 6.8% (up slightly from 6.5% prior demo log); fasting glucose mildly elevated.")
            ));
        }

        if (expenseRepository.count() == 0) {
            expenseRepository.saveAll(List.of(
                    new Expense(
                            LocalDate.of(2026, 12, 15),
                            "DemoMed A (10 tabs)",
                            "Medicine",
                            BigDecimal.valueOf(80)),
                    new Expense(
                            LocalDate.of(2026, 12, 20),
                            "HbA1c Lab Panel (Demo)",
                            "Diagnostics",
                            BigDecimal.valueOf(450))
            ));
        }

        if (reminderLogRepository.count() == 0) {
            reminderLogRepository.save(new ReminderLog(
                    "Email, SMS, WhatsApp, In-app",
                    "Seeded demo reminder for Kunal Sundrani: DemoMed C evening dose marked skipped.",
                    "Simulated",
                    LocalDateTime.now()));
        }
    }
}
