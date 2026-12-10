package com.loanly;

import jakarta.validation.Valid;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/auth")
class AuthController {
 private final Users users; private final PasswordEncoder encoder; private final JwtEncoder jwt;
 AuthController(Users users,PasswordEncoder encoder,JwtEncoder jwt) { this.users=users; this.encoder=encoder; this.jwt=jwt; }
 @PostMapping("/register") @Transactional
 ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
  String email=request.email().trim().toLowerCase(Locale.ROOT);
  if (users.existsByEmail(email)) throw ApiError.conflict("Email already registered");
  if (request.name().trim().length()>150 || email.length()>254 || request.password().length()<8 || request.password().length()>72)
   throw ApiError.bad("Name or password length invalid (password must be 8-72 characters)");
  User user=users.saveAndFlush(new User(request.name().trim(),email,encoder.encode(request.password()),Role.APPLICANT));
  return ResponseEntity.status(HttpStatus.CREATED).body(token(user));
 }
 @PostMapping("/login")
 AuthResponse login(@Valid @RequestBody LoginRequest request) {
  User user=users.findByEmail(request.email().trim().toLowerCase(Locale.ROOT)).orElse(null);
  if (user==null || !encoder.matches(request.password(),user.password)) throw ApiError.unauthorized("Invalid email or password");
  return token(user);
 }
 private AuthResponse token(User user) {
  Instant now=Instant.now();
  JwtClaimsSet claims=JwtClaimsSet.builder().issuer("loanly").subject(user.id.toString()).issuedAt(now)
   .expiresAt(now.plus(12,ChronoUnit.HOURS)).claim("role",user.role.name()).build();
  JwsHeader header=JwsHeader.with(MacAlgorithm.HS256).build();
  return new AuthResponse(jwt.encode(JwtEncoderParameters.from(header,claims)).getTokenValue(),user.role,user.name,user.email);
 }
}
