package com.loanly;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

interface Users extends JpaRepository<User,Long> {
 Optional<User> findByEmail(String email);
 boolean existsByEmail(String email);
 @Lock(LockModeType.PESSIMISTIC_WRITE) @org.springframework.data.jpa.repository.Query("select u from User u where u.id = :id") Optional<User> lockById(Long id);
}
interface Products extends JpaRepository<Product,Long> {}
interface Applications extends JpaRepository<Application,Long> {
 List<Application> findByApplicantIdOrderByCreatedAtDesc(Long id);
 List<Application> findByStatusOrderByCreatedAtDesc(Status status);
 List<Application> findAllByOrderByCreatedAtDesc();
 boolean existsByProductId(Long id);
 long countByApplicantIdAndStatusIn(Long id,List<Status> statuses);
}
interface ScheduleRows extends JpaRepository<ScheduleRow,Long> {
 List<ScheduleRow> findByApplicationIdOrderByInstallmentNumber(Long id);
}
