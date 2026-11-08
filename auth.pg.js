import{betterAuth}from"better-auth";
import{Pool}from"pg";
import dotenv from"dotenv";
import{APIError}from"better-auth/api";
import{admin,organization}from"better-auth/plugins";
import{platformAccess}from"./platform-permissions.js";
import{districtAccess}from"./district-permissions.js";

dotenv.config();
const db=new Pool({connectionString:process.env.DATABASE_URL});

export const auth=betterAuth({
 database:db,
 baseURL:process.env.BETTER_AUTH_URL,
 secret:process.env.BETTER_AUTH_SECRET,
 trustedOrigins:[
  "https://mediumvioletred-cormorant-558736.hostingersite.com",
  "https://admin.zenvysupport.com"
 ],
 user:{
  additionalFields:{
   accessStatus:{
    type:"string",
    required:false,
    defaultValue:"pending",
    input:false,
    fieldName:"access_status"
   }
  }
 },
 emailAndPassword:{enabled:true,disableSignUp:true},
 socialProviders:{
  google:{
   clientId:process.env.GOOGLE_CLIENT_ID,
   clientSecret:process.env.GOOGLE_CLIENT_SECRET,
   disableImplicitSignUp:true
  }
 },
 databaseHooks:{
  session:{
   create:{
    before:async session=>{
     const{rows}=await db.query('SELECT role,access_status FROM "user" WHERE id=$1',[session.userId]);
     const user=rows[0];
     const roles=String(user?.role||"").split(",");
     if(!user||(!roles.includes("superadmin")&&user.access_status!=="approved")){
      throw new APIError("FORBIDDEN",{message:"Your Zenvy Support account has not been approved."});
     }
     return{data:session};
    }
   }
  }
 },
 plugins:[
  admin({
   defaultRole:"user",
   ac:platformAccess.ac,
   roles:platformAccess.roles,
   adminRoles:platformAccess.adminRoles,
   impersonationSessionDuration:900
  }),
  organization({
   allowUserToCreateOrganization:false,
   creatorRole:"owner",
   ac:districtAccess.ac,
   roles:districtAccess.roles,
   teams:{enabled:true,defaultTeam:{enabled:false}}
  })
 ]
});
