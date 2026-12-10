package com.loanly;

import static org.junit.jupiter.api.Assertions.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class LoanMathTest {
 private final LoanMath math=new LoanMath();
 @Test void computesPaymentAndInterest() {
  assertEquals(new BigDecimal("888.49"),math.emi(new BigDecimal("10000"),new BigDecimal("12"),12));
  assertEquals(new BigDecimal("661.88"),math.preview(new BigDecimal("10000"),new BigDecimal("12"),12).totalInterest());
  assertEquals(new BigDecimal("833.33"),math.emi(new BigDecimal("10000"),BigDecimal.ZERO,12));
  assertEquals(new BigDecimal("0.00"),math.preview(new BigDecimal("10000"),BigDecimal.ZERO,12).totalInterest());
 }
 @Test void amortizesFullyAndAdjustsLastInstallment() {
  Product product=new Product("Personal",BigDecimal.ONE,new BigDecimal("100000"),new BigDecimal("12"),1,60,true);
  Application app=new Application(); app.product=product; app.amount=new BigDecimal("10000"); app.tenureMonths=12; app.annualRate=product.interestRate; app.emi=math.emi(app.amount,product.interestRate,12);
  product.interestRate=new BigDecimal("20");
  var rows=math.schedule(app,LocalDate.of(2026,1,1));
  assertEquals(12,rows.size()); assertEquals(LocalDate.of(2026,12,1),rows.get(11).dueDate);
  assertEquals(new BigDecimal("0.00"),rows.get(11).balance);
  assertEquals(new BigDecimal("10000.00"),rows.stream().map(r->r.principal).reduce(BigDecimal.ZERO,BigDecimal::add));
 }
 @Test void rejectsInvalidTerms() {
  assertEquals(400,assertThrows(ApiError.class,()->math.emi(BigDecimal.ZERO,BigDecimal.ZERO,12)).status.value());
  assertEquals(400,assertThrows(ApiError.class,()->math.emi(BigDecimal.ONE,BigDecimal.ZERO,0)).status.value());
  assertEquals(400,assertThrows(ApiError.class,()->math.emi(BigDecimal.ONE,new BigDecimal("-1"),12)).status.value());
 }
}
