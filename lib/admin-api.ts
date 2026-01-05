const API_BASE_URL = "http://127.0.0.1:8000/api";

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("adminToken");
}

export async function adminApiRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = getAdminToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  return response;
}

// Dashboard API
export async function getDashboardStats() {
  const response = await adminApiRequest("/admin/dashboard/stats");
  if (!response.ok) throw new Error("Failed to fetch stats");
  return response.json();
}

// Users API
export async function getUsers(params?: {
  per_page?: number;
  search?: string;
}) {
  const queryParams = new URLSearchParams();
  if (params?.per_page)
    queryParams.append("per_page", params.per_page.toString());
  if (params?.search) queryParams.append("search", params.search);

  const query = queryParams.toString();
  const endpoint = `/admin/users${query ? `?${query}` : ""}`;

  const response = await adminApiRequest(endpoint);
  if (!response.ok) throw new Error("Failed to fetch users");
  return response.json();
}

export async function getUser(id: number) {
  const response = await adminApiRequest(`/admin/users/${id}`);
  if (!response.ok) throw new Error("Failed to fetch user");
  return response.json();
}

export async function createUser(data: any) {
  const response = await adminApiRequest("/admin/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create user");
  }
  return response.json();
}

export async function updateUser(id: number, data: any) {
  const response = await adminApiRequest(`/admin/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update user");
  }
  return response.json();
}

export async function deleteUser(id: number) {
  const response = await adminApiRequest(`/admin/users/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete user");
  return response.json();
}

// Categories API
export async function getCategories(params?: {
  per_page?: number;
  search?: string;
}) {
  const queryParams = new URLSearchParams();
  if (params?.per_page)
    queryParams.append("per_page", params.per_page.toString());
  if (params?.search) queryParams.append("search", params.search);

  const query = queryParams.toString();
  const endpoint = `/categories${query ? `?${query}` : ""}`;

  const response = await adminApiRequest(endpoint);
  if (!response.ok) throw new Error("Failed to fetch categories");

  const data = await response.json();

  // Handle different response structures
  if (Array.isArray(data)) {
    return {
      categories: {
        data,
        current_page: 1,
        last_page: 1,
        total: data.length
      }
    };
  }

  return data;
}

export async function getCategory(id: number) {
  const response = await adminApiRequest(`/categories/${id}`);
  if (!response.ok) throw new Error("Failed to fetch category");
  return response.json();
}

export async function createCategory(data: FormData) {
  const token = getAdminToken();
  if (!token) {
    throw new Error("Authentication required. Please login again.");
  }

  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: "POST",
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    redirect: 'manual',
    body: data,
  });

  if (response.status === 302) {
    throw new Error("Authentication failed. Please login again.");
  }

  if (!response.ok) {
    let errorMessage = "Failed to create category";
    try {
      const error = await response.json();
      errorMessage = error.message || errorMessage;
      // If there are validation errors, include them
      if (error.errors) {
        const validationErrors = Object.values(error.errors).flat().join(", ");
        errorMessage = validationErrors || errorMessage;
      }
    } catch (e) {
      // If response is not JSON, use status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }
  return response.json();
}

export async function updateCategory(id: number, data: FormData) {
  const token = getAdminToken();
  data.append("_method", "PUT");
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: "POST",
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    redirect: 'manual',
    body: data,
  });
  if (response.status === 302) {
    throw new Error("Authentication failed. Please login again.");
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update category");
  }
  return response.json();
}

export async function deleteCategory(id: number) {
  const response = await adminApiRequest(`/categories/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete category");
  return response.json();
}

// Products API
export async function getProducts(params?: {
  per_page?: number;
  search?: string;
  category_id?: number;
}) {
  const queryParams = new URLSearchParams();
  if (params?.per_page)
    queryParams.append("per_page", params.per_page.toString());
  if (params?.search) queryParams.append("search", params.search);
  if (params?.category_id)
    queryParams.append("category_id", params.category_id.toString());

  const query = queryParams.toString();
  const endpoint = `/admin/products${query ? `?${query}` : ""}`;

  const response = await adminApiRequest(endpoint);
  if (!response.ok) throw new Error("Failed to fetch products");

  const data = await response.json();

  // Handle different response structures
  // If it's an array, wrap it in the expected pagination format
  if (Array.isArray(data)) {
    return {
      products: {
        data,
        current_page: 1,
        last_page: 1,
        total: data.length
      }
    };
  }

  // If it's already in the expected format, return as is
  return data;
}

export async function getProduct(id: number) {
  // Try admin endpoint first, fallback to public endpoint
  const response = await adminApiRequest(`/admin/products/${id}`);
  if (!response.ok) throw new Error("Failed to fetch product");
  return response.json();
}

export async function createProduct(data: FormData) {
  const token = getAdminToken();
  if (!token) {
    throw new Error("Authentication required. Please login again.");
  }

  const response = await fetch(`${API_BASE_URL}/admin/products`, {
    method: "POST",
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    redirect: 'manual',
    body: data,
  });

  if (response.status === 302) {
    throw new Error("Authentication failed. Please login again.");
  }

  if (!response.ok) {
    let errorMessage = "Failed to create product";
    try {
      const error = await response.json();
      errorMessage = error.message || errorMessage;
      // If there are validation errors, include them
      if (error.errors) {
        const validationErrors = Object.values(error.errors).flat().join(", ");
        errorMessage = validationErrors || errorMessage;
      }
    } catch (e) {
      // If response is not JSON, use status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }
  return response.json();
}

export async function updateProduct(id: number, data: FormData) {
  const token = getAdminToken();
  // Use POST with _method=PUT for FormData compatibility
  data.append("_method", "PUT");
  const response = await fetch(`${API_BASE_URL}/admin/products/${id}`, {
    method: "POST",
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    redirect: 'manual',
    body: data,
  });
  if (response.status === 302) {
    throw new Error("Authentication failed. Please login again.");
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update product");
  }
  return response.json();
}

export async function deleteProduct(id: number) {
  const response = await adminApiRequest(`/admin/products/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete product");
  return response.json();
}

// Orders API
export async function getOrders(params?: {
  per_page?: number;
  status?: string;
}) {
  const queryParams = new URLSearchParams();
  if (params?.per_page)
    queryParams.append("per_page", params.per_page.toString());
  if (params?.status) queryParams.append("status", params.status);

  const query = queryParams.toString();
  const endpoint = `/admin/orders${query ? `?${query}` : ""}`;

  const response = await adminApiRequest(endpoint);
  if (!response.ok) throw new Error("Failed to fetch orders");
  return response.json();
}

export async function getOrder(id: number) {
  const response = await adminApiRequest(`/admin/orders/${id}`);
  if (!response.ok) throw new Error("Failed to fetch order");
  return response.json();
}

export async function updateOrderStatus(id: number, status: string) {
  const response = await adminApiRequest(`/admin/orders/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error("Failed to update order status");
  return response.json();
}

// Banners API (Public routes like categories)
export async function getBanners(params?: {
  per_page?: number;
  search?: string;
}) {
  const queryParams = new URLSearchParams();
  if (params?.per_page)
    queryParams.append("per_page", params.per_page.toString());
  if (params?.search) queryParams.append("search", params.search);

  const query = queryParams.toString();
  const endpoint = `/banners${query ? `?${query}` : ""}`;

  const response = await adminApiRequest(endpoint);
  if (!response.ok) throw new Error("Failed to fetch banners");

  const data = await response.json();

  // Handle different response structures (like categories)
  if (Array.isArray(data)) {
    return {
      banners: {
        data,
        current_page: 1,
        last_page: 1,
        total: data.length
      }
    };
  }

  return data;
}

export async function createBanner(data: FormData) {
  const token = getAdminToken();
  if (!token) {
    throw new Error("Authentication required. Please login again.");
  }

  const response = await fetch(`${API_BASE_URL}/banners`, {
    method: "POST",
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    redirect: 'manual',
    body: data,
  });

  if (response.status === 302) {
    throw new Error("Authentication failed. Please login again.");
  }

  if (!response.ok) {
    let errorMessage = "Failed to create banner";
    try {
      const error = await response.json();
      errorMessage = error.message || errorMessage;
      // If there are validation errors, include them
      if (error.errors) {
        const validationErrors = Object.values(error.errors).flat().join(", ");
        errorMessage = validationErrors || errorMessage;
      }
    } catch (e) {
      // If response is not JSON, use status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }
  return response.json();
}

export async function updateBanner(id: number, data: FormData) {
  const token = getAdminToken();
  data.append("_method", "PUT");
  const response = await fetch(`${API_BASE_URL}/banners/${id}`, {
    method: "POST",
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    redirect: 'manual',
    body: data,
  });
  if (response.status === 302) {
    throw new Error("Authentication failed. Please login again.");
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update banner");
  }
  return response.json();
}

export async function deleteBanner(id: number) {
  const response = await adminApiRequest(`/banners/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete banner");
  return response.json();
}

// ==================== RBAC API ====================

// User Management (RBAC)
export async function getRbacUsers(params?: {
  per_page?: number;
  search?: string;
  role?: string;
  status?: string;
}) {
  const queryParams = new URLSearchParams();
  if (params?.per_page)
    queryParams.append("per_page", params.per_page.toString());
  if (params?.search) queryParams.append("search", params.search);
  if (params?.role) queryParams.append("role", params.role);
  if (params?.status) queryParams.append("status", params.status);

  const query = queryParams.toString();
  const endpoint = `/admin/rbac/users${query ? `?${query}` : ""}`;

  const response = await adminApiRequest(endpoint);
  if (!response.ok) throw new Error("Failed to fetch users");
  return response.json();
}

export async function getRbacUser(id: number) {
  const response = await adminApiRequest(`/admin/rbac/users/${id}`);
  if (!response.ok) throw new Error("Failed to fetch user");
  return response.json();
}

export async function createRbacUser(data: any) {
  const response = await adminApiRequest("/admin/rbac/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create user");
  }
  return response.json();
}

export async function updateRbacUser(id: number, data: any) {
  const response = await adminApiRequest(`/admin/rbac/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update user");
  }
  return response.json();
}

export async function deleteRbacUser(id: number) {
  const response = await adminApiRequest(`/admin/rbac/users/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to delete user");
  }
  return response.json();
}

export async function assignRoleToUser(userId: number, roleId: number) {
  const response = await adminApiRequest(`/admin/rbac/users/${userId}/roles`, {
    method: "POST",
    body: JSON.stringify({ role_id: roleId }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to assign role");
  }
  return response.json();
}

export async function revokeRoleFromUser(userId: number, roleId: number) {
  const response = await adminApiRequest(
    `/admin/rbac/users/${userId}/roles/${roleId}`,
    {
      method: "DELETE",
    }
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to revoke role");
  }
  return response.json();
}

export async function getUserPermissions(userId: number) {
  const response = await adminApiRequest(
    `/admin/rbac/users/${userId}/permissions`
  );
  if (!response.ok) throw new Error("Failed to fetch user permissions");
  return response.json();
}

// Role Management
export async function getRoles(params?: {
  per_page?: number;
  search?: string;
  is_active?: boolean;
}) {
  const queryParams = new URLSearchParams();
  if (params?.per_page)
    queryParams.append("per_page", params.per_page.toString());
  if (params?.search) queryParams.append("search", params.search);
  if (params?.is_active !== undefined)
    queryParams.append("is_active", params.is_active.toString());

  const query = queryParams.toString();
  const endpoint = `/admin/rbac/roles${query ? `?${query}` : ""}`;

  const response = await adminApiRequest(endpoint);
  if (!response.ok) throw new Error("Failed to fetch roles");
  return response.json();
}

export async function getRole(id: number) {
  const response = await adminApiRequest(`/admin/rbac/roles/${id}`);
  if (!response.ok) throw new Error("Failed to fetch role");
  return response.json();
}

export async function createRole(data: any) {
  const response = await adminApiRequest("/admin/rbac/roles", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create role");
  }
  return response.json();
}

export async function updateRole(id: number, data: any) {
  const response = await adminApiRequest(`/admin/rbac/roles/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update role");
  }
  return response.json();
}

export async function deleteRole(id: number) {
  const response = await adminApiRequest(`/admin/rbac/roles/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to delete role");
  }
  return response.json();
}

export async function assignPermissionToRole(roleId: number, permissionId: number) {
  const response = await adminApiRequest(
    `/admin/rbac/roles/${roleId}/permissions`,
    {
      method: "POST",
      body: JSON.stringify({ permission_id: permissionId }),
    }
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to assign permission");
  }
  return response.json();
}

export async function revokePermissionFromRole(
  roleId: number,
  permissionId: number
) {
  const response = await adminApiRequest(
    `/admin/rbac/roles/${roleId}/permissions/${permissionId}`,
    {
      method: "DELETE",
    }
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to revoke permission");
  }
  return response.json();
}

export async function getRolePermissions(roleId: number) {
  const response = await adminApiRequest(
    `/admin/rbac/roles/${roleId}/permissions`
  );
  if (!response.ok) throw new Error("Failed to fetch role permissions");
  return response.json();
}

// Permission Management
export async function getPermissions(params?: {
  per_page?: number;
  search?: string;
  module?: string;
}) {
  const queryParams = new URLSearchParams();
  if (params?.per_page)
    queryParams.append("per_page", params.per_page.toString());
  if (params?.search) queryParams.append("search", params.search);
  if (params?.module) queryParams.append("module", params.module);

  const query = queryParams.toString();
  const endpoint = `/admin/rbac/permissions${query ? `?${query}` : ""}`;

  const response = await adminApiRequest(endpoint);
  if (!response.ok) throw new Error("Failed to fetch permissions");
  return response.json();
}

export async function getPermission(id: number) {
  const response = await adminApiRequest(`/admin/rbac/permissions/${id}`);
  if (!response.ok) throw new Error("Failed to fetch permission");
  return response.json();
}

export async function createPermission(data: any) {
  const response = await adminApiRequest("/admin/rbac/permissions", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create permission");
  }
  return response.json();
}

export async function updatePermission(id: number, data: any) {
  const response = await adminApiRequest(`/admin/rbac/permissions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update permission");
  }
  return response.json();
}

export async function deletePermission(id: number) {
  const response = await adminApiRequest(`/admin/rbac/permissions/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to delete permission");
  }
  return response.json();
}

export async function getPermissionRoles(permissionId: number) {
  const response = await adminApiRequest(
    `/admin/rbac/permissions/${permissionId}/roles`
  );
  if (!response.ok) throw new Error("Failed to fetch permission roles");
  return response.json();
}
