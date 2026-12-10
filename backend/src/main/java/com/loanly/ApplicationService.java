package com.loanly;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service @Transactional
class ApplicationService {
 private final Applications applications; private final Products products; private final Users users;
 private final ScheduleRows rows; private final Caller caller; private final LoanMath math;
 ApplicationService(Applications applications,Products products,Users users,ScheduleRows rows,Caller caller,LoanMath math) {
  this.applications=applications; this.products=products; this.users=users; this.rows=rows; this.caller=caller; this.math=math;
 }
 ApplicationView create(DraftRequest data) {
  User user=caller.user(); caller.require(user,Role.APPLICANT);
  Application a=new Application(); a.applicant=user; a.status=Status.DRAFT; a.createdAt=Instant.now();
  fill(a,data);
  return ApplicationView.of(applications.save(a));
 }
 ApplicationView update(Long id,DraftRequest data) {
  User user=caller.user(); caller.require(user,Role.APPLICANT);
  Application a=owned(id,user);
  transition(a,Status.DRAFT);
  fill(a,data);
  return ApplicationView.of(a);
 }
 ApplicationView submit(Long id) {
  User user=caller.user(); caller.require(user,Role.APPLICANT);
  // Serialize submissions for an applicant, including submissions of different drafts.
  users.lockById(user.id).orElseThrow(ApiError::missing);
  Application a=owned(id,user); transition(a,Status.DRAFT);
  if (applications.countByApplicantIdAndStatusIn(user.id,List.of(Status.SUBMITTED,Status.UNDER_REVIEW))>=2)
   throw ApiError.conflict("At most two active applications are allowed");
  // Recheck at submission in case an administrator modified or deactivated the product.
  ProductController.checkTerms(a.product,a.amount,a.tenureMonths);
  a.emi=math.emi(a.amount,a.product.interestRate,a.tenureMonths);
  a.annualRate=a.product.interestRate;
  if (a.emi.compareTo(a.monthlyIncome.multiply(new BigDecimal("0.50")))>0) {
   a.status=Status.REJECTED; a.officerComment="Automatically rejected: EMI exceeds 50% of monthly income."; a.decidedAt=Instant.now();
  } else a.status=Status.SUBMITTED;
  return ApplicationView.of(a);
 }
 ApplicationView decision(Long id,String action,CommentRequest request) {
  User user=caller.user(); caller.require(user,Role.OFFICER);
  Application a=applications.findById(id).orElseThrow(ApiError::missing);
  Status expected=action.equals("review") ? Status.SUBMITTED : Status.UNDER_REVIEW;
  transition(a,expected);
  if (action.equals("review")) a.status=Status.UNDER_REVIEW;
  else if (action.equals("approve")) {
   if (request.comment()==null || request.comment().isBlank()) throw ApiError.bad("Officer comment is required");
   a.status=Status.APPROVED; a.decidedAt=Instant.now();
   rows.saveAll(math.schedule(a,LocalDate.now().plusMonths(1)));
  } else if (action.equals("reject")) { 
   if (request.comment()==null || request.comment().isBlank()) throw ApiError.bad("Officer comment is required");
   a.status=Status.REJECTED; a.decidedAt=Instant.now(); }
  else throw ApiError.bad("Unknown action");
  a.officerComment=request.comment()==null ? null : request.comment().trim();
  return ApplicationView.of(a);
 }
 @Transactional(readOnly=true) ApplicationView get(Long id) { return ApplicationView.of(access(id,caller.user())); }
 @Transactional(readOnly=true) List<ApplicationView> mine() {
  User user=caller.user(); caller.require(user,Role.APPLICANT);
  return applications.findByApplicantIdOrderByCreatedAtDesc(user.id).stream().map(ApplicationView::of).toList();
 }
 @Transactional(readOnly=true) List<ApplicationView> queue(Status status) {
  caller.require(caller.user(),Role.OFFICER);
  List<Application> list=status==null ? applications.findAllByOrderByCreatedAtDesc() : applications.findByStatusOrderByCreatedAtDesc(status);
  return list.stream().map(ApplicationView::of).toList();
 }
 @Transactional(readOnly=true) List<ScheduleView> schedule(Long id) {
  access(id,caller.user());
  return rows.findByApplicationIdOrderByInstallmentNumber(id).stream().map(ScheduleView::of).toList();
 }
 private Application owned(Long id,User user) {
  Application a=applications.findById(id).orElseThrow(ApiError::missing);
  if (!a.applicant.id.equals(user.id)) throw ApiError.forbidden();
  return a;
 }
 private Application access(Long id,User user) {
  Application a=applications.findById(id).orElseThrow(ApiError::missing);
  if (user.role==Role.APPLICANT && !a.applicant.id.equals(user.id)) throw ApiError.forbidden();
  return a;
 }
 private void transition(Application a,Status expected) {
  if (a.status!=expected) throw ApiError.conflict("Invalid status transition");
 }
 private void fill(Application a,DraftRequest data) {
  Product p=products.findById(data.productId()).orElseThrow(ApiError::missing);
  ProductController.checkTerms(p,data.amount(),data.tenureMonths());
  if (data.employmentType().length()>50 || data.purpose().trim().isEmpty()) throw ApiError.bad("Invalid application details");
  a.product=p; a.amount=data.amount(); a.tenureMonths=data.tenureMonths(); a.monthlyIncome=data.monthlyIncome();
  a.employmentType=data.employmentType().trim(); a.purpose=data.purpose().trim();
  a.annualRate=p.interestRate;
  a.emi=math.emi(data.amount(),p.interestRate,data.tenureMonths());
 }
}
