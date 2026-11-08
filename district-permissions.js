import{createAccessControl}from"better-auth/plugins/access";

const statements={
 organization:["update","delete"],
 member:["create","update","delete"],
 invitation:["create","cancel"],
 team:["create","update","delete"],
 ac:["read"],
 billing:["read","update"]
};

const ac=createAccessControl(statements);

export const districtRoles={
 owner:ac.newRole({
  organization:["update","delete"],
  member:["create","update","delete"],
  invitation:["create","cancel"],
  team:["create","update","delete"],
  ac:["read"],
  billing:["read","update"]
 }),
 it_admin:ac.newRole({
  organization:["update"],
  member:["create","update","delete"],
  invitation:["create","cancel"],
  team:["create","update","delete"],
  ac:[],
  billing:[]
 }),
 billing_contact:ac.newRole({
  organization:[],
  member:[],
  invitation:[],
  team:[],
  ac:[],
  billing:["read","update"]
 }),
 viewer:ac.newRole({
  organization:[],
  member:[],
  invitation:[],
  team:[],
  ac:[],
  billing:[]
 })
};

export const districtAccess={ac,roles:districtRoles};
