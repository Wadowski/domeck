// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext } from "@playwright/test";
import type { JsonResponse, Session } from "./instance-admin.js";
import { headersFor, toJsonResponse } from "./notes.js";
import type { ListFolderEntry } from "./types.js";

export const createListFolderAs = async (
  api: APIRequestContext,
  session: Session,
  data: Record<string, unknown>,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post("/api/list-folders", {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const listListFoldersAs = async (
  api: APIRequestContext,
  session: Session,
  trashed = false,
): Promise<ListFolderEntry[]> => {
  const response = await api.get("/api/list-folders", {
    headers: headersFor(session),
    params: { trashed: String(trashed) },
    failOnStatusCode: false,
  });
  const body = (await response.json()) as { items: ListFolderEntry[] };
  return body.items;
};

export const deleteListFolderAs = async (
  api: APIRequestContext,
  session: Session,
  folderId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.delete(`/api/list-folders/${folderId}`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const restoreListFolderAs = async (
  api: APIRequestContext,
  session: Session,
  folderId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/list-folders/${folderId}/restore`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const renameListFolderAs = async (
  api: APIRequestContext,
  session: Session,
  folderId: string,
  name: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.patch(`/api/list-folders/${folderId}`, {
      headers: headersFor(session, familyId),
      data: { name },
      failOnStatusCode: false,
    }),
  );

export const moveListAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  folderId: string | null,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.put(`/api/lists/${listId}/folder`, {
      headers: headersFor(session, familyId),
      data: { folderId },
      failOnStatusCode: false,
    }),
  );
