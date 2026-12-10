package com.loanly;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
class LoanMath {
 private static final MathContext MC = new MathContext(30,RoundingMode.HALF_UP);
 private static final BigDecimal HUNDRED = new BigDecimal("100");
 BigDecimal emi(BigDecimal amount, BigDecimal annualRate, int months) {
  if (months < 1 || months > 600 || amount == null || amount.signum() <= 0 || annualRate == null || annualRate.signum() < 0)
   throw ApiError.bad("Invalid loan terms");
  if (annualRate.signum() == 0) return amount.divide(BigDecimal.valueOf(months),2,RoundingMode.HALF_UP);
  BigDecimal rate = annualRate.divide(new BigDecimal("1200"),MC);
  BigDecimal factor = BigDecimal.ONE.add(rate).pow(months,MC);
  return amount.multiply(rate,MC).multiply(factor,MC).divide(factor.subtract(BigDecimal.ONE,MC),2,RoundingMode.HALF_UP);
 }
 PreviewResponse preview(BigDecimal amount,BigDecimal rate,int months) {
  BigDecimal payment=emi(amount,rate,months);
  BigDecimal interest=rate.signum()==0 ? BigDecimal.ZERO : payment.multiply(BigDecimal.valueOf(months)).subtract(amount).max(BigDecimal.ZERO);
  return new PreviewResponse(payment,interest.setScale(2,RoundingMode.HALF_UP));
 }
 List<ScheduleRow> schedule(Application app,LocalDate firstDue) {
  List<ScheduleRow> rows=new ArrayList<>();
  BigDecimal balance=app.amount.setScale(2,RoundingMode.HALF_UP);
  BigDecimal monthly=app.annualRate.divide(new BigDecimal("1200"),MC);
  for (int n=1;n<=app.tenureMonths;n++) {
   BigDecimal interest=balance.multiply(monthly,MC).setScale(2,RoundingMode.HALF_UP);
   BigDecimal principal=n==app.tenureMonths ? balance : app.emi.subtract(interest).max(BigDecimal.ZERO).min(balance);
   principal=principal.setScale(2,RoundingMode.HALF_UP);
   balance=balance.subtract(principal);
   rows.add(new ScheduleRow(app,n,firstDue.plusMonths(n-1),principal,interest,balance));
  }
  return rows;
 }
}
