// Seed user roles for the mocked `/api/user-roles` endpoints.
// The UI expects `name`, `permissions`, and `createdAt`.

export const mockUserRoles = [
  {
    _id: "role_admin",
    name: "Admin",
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
    permissions: [],
  },
  {
    _id: "role_sales",
    name: "Sales",
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    permissions: [],
  },
  {
    _id: "role_support",
    name: "Support",
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    permissions: [],
  },
  {
    _id: "role_client",
    name: "Client",
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    permissions: [],
  },
];
