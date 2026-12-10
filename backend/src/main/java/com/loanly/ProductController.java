package com.loanly;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api")
class ProductController {
 private final Products products; private final Applications applications; private final Caller caller; private final LoanMath math;
 ProductController(Products products,Applications applications,Caller caller,LoanMath math) {
  this.products=products; this.applications=applications; this.caller=caller; this.math=math;
 }
 @GetMapping("/products") List<ProductView> list() { return products.findAll().stream().map(ProductView::of).toList(); }
 @PostMapping("/products") @Transactional
 ResponseEntity<ProductView> create(@Valid @RequestBody ProductRequest request) {
  caller.require(caller.user(),Role.ADMIN); validate(request);
  Product p=new Product(request.name().trim(),request.minAmount(),request.maxAmount(),request.interestRate(),request.minTenureMonths(),request.maxTenureMonths(),request.active());
  return ResponseEntity.status(HttpStatus.CREATED).body(ProductView.of(products.save(p)));
 }
 @PutMapping("/products/{id}") @Transactional
 ProductView update(@PathVariable Long id,@Valid @RequestBody ProductRequest request) {
  caller.require(caller.user(),Role.ADMIN); validate(request);
  Product p=products.findById(id).orElseThrow(ApiError::missing);
  p.name=request.name().trim(); p.minAmount=request.minAmount(); p.maxAmount=request.maxAmount(); p.interestRate=request.interestRate();
  p.minTenureMonths=request.minTenureMonths(); p.maxTenureMonths=request.maxTenureMonths(); p.active=request.active();
  return ProductView.of(p);
 }
 @DeleteMapping("/products/{id}") @Transactional
 ResponseEntity<Void> delete(@PathVariable Long id) {
  caller.require(caller.user(),Role.ADMIN);
  Product p=products.findById(id).orElseThrow(ApiError::missing);
  // Retain historical applications and their product references.
  if (applications.existsByProductId(id)) {
   p.active=false;
  } else products.delete(p);
  return ResponseEntity.noContent().build();
 }
 @PostMapping("/loans/emi-preview")
 PreviewResponse preview(@Valid @RequestBody PreviewRequest request) {
  Product p=products.findById(request.productId()).orElseThrow(ApiError::missing);
  checkTerms(p,request.amount(),request.tenureMonths());
  return math.preview(request.amount(),p.interestRate,request.tenureMonths());
 }
 static void checkTerms(Product p,BigDecimal amount,int months) {
  if (!p.active || amount.compareTo(p.minAmount)<0 || amount.compareTo(p.maxAmount)>0 || months<p.minTenureMonths || months>p.maxTenureMonths || months>600)
   throw ApiError.bad("Loan terms outside active product range");
 }
 private void validate(ProductRequest p) {
  if (p.name().trim().length()>150 || p.maxAmount().compareTo(p.minAmount())<0 || p.maxTenureMonths()<p.minTenureMonths() || p.maxTenureMonths()>600 || p.interestRate().compareTo(new BigDecimal("100"))>0)
   throw ApiError.bad("Invalid product range");
 }
}
