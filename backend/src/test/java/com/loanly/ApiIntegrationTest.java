package com.loanly;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest @AutoConfigureMockMvc @Transactional
@TestPropertySource(properties={"spring.datasource.url=jdbc:h2:mem:loanly_integration;DB_CLOSE_DELAY=-1","loanly.jwt.secret=integration-test-secret-with-at-least-32-bytes"})
class ApiIntegrationTest {
 @Autowired MockMvc mvc;
 @Autowired Products products;
 @Autowired ObjectMapper mapper;
 private MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request,String body) { return request.contentType(MediaType.APPLICATION_JSON).content(body); }
 private String token(String email) throws Exception {
  String response=mvc.perform(json(post("/api/auth/login"),"{\"email\":\""+email+"\",\"password\":\"Demo123!\"}"))
   .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
  return mapper.readTree(response).get("token").asText();
 }
 private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder request,String token) { return request.header("Authorization","Bearer "+token); }
 private static final String DRAFT="{\"productId\":1,\"amount\":10000,\"tenureMonths\":12,\"monthlyIncome\":5000,\"employmentType\":\"SALARIED\",\"purpose\":\"Home improvements\"}";
 @Test void publicAuthAndAuthorization() throws Exception {
  mvc.perform(get("/api/products")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(3));
  mvc.perform(json(post("/api/loans/emi-preview"),"{\"productId\":1,\"amount\":10000,\"tenureMonths\":12}"))
   .andExpect(status().isOk()).andExpect(jsonPath("$.emi").value(888.49));
  mvc.perform(get("/api/applications/me")).andExpect(status().isUnauthorized()).andExpect(content().contentTypeCompatibleWith("application/problem+json"));
  mvc.perform(auth(get("/api/applications"),token("alex@loanly.local"))).andExpect(status().isForbidden());
  mvc.perform(auth(json(post("/api/products"),"{}"),token("alex@loanly.local"))).andExpect(status().isBadRequest());
  mvc.perform(json(post("/api/auth/login"),"{\"email\":\"alex@loanly.local\",\"password\":\"wrong\"}"))
   .andExpect(status().isUnauthorized());
  mvc.perform(json(post("/api/auth/register"),"{\"name\":\"Taylor\",\"email\":\"taylor@example.test\",\"password\":\"StrongPass123\"}"))
   .andExpect(status().isCreated()).andExpect(jsonPath("$.role").value("APPLICANT"));
  mvc.perform(json(post("/api/auth/register"),"{\"name\":\"Alex\",\"email\":\"alex@loanly.local\",\"password\":\"StrongPass123\"}"))
   .andExpect(status().isConflict());
 }
 @Test void productsAndValidation() throws Exception {
  String admin=token("admin@loanly.local"),applicant=token("alex@loanly.local");
  String body="{\"name\":\"Education\",\"minAmount\":1000,\"maxAmount\":20000,\"interestRate\":0,\"minTenureMonths\":6,\"maxTenureMonths\":24,\"active\":true}";
  mvc.perform(auth(json(post("/api/products"),body),applicant)).andExpect(status().isForbidden());
  String response=mvc.perform(auth(json(post("/api/products"),body),admin)).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
  int id=mapper.readTree(response).get("id").asInt();
  mvc.perform(auth(json(put("/api/products/"+id),body.replace("Education","Study")),admin)).andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Study"));
  mvc.perform(auth(delete("/api/products/"+id),admin)).andExpect(status().isNoContent());
  mvc.perform(json(post("/api/loans/emi-preview"),"{\"productId\":1,\"amount\":999,\"tenureMonths\":12}"))
   .andExpect(status().isBadRequest());
  mvc.perform(json(post("/api/loans/emi-preview"),"{\"productId\":999,\"amount\":10000,\"tenureMonths\":12}"))
   .andExpect(status().isNotFound());
 }
 @Test void lifecycleOwnershipAndSchedule() throws Exception {
  String alex=token("alex@loanly.local"),sam=token("sam@loanly.local"),officer=token("officer@loanly.local");
  mvc.perform(auth(get("/api/applications/me"),alex)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(3));
  mvc.perform(auth(get("/api/applications?status=UNDER_REVIEW"),officer)).andExpect(status().isOk());
  mvc.perform(auth(get("/api/applications/4"),alex)).andExpect(status().isForbidden());
  mvc.perform(auth(get("/api/applications/4/schedule"),sam)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(12));
  mvc.perform(auth(get("/api/applications/999"),officer)).andExpect(status().isNotFound());
  assertTrue(products.findById(1L).orElseThrow().active);
  String response=mvc.perform(auth(json(post("/api/applications"),DRAFT),alex)).andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("DRAFT")).andReturn().getResponse().getContentAsString();
  int id=mapper.readTree(response).get("id").asInt();
  mvc.perform(auth(json(put("/api/applications/"+id),DRAFT),alex)).andExpect(status().isOk());
  mvc.perform(auth(post("/api/applications/"+id+"/submit"),alex)).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("SUBMITTED"));
  mvc.perform(auth(post("/api/applications/"+id+"/submit"),alex)).andExpect(status().isConflict());
  mvc.perform(auth(json(put("/api/applications/"+id),DRAFT),alex)).andExpect(status().isConflict());
  mvc.perform(auth(json(post("/api/applications/"+id+"/approve"),"{\"comment\":\"Looks good\"}"),alex)).andExpect(status().isForbidden());
  mvc.perform(auth(json(post("/api/applications/"+id+"/review"),"{\"comment\":\"Checking\"}"),officer)).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("UNDER_REVIEW"));
  mvc.perform(auth(json(post("/api/applications/"+id+"/approve"),"{\"comment\":\"Approved\"}"),officer)).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APPROVED"));
  mvc.perform(auth(get("/api/applications/"+id+"/schedule"),alex)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(12));
  mvc.perform(auth(json(post("/api/applications/"+id+"/reject"),"{\"comment\":\"No\"}"),officer)).andExpect(status().isConflict());
 }
 @Test void autoRejectLimitAndRejectFlow() throws Exception {
  String alex=token("alex@loanly.local"),officer=token("officer@loanly.local");
  String draft=DRAFT.replace("\"monthlyIncome\":5000","\"monthlyIncome\":100");
  String response=mvc.perform(auth(json(post("/api/applications"),draft),alex)).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
  int id=mapper.readTree(response).get("id").asInt();
  mvc.perform(auth(post("/api/applications/"+id+"/submit"),alex)).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("REJECTED")).andExpect(jsonPath("$.officerComment").isNotEmpty());
  for(int i=0;i<2;i++) {
   response=mvc.perform(auth(json(post("/api/applications"),DRAFT),alex)).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
   id=mapper.readTree(response).get("id").asInt();
   if(i==0) mvc.perform(auth(post("/api/applications/"+id+"/submit"),alex)).andExpect(status().isOk());
   else mvc.perform(auth(post("/api/applications/"+id+"/submit"),alex)).andExpect(status().isConflict());
  }
  mvc.perform(auth(json(post("/api/applications/2/review"),"{\"comment\":\"Checking\"}"),officer)).andExpect(status().isOk());
  mvc.perform(auth(json(post("/api/applications/2/reject"),"{\"comment\":\"Declined\"}"),officer)).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("REJECTED"));
 }
 @Test void invalidTransitionsAndBoundaryRules() throws Exception {
  String alex=token("alex@loanly.local"),officer=token("officer@loanly.local"),admin=token("admin@loanly.local");
  mvc.perform(auth(json(post("/api/applications"),DRAFT.replace("\"amount\":10000","\"amount\":999")),alex)).andExpect(status().isBadRequest());
  mvc.perform(auth(json(post("/api/applications"),DRAFT.replace("\"tenureMonths\":12","\"tenureMonths\":61")),alex)).andExpect(status().isBadRequest());
  mvc.perform(auth(json(post("/api/applications"),DRAFT.replace("\"productId\":1","\"productId\":999")),alex)).andExpect(status().isNotFound());
  mvc.perform(auth(json(post("/api/applications/1/review"),"{\"comment\":\"Too early\"}"),officer)).andExpect(status().isConflict());
  mvc.perform(auth(json(post("/api/applications/2/approve"),"{\"comment\":\"Too early\"}"),officer)).andExpect(status().isConflict());
  mvc.perform(auth(json(post("/api/applications/4/review"),"{\"comment\":\"Too late\"}"),officer)).andExpect(status().isConflict());
  mvc.perform(auth(json(post("/api/applications/3/reject"),"{\"comment\":\"\"}"),officer)).andExpect(status().isBadRequest());
  mvc.perform(auth(post("/api/applications/5/submit"),alex)).andExpect(status().isConflict());
  mvc.perform(auth(get("/api/applications/4/schedule"),alex)).andExpect(status().isForbidden());
  mvc.perform(auth(get("/api/applications/4"),admin)).andExpect(status().isOk()).andExpect(jsonPath("$.applicant.name").value("Sam Applicant"));
  mvc.perform(auth(json(post("/api/applications"),DRAFT),officer)).andExpect(status().isForbidden());
 }
 @Test void adminManagesUsersWithoutExposingPasswords() throws Exception {
  String admin=token("admin@loanly.local"),applicant=token("alex@loanly.local");
  mvc.perform(auth(get("/api/users"),applicant)).andExpect(status().isForbidden());
  mvc.perform(auth(get("/api/users"),admin)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(4)).andExpect(jsonPath("$[0].password").doesNotExist());
  String body="{\"name\":\"Reviewer\",\"email\":\"reviewer@example.test\",\"role\":\"OFFICER\",\"password\":\"SecretPass123\"}";
  mvc.perform(auth(json(post("/api/users"),body),applicant)).andExpect(status().isForbidden());
  String response=mvc.perform(auth(json(post("/api/users"),body),admin)).andExpect(status().isCreated()).andExpect(jsonPath("$.role").value("OFFICER")).andExpect(jsonPath("$.password").doesNotExist()).andReturn().getResponse().getContentAsString();
  int id=mapper.readTree(response).get("id").asInt();
  mvc.perform(auth(json(post("/api/users"),body),admin)).andExpect(status().isConflict());
  mvc.perform(auth(json(put("/api/users/"+id),body.replace("Reviewer","New Reviewer").replace("SecretPass123","")),admin)).andExpect(status().isOk()).andExpect(jsonPath("$.name").value("New Reviewer"));
  mvc.perform(auth(json(put("/api/users/1"),body.replace("reviewer@example.test","admin@loanly.local").replace("OFFICER","APPLICANT")),admin)).andExpect(status().isConflict());
  mvc.perform(auth(json(put("/api/users/999"),body),admin)).andExpect(status().isNotFound());
 }
 @Test void protectedEndpointsRequireAuthentication() throws Exception {
  mvc.perform(json(post("/api/applications"),DRAFT)).andExpect(status().isUnauthorized());
  mvc.perform(json(put("/api/applications/1"),DRAFT)).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/applications/1/submit")).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/applications/1/schedule")).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/applications/1")).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/applications")).andExpect(status().isUnauthorized());
  mvc.perform(json(post("/api/applications/1/review"),"{\"comment\":\"check\"}")).andExpect(status().isUnauthorized());
  mvc.perform(json(post("/api/applications/1/approve"),"{\"comment\":\"check\"}")).andExpect(status().isUnauthorized());
  mvc.perform(json(post("/api/applications/1/reject"),"{\"comment\":\"check\"}")).andExpect(status().isUnauthorized());
  mvc.perform(json(post("/api/products"),"{}")).andExpect(status().isUnauthorized());
  mvc.perform(json(put("/api/products/1"),"{}")).andExpect(status().isUnauthorized());
  mvc.perform(delete("/api/products/1")).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/users")).andExpect(status().isUnauthorized());
  mvc.perform(json(post("/api/users"),"{}")).andExpect(status().isUnauthorized());
  mvc.perform(json(put("/api/users/1"),"{}")).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/applications/me").header("Authorization","Bearer invalid-token")).andExpect(status().isUnauthorized());
 }
}
