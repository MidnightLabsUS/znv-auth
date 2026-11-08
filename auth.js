import{betterAuth}from"better-auth";
import{Pool}from"pg";
import dotenv from"dotenv";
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
 emailAndPassword:{
  enabled:true,
  disableSignUp:true
 },
 socialProviders:{
  google:{
   clientId:process.env.GOOGLE_CLIENT_ID,
   clientSecret:process.env.GOOGLE_CLIENT_SECRET,
   disableImplicitSignUp:true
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
   teams:{
    enabled:true,
    defaultTeam:{enabled:false}
   }
  })
 ]
});
