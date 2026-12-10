package com.loanly;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import javax.crypto.spec.SecretKeySpec;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import com.nimbusds.jose.jwk.source.ImmutableSecret;

@Configuration
class SecurityConfig {
 @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
 @Bean JwtEncoder jwtEncoder(@Value("${loanly.jwt.secret}") String secret) {
  requireSecret(secret);
  return new NimbusJwtEncoder(new ImmutableSecret<>(secret.getBytes(StandardCharsets.UTF_8)));
 }
 @Bean JwtDecoder jwtDecoder(@Value("${loanly.jwt.secret}") String secret) {
  requireSecret(secret);
  return NimbusJwtDecoder.withSecretKey(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8),"HmacSHA256"))
   .macAlgorithm(MacAlgorithm.HS256).build();
 }
 private void requireSecret(String secret) {
  if (secret.getBytes(StandardCharsets.UTF_8).length < 32) throw new IllegalStateException("JWT_SECRET must be at least 32 UTF-8 bytes");
 }
 @Bean SecurityFilterChain security(HttpSecurity http,ObjectMapper mapper) throws Exception {
  JwtAuthenticationConverter converter=new JwtAuthenticationConverter();
  JwtGrantedAuthoritiesConverter authorities=new JwtGrantedAuthoritiesConverter();
  authorities.setAuthoritiesClaimName("role"); authorities.setAuthorityPrefix("ROLE_");
  converter.setJwtGrantedAuthoritiesConverter(authorities);
  http.csrf(c->c.disable()).sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
   .authorizeHttpRequests(a->a
    .requestMatchers("/api/auth/**").permitAll()
    .requestMatchers(org.springframework.http.HttpMethod.GET,"/api/products").permitAll()
    .requestMatchers(org.springframework.http.HttpMethod.POST,"/api/loans/emi-preview").permitAll()
    .anyRequest().authenticated())
   .oauth2ResourceServer(o->o.jwt(j->j.jwtAuthenticationConverter(converter))
    .authenticationEntryPoint((req,res,e)->writeProblem(mapper,res,HttpStatus.UNAUTHORIZED,"Authentication required")))
   .exceptionHandling(e->e.authenticationEntryPoint((req,res,ex)->writeProblem(mapper,res,HttpStatus.UNAUTHORIZED,"Authentication required"))
    .accessDeniedHandler((req,res,ex)->writeProblem(mapper,res,HttpStatus.FORBIDDEN,"Forbidden")));
  return http.build();
 }
 private void writeProblem(ObjectMapper mapper,HttpServletResponse response,HttpStatus status,String detail) throws java.io.IOException {
  response.setStatus(status.value()); response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
  ProblemDetail p=ProblemDetail.forStatusAndDetail(status,detail);
  mapper.writeValue(response.getOutputStream(),p);
 }
}
