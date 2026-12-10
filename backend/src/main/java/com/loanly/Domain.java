package com.loanly;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity @Table(name="users")
class User {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 @Column(nullable=false) String name;
 @Column(nullable=false,unique=true) String email;
 @Column(nullable=false) String password;
 @Enumerated(EnumType.STRING) @Column(nullable=false) Role role;
 protected User() {}
 User(String name,String email,String password,Role role) { this.name=name; this.email=email; this.password=password; this.role=role; }
}
enum Role { APPLICANT, OFFICER, ADMIN }

@Entity @Table(name="products")
class Product {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 @Column(nullable=false) String name;
 @Column(name="min_amount",nullable=false) BigDecimal minAmount;
 @Column(name="max_amount",nullable=false) BigDecimal maxAmount;
 @Column(name="interest_rate",nullable=false) BigDecimal interestRate;
 @Column(name="min_tenure_months",nullable=false) int minTenureMonths;
 @Column(name="max_tenure_months",nullable=false) int maxTenureMonths;
 @Column(nullable=false) boolean active;
 protected Product() {}
 Product(String name,BigDecimal min,BigDecimal max,BigDecimal rate,int minMonths,int maxMonths,boolean active) {
  this.name=name; minAmount=min; maxAmount=max; interestRate=rate; minTenureMonths=minMonths; maxTenureMonths=maxMonths; this.active=active;
 }
}
enum Status { DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED }

@Entity @Table(name="applications")
class Application {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 @Version @Column(nullable=false) long version;
 @ManyToOne(fetch=FetchType.EAGER,optional=false) @JoinColumn(name="applicant_id") User applicant;
 @ManyToOne(fetch=FetchType.EAGER,optional=false) @JoinColumn(name="product_id") Product product;
 @Column(nullable=false) BigDecimal amount;
 @Column(name="tenure_months",nullable=false) int tenureMonths;
 @Column(name="monthly_income",nullable=false) BigDecimal monthlyIncome;
 @Column(name="employment_type",nullable=false) String employmentType;
 @Column(nullable=false) String purpose;
 @Enumerated(EnumType.STRING) @Column(nullable=false) Status status;
 @Column(nullable=false) BigDecimal emi;
 @Column(name="annual_rate",nullable=false) BigDecimal annualRate;
 @Column(name="officer_comment") String officerComment;
 @Column(name="created_at",nullable=false) Instant createdAt;
 @Column(name="decided_at") Instant decidedAt;
 protected Application() {}
}

@Entity @Table(name="schedule_rows",uniqueConstraints=@UniqueConstraint(columnNames={"application_id","installment_number"}))
class ScheduleRow {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="application_id") Application application;
 @Column(name="installment_number",nullable=false) int installmentNumber;
 @Column(name="due_date",nullable=false) LocalDate dueDate;
 @Column(nullable=false) BigDecimal principal;
 @Column(nullable=false) BigDecimal interest;
 @Column(nullable=false) BigDecimal balance;
 @Column(nullable=false) boolean paid;
 protected ScheduleRow() {}
 ScheduleRow(Application app,int number,LocalDate date,BigDecimal principal,BigDecimal interest,BigDecimal balance) {
  application=app; installmentNumber=number; dueDate=date; this.principal=principal; this.interest=interest; this.balance=balance; paid=false;
 }
}
