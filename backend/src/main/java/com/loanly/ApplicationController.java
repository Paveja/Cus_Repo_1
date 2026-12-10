package com.loanly;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/applications")
class ApplicationController {
 private final ApplicationService service;
 ApplicationController(ApplicationService service) { this.service=service; }
 @PostMapping ResponseEntity<ApplicationView> create(@Valid @RequestBody DraftRequest request) {
  return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
 }
 @PutMapping("/{id}") ApplicationView update(@PathVariable Long id,@Valid @RequestBody DraftRequest request) { return service.update(id,request); }
 @PostMapping("/{id}/submit") ApplicationView submit(@PathVariable Long id) { return service.submit(id); }
 @GetMapping("/me") List<ApplicationView> mine() { return service.mine(); }
 @GetMapping List<ApplicationView> queue(@RequestParam(required=false) Status status) { return service.queue(status); }
 @GetMapping("/{id}") ApplicationView get(@PathVariable Long id) { return service.get(id); }
 @PostMapping("/{id}/review") ApplicationView review(@PathVariable Long id,@Valid @RequestBody CommentRequest comment) { return service.decision(id,"review",comment); }
 @PostMapping("/{id}/approve") ApplicationView approve(@PathVariable Long id,@Valid @RequestBody CommentRequest comment) { return service.decision(id,"approve",comment); }
 @PostMapping("/{id}/reject") ApplicationView reject(@PathVariable Long id,@Valid @RequestBody CommentRequest comment) { return service.decision(id,"reject",comment); }
 @GetMapping("/{id}/schedule") List<ScheduleView> schedule(@PathVariable Long id) { return service.schedule(id); }
}
