export interface Permission {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  color: string | null;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface RolePayload {
  name: string;
  color?: string;
  permissionIds: string[];
}

export interface PermissionPayload {
  name: string;
}

export type RolesTab = "roles" | "permissions";
