package com.loanly;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import jakarta.validation.ConstraintViolationException;

class ApiError extends RuntimeException {
 final HttpStatus status;
 ApiError(HttpStatus status,String message) { super(message); this.status=status; }
 static ApiError bad(String text) { return new ApiError(HttpStatus.BAD_REQUEST,text); }
 static ApiError unauthorized(String text) { return new ApiError(HttpStatus.UNAUTHORIZED,text); }
 static ApiError forbidden() { return new ApiError(HttpStatus.FORBIDDEN,"Forbidden"); }
 static ApiError missing() { return new ApiError(HttpStatus.NOT_FOUND,"Not found"); }
 static ApiError conflict(String text) { return new ApiError(HttpStatus.CONFLICT,text); }
}
@RestControllerAdvice
class ApiErrors {
 @ExceptionHandler(ApiError.class)
 ResponseEntity<ProblemDetail> error(ApiError e) { return problem(e.status,e.getMessage()); }
 @ExceptionHandler({MethodArgumentNotValidException.class,HttpMessageNotReadableException.class,
  MethodArgumentTypeMismatchException.class,ConstraintViolationException.class})
 ResponseEntity<ProblemDetail> invalid(Exception e) { return problem(HttpStatus.BAD_REQUEST,"Invalid request"); }
 @ExceptionHandler(DataIntegrityViolationException.class)
 ResponseEntity<ProblemDetail> constraint(DataIntegrityViolationException e) { return problem(HttpStatus.CONFLICT,"Conflicting data"); }
 @ExceptionHandler(org.springframework.orm.ObjectOptimisticLockingFailureException.class)
 ResponseEntity<ProblemDetail> concurrent(org.springframework.orm.ObjectOptimisticLockingFailureException e) { return problem(HttpStatus.CONFLICT,"Application changed; refresh and try again"); }
 private ResponseEntity<ProblemDetail> problem(HttpStatus status,String detail) {
  ProblemDetail body=ProblemDetail.forStatusAndDetail(status,detail);
  body.setProperty("message",detail);
  return ResponseEntity.status(status).header("Content-Type","application/problem+json").body(body);
 }
}
