import type {
  AddBookmarkPayload,
  GetBookmarksParams,
  SearchBookmarksParams,
} from "../types";
import { axiosInstance } from "../utils/axios.config";

class BookmarkService {
  async addToBookmark(payload: AddBookmarkPayload) {
    const repsonse = await axiosInstance.post("/bookmark/", payload);

    return repsonse.data;
  }

  async removeToBookmark(bookmarkId: string) {
    const repsonse = await axiosInstance.delete(`/bookmark/${bookmarkId}`);

    return repsonse.data;
  }

  async getAllBookmarks(params: GetBookmarksParams = {}) {
    const repsonse = await axiosInstance.get(`/bookmark/`, {
      params: params,
    });

    return repsonse.data;
  }

  async searchBookmarks(params: SearchBookmarksParams) {
    const repsonse = await axiosInstance.get(`/bookmark/search`, {
      params: params,
    });

    return repsonse.data;
  }

  async removeMultipleBookmark(payload: string[]) {
    const repsonse = await axiosInstance.post(`/bookmark/delete-multiple`, {
      bookmarkIds: payload,
    });

    return repsonse.data;
  }

  async getBookmarkById(bookmarkId: string) {
    const repsonse = await axiosInstance.get(`/bookmark/${bookmarkId}`);

    return repsonse.data;
  }
}

export const bookmarkService = new BookmarkService();
