import { appApi } from "../api";
import { extractImageUrlFromResponse, resolveMediaUrl } from "@/utils/media";

export type UploadedImage = {
  url: string;
  publicId?: string;
  [key: string]: unknown;
};

const unwrapUploadedImage = (response: unknown): UploadedImage => {
  const rawUrl = extractImageUrlFromResponse(response);
  const resolvedUrl = resolveMediaUrl(rawUrl);

  if (response && typeof response === "object" && !Array.isArray(response)) {
    return {
      ...(response as Record<string, unknown>),
      url: resolvedUrl || rawUrl,
    };
  }

  return {
    url: resolvedUrl || rawUrl,
  };
};

export const uploadsApi = appApi.injectEndpoints({
  endpoints: (builder) => ({
    uploadInlineImage: builder.mutation<UploadedImage, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file);

        return {
          url: "/uploads/image",
          method: "POST",
          body: formData,
        };
      },
      transformResponse: unwrapUploadedImage,
    }),
  }),
});

export const { useUploadInlineImageMutation } = uploadsApi;
