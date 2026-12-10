package com.loanly;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@Component
class Caller {
 private final Users users;
 Caller(Users users) { this.users=users; }
 User user() {
  if (!(SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken token)) throw ApiError.unauthorized("Authentication required");
  try { return users.findById(Long.parseLong(token.getName())).orElseThrow(()->ApiError.unauthorized("Invalid token")); }
  catch (NumberFormatException e) { throw ApiError.unauthorized("Invalid token"); }
 }
 void require(User user,Role... roles) {
  for (Role role:roles) if (user.role==role) return;
  throw ApiError.forbidden();
 }
}
