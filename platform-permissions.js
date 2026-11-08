import{createAccessControl}from"better-auth/plugins/access";

const statements={
 user:["create","list","set-role","ban","impersonate","impersonate-admins","delete","set-password","set-email","set-phone","get","update"],
 session:["list","revoke","delete"]
};

const ac=createAccessControl(statements);
const all={
 user:statements.user,
 session:statements.session
};

export const platformRoles={
 user:ac.newRole({user:[],session:[]}),
 superadmin:ac.newRole(all),
 support:ac.newRole({user:[],session:[]}),
 billing_ops:ac.newRole({user:[],session:[]}),
 onboarding:ac.newRole({user:[],session:[]}),
 read_only:ac.newRole({user:[],session:[]})
};

export const platformAccess={
 ac,
 roles:platformRoles,
 adminRoles:["superadmin"]
};
