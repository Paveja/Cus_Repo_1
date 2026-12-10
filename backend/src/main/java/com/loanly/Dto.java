package com.loanly;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

record RegisterRequest(@NotBlank String name,@NotBlank @Email String email,@NotBlank String password) {}
record LoginRequest(@NotBlank @Email String email,@NotBlank String password) {}
record AuthResponse(String token,Role role,String name,String email) {}
record ProductRequest(@NotBlank String name,@NotNull @DecimalMin("0.01") BigDecimal minAmount,
 @NotNull @DecimalMin("0.01") BigDecimal maxAmount,@NotNull @DecimalMin("0.0") BigDecimal interestRate,
 @Min(1) int minTenureMonths,@Min(1) int maxTenureMonths,boolean active) {}
record ProductView(Long id,String name,BigDecimal minAmount,BigDecimal maxAmount,BigDecimal interestRate,int minTenureMonths,int maxTenureMonths,boolean active) {
 static ProductView of(Product p) { return new ProductView(p.id,p.name,p.minAmount,p.maxAmount,p.interestRate,p.minTenureMonths,p.maxTenureMonths,p.active); }
}
record PreviewRequest(@NotNull Long productId,@NotNull @DecimalMin("0.01") BigDecimal amount,@Min(1) int tenureMonths) {}
record PreviewResponse(BigDecimal emi,BigDecimal totalInterest) {}
record DraftRequest(@NotNull Long productId,@NotNull @DecimalMin("0.01") BigDecimal amount,@Min(1) int tenureMonths,
 @NotNull @DecimalMin("0.01") BigDecimal monthlyIncome,@NotBlank String employmentType,@NotBlank @Size(max=500) String purpose) {}
record CommentRequest(@Size(max=1000) String comment) {}
record ApplicantView(Long id,String name,String email) {}
record ApplicationView(Long id,ApplicantView applicant,ProductView product,BigDecimal amount,int tenureMonths,
 BigDecimal monthlyIncome,String employmentType,String purpose,Status status,BigDecimal emi,BigDecimal annualRate,String officerComment,Instant createdAt,Instant decidedAt) {
 static ApplicationView of(Application a) { return new ApplicationView(a.id,new ApplicantView(a.applicant.id,a.applicant.name,a.applicant.email),ProductView.of(a.product),a.amount,a.tenureMonths,a.monthlyIncome,a.employmentType,a.purpose,a.status,a.emi,a.annualRate,a.officerComment,a.createdAt,a.decidedAt); }
}
record ScheduleView(int installmentNumber,LocalDate dueDate,BigDecimal principal,BigDecimal interest,BigDecimal balance,boolean paid) {
 static ScheduleView of(ScheduleRow r) { return new ScheduleView(r.installmentNumber,r.dueDate,r.principal,r.interest,r.balance,r.paid); }
}
