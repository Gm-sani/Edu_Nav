import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const applicationsApi = createApi({
  reducerPath: "applicationsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:3000/api/v1/",
    prepareHeaders: (headers, { getState }) => {
      // Get token from localStorage (or you can use getState if you store it in Redux)
      const token = localStorage.getItem("token");
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Application", "Profile"],
  endpoints: (builder) => ({
    getApplications: builder.query({
      query: () => "applications",
      providesTags: (result, error, arg) => [
        { type: "Application", id: "LIST" },
      ],
      // Cache for 5 minutes
      keepUnusedDataFor: 300,
    }),
    createApplication: builder.mutation({
      query: (body) => ({
        url: "applications",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Application", id: "LIST" }],
    }),
    updateApplication: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `applications/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "Application", id: "LIST" }],
    }),
    deleteApplication: builder.mutation({
      query: (id) => ({
        url: `applications/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Application", id: "LIST" }],
    }),
    getAllApplications: builder.query({
      query: () => "applications/all",
      providesTags: (result, error, arg) => [
        { type: "Application", id: "ALL" },
      ],
      keepUnusedDataFor: 300,
    }),
    getProfile: builder.query({
      query: () => "profile",
      providesTags: (result, error, arg) => [{ type: "Profile", id: "USER" }],
      // Cache for 10 minutes
      keepUnusedDataFor: 600,
      // Transform response to optimize data structure
      transformResponse: (response) => ({
        ...response,
        user: {
          ...response.user,
          // Ensure all nested objects exist
          address: response.user.address || {},
          education: response.user.education || {},
          interests: response.user.interests || [],
        },
      }),
    }),
    updateProfile: builder.mutation({
      query: (body) => ({
        url: "profile",
        method: "PUT",
        body,
      }),
      // Optimistic update for instant UI feedback
      async onQueryStarted(body, { dispatch, queryFulfilled, getState }) {
        // Get current profile data
        const patchResult = dispatch(
          applicationsApi.util.updateQueryData(
            "getProfile",
            undefined,
            (draft) => {
              if (draft?.user) {
                Object.assign(draft.user, body);
              }
            }
          )
        );
        try {
          await queryFulfilled;
        } catch {
          // If the update fails, revert the optimistic update
          patchResult.undo();
        }
      },
      invalidatesTags: [{ type: "Profile", id: "USER" }],
    }),
  }),
});

export const {
  useGetApplicationsQuery,
  useCreateApplicationMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
  useGetAllApplicationsQuery,
} = applicationsApi;
