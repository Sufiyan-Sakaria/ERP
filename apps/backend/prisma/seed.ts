import { PermissionModule } from "../generated/prisma/enums";
import { prisma } from "../src/lib/prisma";

async function main() {
  console.log("🌱 Seeding roles and permissions...");

  // 1. Define standard actions
  const actions = ["view", "create", "update", "delete"];

  // 2. Loop through your Enum modules and generate all permissions
  const modules = Object.values(PermissionModule) as PermissionModule[];
  const totalPermissions = [];

  for (const module of modules) {
    for (const action of actions) {
      // upsert prevents duplicate errors if rerun
      const permission = await prisma.permission.upsert({
        where: { module_action: { module, action } },
        update: {},
        create: { module, action },
      });
      totalPermissions.push(permission);
    }
  }

  // 3. Create the Admin Role and link ALL permissions
  const adminRole = await prisma.role.upsert({
    where: { name: "Admin" },
    update: {},
    create: { name: "Admin" },
  });

  // Link permissions to Admin
  for (const perm of totalPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id },
      },
      update: {},
      create: { roleId: adminRole.id, permissionId: perm.id },
    });
  }

  // 4. Create an Accountant Role with restricted permissions
  const accountantRole = await prisma.role.upsert({
    where: { name: "Accountant" },
    update: {},
    create: { name: "Accountant" },
  });

  // Filter out permissions an accountant can see
  const accountantModules: PermissionModule[] = [
    PermissionModule.INVENTORY,
    PermissionModule.ITEMS,
    PermissionModule.LOTS,
  ];

  const accountantPerms = totalPermissions.filter((p) =>
    (accountantModules as string[]).includes(p.module),
  );

  for (const perm of accountantPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: accountantRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: { roleId: accountantRole.id, permissionId: perm.id },
    });
  }

  console.log("✅ Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
