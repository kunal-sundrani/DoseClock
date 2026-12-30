package com.doseclock.backend.repository;

import com.doseclock.backend.entity.DoctorVisit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoctorVisitRepository extends JpaRepository<DoctorVisit, Long> {
}
