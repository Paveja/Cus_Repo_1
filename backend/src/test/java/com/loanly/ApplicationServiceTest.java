package com.loanly;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ApplicationServiceTest {
 Applications applications=mock(Applications.class); Products products=mock(Products.class); Users users=mock(Users.class);
 ScheduleRows rows=mock(ScheduleRows.class); Caller caller=mock(Caller.class); LoanMath math=new LoanMath();
 ApplicationService service=new ApplicationService(applications,products,users,rows,caller,math);
 User applicant=new User("Applicant","test@example.test","hash",Role.APPLICANT);
 Product product=new Product("Personal",new BigDecimal("1000"),new BigDecimal("100000"),new BigDecimal("12"),6,60,true);
 DraftRequest draft=new DraftRequest(1L,new BigDecimal("10000"),12,new BigDecimal("5000"),"SALARIED","Education");
 @BeforeEach void setup() {
  applicant.id=1L; product.id=1L;
  when(caller.user()).thenReturn(applicant);
  when(products.findById(1L)).thenReturn(Optional.of(product));
  when(users.lockById(1L)).thenReturn(Optional.of(applicant));
 }
 Application existing(Status status) {
  Application a=new Application(); a.id=10L; a.applicant=applicant; a.product=product; a.status=status;
  a.amount=draft.amount(); a.tenureMonths=draft.tenureMonths(); a.monthlyIncome=draft.monthlyIncome();
  a.employmentType=draft.employmentType(); a.purpose=draft.purpose(); a.annualRate=product.interestRate; a.emi=math.emi(a.amount,product.interestRate,a.tenureMonths);
  when(applications.findById(10L)).thenReturn(Optional.of(a));
  return a;
 }
 @Test void draftTermsAreValidatedAndOnlyDraftCanBeEdited() {
  assertEquals(400,assertThrows(ApiError.class,()->service.create(new DraftRequest(1L,new BigDecimal("999"),12,new BigDecimal("5000"),"SALARIED","Purpose"))).status.value());
  assertEquals(400,assertThrows(ApiError.class,()->service.create(new DraftRequest(1L,new BigDecimal("10000"),61,new BigDecimal("5000"),"SALARIED","Purpose"))).status.value());
  product.active=false;
  assertEquals(400,assertThrows(ApiError.class,()->service.create(draft)).status.value());
  product.active=true;
  Application a=existing(Status.SUBMITTED);
  assertEquals(409,assertThrows(ApiError.class,()->service.update(10L,draft)).status.value());
  a.status=Status.DRAFT;
  assertEquals(Status.DRAFT,service.update(10L,draft).status());
 }
 @Test void submissionsEnforceActiveLimitAndAutoReject() {
  Application a=existing(Status.DRAFT);
  when(applications.countByApplicantIdAndStatusIn(eq(1L),anyList())).thenReturn(2L);
  assertEquals(409,assertThrows(ApiError.class,()->service.submit(10L)).status.value());
  when(applications.countByApplicantIdAndStatusIn(eq(1L),anyList())).thenReturn(1L);
  a.monthlyIncome=new BigDecimal("100");
  assertEquals(Status.REJECTED,service.submit(10L).status());
  assertTrue(a.officerComment.contains("50%")); assertNotNull(a.decidedAt);
  assertEquals(409,assertThrows(ApiError.class,()->service.submit(10L)).status.value());
 }
 @Test void transitionsAndSchedule() {
  Application a=existing(Status.DRAFT);
  assertEquals(409,assertThrows(ApiError.class,()->service.decision(10L,"review",new CommentRequest("Reviewing"))).status.value());
  assertEquals(Status.SUBMITTED,service.submit(10L).status());
  assertEquals(409,assertThrows(ApiError.class,()->service.decision(10L,"approve",new CommentRequest("Yes"))).status.value());
  assertEquals(Status.UNDER_REVIEW,service.decision(10L,"review",new CommentRequest("Reviewing")).status());
  assertEquals(400,assertThrows(ApiError.class,()->service.decision(10L,"approve",new CommentRequest(" "))).status.value());
  assertEquals(Status.APPROVED,service.decision(10L,"approve",new CommentRequest("Approved")).status());
  verify(rows).saveAll(argThat(schedule -> ((List<?>)schedule).size()==12));
  assertEquals(409,assertThrows(ApiError.class,()->service.decision(10L,"reject",new CommentRequest("Late"))).status.value());
 }
 @Test void rejectIsOnlyAllowedDuringReviewAndOwnershipIsEnforced() {
  Application a=existing(Status.UNDER_REVIEW);
  assertEquals(Status.REJECTED,service.decision(10L,"reject",new CommentRequest("Declined")).status());
  assertEquals(409,assertThrows(ApiError.class,()->service.decision(10L,"review",new CommentRequest("Late"))).status.value());
  a.status=Status.DRAFT; a.applicant=new User("Someone else","else@example.test","hash",Role.APPLICANT); a.applicant.id=2L;
  assertEquals(403,assertThrows(ApiError.class,()->service.update(10L,draft)).status.value());
 }
}
