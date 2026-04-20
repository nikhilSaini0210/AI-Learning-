import api from './axiosInstance';
import {
  AddBookmarkPayload,
  ApiResponse,
  Bookmark,
  BookmarkSearch,
  DeleteManyPayload,
  PageParams,
  Pagination,
} from './interface';

export const bookmarkApi = {
  add: async (d: AddBookmarkPayload) => {
    const r = await api.post<ApiResponse>('/bookmark', d);
    return r;
  },

  getAll: async (p?: PageParams) => {
    const r = await api.get<ApiResponse<Bookmark[], Pagination>>('/bookmark', {
      params: p,
    });
    return r;
  },

  search: async (p: BookmarkSearch) => {
    const r = await api.get<ApiResponse>('/bookmark/search', { params: p });
    return r;
  },

  getById: async (id: string) => {
    const r = await api.get<ApiResponse<Bookmark, never>>(`/bookmark/${id}`);
    return r;
  },

  delete: async (id: string) => {
    const r = await api.delete<ApiResponse>(`/bookmark/${id}`);
    return r;
  },

  deleteMultiple: async (d: DeleteManyPayload) => {
    const r = await api.post<ApiResponse>('/bookmark/delete-multiple', d);
    return r;
  },
};
