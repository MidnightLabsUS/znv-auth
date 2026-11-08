import "dotenv/config";
import Database from "better-sqlite3";
import {Pool} from "pg";

const sqlite=new Database("./zenvy-auth.db",{readonly:true});
const pg=new Pool({connectionString:process.env.DATABASE_URL});

const tables=["user","organization","team","account","verification","member","teamMember","invitation","session"];
const boolCols=["emailVerified","banned"];

const q=s=>'"'+s.replaceAll('"','""')+'"';

try{
 await pg.query("BEGIN");

 for(const t of tables){
  const count=Number((await pg.query(`SELECT COUNT(*) FROM ${q(t)}`)).rows[0].count);
  if(count!==0)throw new Error(`Neon table ${t} is not empty (${count} rows). Aborting.`);
 }

 for(const t of tables){
  const rows=sqlite.prepare(`SELECT * FROM ${q(t)}`).all();
  const source=sqlite.prepare(`PRAGMA table_info(${q(t)})`).all().map(c=>c.name);
  const target=(await pg.query(
   "SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name=$1 ORDER BY ordinal_position",[t]
  )).rows.map(c=>c.column_name);

  const missing=source.filter(c=>!target.includes(c));
  if(missing.length)throw new Error(`${t}: missing Neon columns: ${missing.join(", ")}`);

  for(const row of rows){
   const cols=source;
   const values=cols.map(c=>boolCols.includes(c)&&row[c]!==null?Boolean(row[c]):row[c]);
   const placeholders=values.map((_,i)=>`$${i+1}`).join(",");
   await pg.query(
    `INSERT INTO ${q(t)} (${cols.map(q).join(",")}) VALUES (${placeholders})`,
    values
   );
  }
  console.log(`${t}: ${rows.length} copied`);
 }

 await pg.query("COMMIT");
 console.log("Migration completed successfully.");
}catch(e){
 await pg.query("ROLLBACK");
 console.error("Migration failed; Neon transaction rolled back:",e.message);
 process.exitCode=1;
}finally{
 sqlite.close();
 await pg.end();
}
