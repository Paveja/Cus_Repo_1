package db.migration;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.sql.Timestamp;
import java.sql.Date;
import java.time.Instant;
import java.time.LocalDate;
import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/** Invented local demonstration data. Do not run this migration in a real deployment. */
public class V2__demo_data extends BaseJavaMigration {
 @Override public void migrate(Context context) throws Exception {
  Connection db=context.getConnection();
  String password=new BCryptPasswordEncoder().encode("Demo123!");
  String[][] accounts={{"Loanly Admin","admin@loanly.local","ADMIN"},{"Loanly Officer","officer@loanly.local","OFFICER"},{"Alex Applicant","alex@loanly.local","APPLICANT"},{"Sam Applicant","sam@loanly.local","APPLICANT"}};
  try (PreparedStatement insert=db.prepareStatement("INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)")) {
   for (String[] account:accounts) { insert.setString(1,account[0]); insert.setString(2,account[1]); insert.setString(3,password); insert.setString(4,account[2]); insert.addBatch(); }
   insert.executeBatch();
  }
  Object[][] products={{"Personal",new BigDecimal("1000"),new BigDecimal("100000"),new BigDecimal("12"),6,60},{"Home",new BigDecimal("25000"),new BigDecimal("1000000"),new BigDecimal("7.5"),12,360},{"Vehicle",new BigDecimal("5000"),new BigDecimal("250000"),new BigDecimal("9"),6,84}};
  try (PreparedStatement insert=db.prepareStatement("INSERT INTO products(name,min_amount,max_amount,interest_rate,min_tenure_months,max_tenure_months,active) VALUES(?,?,?,?,?,?,TRUE)")) {
   for (Object[] p:products) { insert.setString(1,(String)p[0]); insert.setBigDecimal(2,(BigDecimal)p[1]); insert.setBigDecimal(3,(BigDecimal)p[2]); insert.setBigDecimal(4,(BigDecimal)p[3]); insert.setInt(5,(int)p[4]); insert.setInt(6,(int)p[5]); insert.addBatch(); }
   insert.executeBatch();
  }
  long alex=id(db,"users","alex@loanly.local"); long sam=id(db,"users","sam@loanly.local");
  long personal=id(db,"products","Personal"); long vehicle=id(db,"products","Vehicle");
  addApplication(db,alex,personal,"DRAFT",new BigDecimal("10000"),12,new BigDecimal("4000"),null);
  addApplication(db,alex,vehicle,"SUBMITTED",new BigDecimal("15000"),24,new BigDecimal("5000"),null);
  addApplication(db,sam,personal,"UNDER_REVIEW",new BigDecimal("12000"),24,new BigDecimal("4500"),"Documents verified");
  long approved=addApplication(db,sam,personal,"APPROVED",new BigDecimal("10000"),12,new BigDecimal("5000"),"Approved after assessment");
  addApplication(db,alex,personal,"REJECTED",new BigDecimal("5000"),12,new BigDecimal("100"),"Automatically rejected: EMI exceeds 50% of monthly income.");
  BigDecimal balance=new BigDecimal("10000.00"), monthly=new BigDecimal("0.01"), emi=payment(balance,monthly,12);
  try (PreparedStatement insert=db.prepareStatement("INSERT INTO schedule_rows(application_id,installment_number,due_date,principal,interest,balance,paid) VALUES(?,?,?,?,?,?,FALSE)")) {
   for(int month=1;month<=12;month++) {
    BigDecimal interest=balance.multiply(monthly).setScale(2,RoundingMode.HALF_UP);
    BigDecimal principal=month==12 ? balance : emi.subtract(interest).min(balance);
    balance=balance.subtract(principal);
    insert.setLong(1,approved); insert.setInt(2,month); insert.setDate(3,Date.valueOf(LocalDate.now().plusMonths(month))); insert.setBigDecimal(4,principal); insert.setBigDecimal(5,interest); insert.setBigDecimal(6,balance); insert.addBatch();
   }
   insert.executeBatch();
  }
 }
 private static BigDecimal payment(BigDecimal amount,BigDecimal rate,int months) {
  BigDecimal factor=BigDecimal.ONE.add(rate).pow(months,new MathContext(30));
  return amount.multiply(rate).multiply(factor).divide(factor.subtract(BigDecimal.ONE),2,RoundingMode.HALF_UP);
 }
 private static long id(Connection db,String table,String name) throws Exception {
  String column=table.equals("users")?"email":"name";
  try(PreparedStatement query=db.prepareStatement("SELECT id FROM "+table+" WHERE "+column+"=?")) {
   query.setString(1,name); try(ResultSet result=query.executeQuery()) { result.next(); return result.getLong(1); }
  }
 }
 private static long addApplication(Connection db,long applicant,long product,String status,BigDecimal amount,int months,BigDecimal income,String comment) throws Exception {
  BigDecimal emi=payment(amount,new BigDecimal(product==1?"0.01":"0.0075"),months);
  try(PreparedStatement insert=db.prepareStatement("INSERT INTO applications(applicant_id,product_id,amount,tenure_months,monthly_income,employment_type,purpose,status,emi,annual_rate,officer_comment,created_at,decided_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",Statement.RETURN_GENERATED_KEYS)) {
   insert.setLong(1,applicant); insert.setLong(2,product); insert.setBigDecimal(3,amount); insert.setInt(4,months); insert.setBigDecimal(5,income);
   insert.setString(6,"SALARIED"); insert.setString(7,"Demo loan application"); insert.setString(8,status); insert.setBigDecimal(9,emi);
   insert.setBigDecimal(10,new BigDecimal(product==1?"12":"9")); insert.setString(11,comment);
   insert.setTimestamp(12,Timestamp.from(Instant.now()));
   if(status.equals("APPROVED")||status.equals("REJECTED")) insert.setTimestamp(13,Timestamp.from(Instant.now())); else insert.setNull(13,java.sql.Types.TIMESTAMP);
   insert.executeUpdate(); try(ResultSet result=insert.getGeneratedKeys()) { result.next(); return result.getLong(1); }
  }
 }
}
