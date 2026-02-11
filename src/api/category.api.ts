import { api } from "./http";

export interface Category {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

export const getCategories = () =>
  api.get<Category[]>("/categories");

export const createCategory = (name: string) =>
  api.post<Category>("/categories", { name });

export const updateCategory = (
  id: string,
  data: {
    name?: string;
    isActive?: boolean;
  }
) =>
  api.put<Category>(`/categories/${id}`, data);

export const deleteCategory = (id: string) =>
  api.delete(`/categories/${id}`);