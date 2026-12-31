package com.doseclock.backend;

import com.doseclock.backend.entity.Medicine;
import com.doseclock.backend.repository.ExpenseRepository;
import com.doseclock.backend.repository.MedicineRepository;
import com.doseclock.backend.repository.ReminderLogRepository;
import com.doseclock.backend.service.DoseClockService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class BackendApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DoseClockService doseClockService;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private ReminderLogRepository reminderLogRepository;

    @Test
    void contextLoadsAndSeedsDemoData() {
        List<Medicine> medicines = medicineRepository.findAll();
        assertEquals(3, medicines.size());
    }

    @Test
    void doseStatusTransitionsUpdateStockSafely() {
        Medicine demoMedC = medicineRepository.findAll().stream()
                .filter(m -> "DemoMed C".equals(m.getName()))
                .findFirst()
                .orElseThrow();
        int initialStock = demoMedC.getAvailableTablets(); // 3, status = skipped

        // skipped -> snoozed MUST NOT change stock
        Medicine snoozed = doseClockService.updateDoseStatus(demoMedC.getId(), "snoozed");
        assertEquals(initialStock, snoozed.getAvailableTablets());

        // snoozed -> taken deducts tabletsPerDose (1)
        Medicine taken = doseClockService.updateDoseStatus(demoMedC.getId(), "taken");
        assertEquals(initialStock - demoMedC.getTabletsPerDose(), taken.getAvailableTablets());

        // taken -> taken does not double-deduct
        Medicine takenAgain = doseClockService.updateDoseStatus(demoMedC.getId(), "taken");
        assertEquals(initialStock - demoMedC.getTabletsPerDose(), takenAgain.getAvailableTablets());

        // taken -> skipped restores stock
        Medicine reverted = doseClockService.updateDoseStatus(demoMedC.getId(), "skipped");
        assertEquals(initialStock, reverted.getAvailableTablets());
    }

    @Test
    void refillAddsStockCreatesExpenseAndLogsReminder() {
        Medicine demoMedC = medicineRepository.findAll().stream()
                .filter(m -> "DemoMed C".equals(m.getName()))
                .findFirst()
                .orElseThrow();
        int initialStock = demoMedC.getAvailableTablets();
        long initialExpenses = expenseRepository.count();
        long initialReminders = reminderLogRepository.count();

        Map<String, Object> result = doseClockService.refillMedicine(demoMedC.getId(), 10);
        Medicine updated = (Medicine) result.get("medicine");
        assertEquals(initialStock + 10, updated.getAvailableTablets());
        assertEquals(initialExpenses + 1, expenseRepository.count());
        assertEquals(initialReminders + 1, reminderLogRepository.count());
    }

    @Test
    void caregiverConsentControlsAccess() {
        doseClockService.setCaregiverConsent(false);
        Map<String, Object> paused = doseClockService.getCaregiverSummary();
        assertEquals(false, paused.get("consentGranted"));
        assertEquals("Caregiver access is paused by the patient.", paused.get("message"));
        assertFalse(paused.containsKey("medicines"));

        doseClockService.setCaregiverConsent(true);
        Map<String, Object> granted = doseClockService.getCaregiverSummary();
        assertEquals(true, granted.get("consentGranted"));
        assertTrue(granted.containsKey("medicines"));
    }

    @Test
    void reportRejectsNeedsManualEntryWithBadRequest() throws Exception {
        String payload = """
                {
                  "title": "Blurry Scan (Demo)",
                  "reportDate": "2026-12-28",
                  "docType": "Lab report",
                  "status": "Needs manual entry",
                  "summary": "Unreadable"
                }
                """;
        mockMvc.perform(post("/api/reports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void visitQuestionsEndpointReturnsRuleBasedPrompts() throws Exception {
        mockMvc.perform(get("/api/visits/questions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.questions").isArray())
                .andExpect(jsonPath("$.questions.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(3)));
    }

    @Test
    void healthEndpointReturnsUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void activatingUpcomingMedicineResetsStatusToPending() {
        Medicine upcomingMed = medicineRepository.findAll().stream()
                .filter(m -> "DemoMed B".equals(m.getName()))
                .findFirst()
                .orElseThrow();
        assertFalse(upcomingMed.isActive());
        assertEquals("upcoming", upcomingMed.getStatus());

        Medicine payload = new Medicine();
        payload.setName(upcomingMed.getName());
        payload.setPeriod("Morning");
        payload.setActive(true);

        Medicine updated = doseClockService.updateMedicine(upcomingMed.getId(), payload);
        assertTrue(updated.isActive());
        assertEquals("pending", updated.getStatus());
    }

    @Test
    void malformedJsonAndMissingPatchBodiesReturnStructuredBadRequest() throws Exception {
        mockMvc.perform(post("/api/medicines")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid-json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());

        mockMvc.perform(patch("/api/medicines/1/status")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Status is required."));

        mockMvc.perform(patch("/api/caregiver/consent")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("consentGranted is required."));
    }

    @Test
    void corsAllowsLocalhostFrontendOrigin() throws Exception {
        mockMvc.perform(get("/api/health")
                        .header("Origin", "http://localhost:3000"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
    }
}
