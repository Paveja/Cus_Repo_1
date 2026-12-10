package com.loanly;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

record UserRequest(@NotBlank String name,@NotBlank @Email String email,@NotNull Role role,String password) {}
record UserView(Long id,String name,String email,Role role) {
 static UserView of(User user) { return new UserView(user.id,user.name,user.email,user.role); }
}

@RestController @RequestMapping("/api/users")
class AdminUsersController {
 private final Users users; private final Caller caller; private final PasswordEncoder encoder;
 AdminUsersController(Users users,Caller caller,PasswordEncoder encoder) { this.users=users; this.caller=caller; this.encoder=encoder; }
 @GetMapping @Transactional(readOnly=true) List<UserView> all() {
  caller.require(caller.user(),Role.ADMIN);
  return users.findAll().stream().map(UserView::of).toList();
 }
 @PostMapping @Transactional ResponseEntity<UserView> create(@Valid @RequestBody UserRequest request) {
  caller.require(caller.user(),Role.ADMIN);
  if(request.password()==null || request.password().length()<8 || request.password().length()>72) throw ApiError.bad("Password must be 8-72 characters");
  String name=name(request.name()),email=email(request.email());
  if(users.existsByEmail(email)) throw ApiError.conflict("Email already registered");
  return ResponseEntity.status(HttpStatus.CREATED).body(UserView.of(users.save(new User(name,email,encoder.encode(request.password()),request.role()))));
 }
 @PutMapping("/{id}") @Transactional UserView update(@PathVariable Long id,@Valid @RequestBody UserRequest request) {
  User actor=caller.user(); caller.require(actor,Role.ADMIN);
  User user=users.findById(id).orElseThrow(ApiError::missing);
  String name=name(request.name()),email=email(request.email());
  if(!user.email.equals(email) && users.existsByEmail(email)) throw ApiError.conflict("Email already registered");
  if(actor.id.equals(id) && request.role()!=Role.ADMIN) throw ApiError.conflict("You cannot remove your own admin role");
  user.name=name; user.email=email; user.role=request.role();
  if(request.password()!=null && !request.password().isBlank()) {
   if(request.password().length()<8 || request.password().length()>72) throw ApiError.bad("Password must be 8-72 characters");
   user.password=encoder.encode(request.password());
  }
  return UserView.of(user);
 }
 private static String name(String value) {
  String name=value.trim(); if(name.length()>150) throw ApiError.bad("Name is too long"); return name;
 }
 private static String email(String value) {
  String email=value.trim().toLowerCase(Locale.ROOT); if(email.length()>254) throw ApiError.bad("Email is too long"); return email;
 }
}
