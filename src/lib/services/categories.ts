import { api } from "../api";
import type { ApiListResponse, Category, Subcategory } from "../types";

const SUBCATEGORY_PAGE_SIZE = 50;

export function subcategoryParentId(subcategory: Subcategory): string {
  return typeof subcategory.category === "string"
    ? subcategory.category
    : subcategory.category._id;
}

/**
 * `GET /subcategories` is paginated (max 50 per page); walk every page so
 * callers always receive the full list.
 */
async function fetchAllSubcategories(): Promise<Subcategory[]> {
  const collected: Subcategory[] = [];
  let page = 1;
  for (;;) {
    const { data } = await api.get<ApiListResponse<Subcategory>>("/subcategories", {
      params: { limit: SUBCATEGORY_PAGE_SIZE, page },
    });
    collected.push(...data.data);
    const totalPages = data.metadata?.numberOfPages ?? 1;
    if (page >= totalPages || data.data.length === 0) break;
    page += 1;
  }
  return collected;
}

export const categoriesService = {
  async list(params: { page?: number; limit?: number } = {}) {
    const { data } = await api.get<ApiListResponse<Category>>("/categories", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get<{ data: Category }>(`/categories/${id}`);
    return data;
  },

  /**
   * The backend's `/categories/:id/subcategories` endpoint ignores the id and
   * always returns the same unrelated set, so fetch every subcategory and
   * filter by its parent category on the client instead.
   */
  async getSubcategories(id: string) {
    const all = await fetchAllSubcategories();
    return { data: all.filter((subcategory) => subcategoryParentId(subcategory) === id) };
  },

  async listSubcategories(params: { page?: number; limit?: number } = {}) {
    const { data } = await api.get<ApiListResponse<Subcategory>>("/subcategories", { params });
    return data;
  },

  async getSubcategoryById(id: string) {
    const { data } = await api.get<{ data: Subcategory }>(`/subcategories/${id}`);
    return data;
  },
};
