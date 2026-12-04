import { appApi } from "../api";

export type WatchHistoryItem = {
  id: string;
  sessionId: string;
  watchedSeconds: number;
  lastPositionSeconds: number;
  videoDurationSeconds: number;
  completed: boolean;
  startedAt: string;
  lastWatchedAt: string;
  user?: {
    id: string;
    name: string;
    email?: string;
    mobile?: string;
    class?: string | null;
  } | null;
  video?: {
    id: string;
    videoName: string;
    duration?: string | null;
  } | null;
  topic?: {
    id: string;
    name: string;
  } | null;
};

export type WatchHistoryListResponse = {
  records: WatchHistoryItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type WatchHistoryQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  videoId?: string;
  userId?: string;
};

const unwrapWatchHistoryList = (response: unknown): WatchHistoryListResponse => {
  if (response && typeof response === "object" && !Array.isArray(response)) {
    const data = (response as Record<string, unknown>).data;

    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data as WatchHistoryListResponse;
    }
  }

  return response as WatchHistoryListResponse;
};

export const watchHistoryApi = appApi.injectEndpoints({
  endpoints: (builder) => ({
    getWatchHistory: builder.query<WatchHistoryListResponse, WatchHistoryQueryParams>({
      query: ({ page = 1, limit = 10, search, videoId, userId }) => ({
        url: "/watch-history",
        method: "GET",
        params: {
          page,
          limit,
          ...(search ? { search } : {}),
          ...(videoId ? { videoId } : {}),
          ...(userId ? { userId } : {}),
        },
      }),
      transformResponse: unwrapWatchHistoryList,
      providesTags: ["WatchHistory"],
    }),
  }),
});

export const { useGetWatchHistoryQuery } = watchHistoryApi;
