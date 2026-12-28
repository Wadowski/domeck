// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { booleanQueryParameter } from "./boolean-query-parameter.js";
import { jsonContent } from "./json-content.js";
import { listFolderParamsSchema } from "./list-folder-params-schema.js";
import { listParamsSchema } from "./list-params-schema.js";
import { listsRoutes } from "./lists-routes.js";
import { noteRequestBody } from "./note-request-body.js";
import { toOpenApiPath } from "./open-api-path.js";

const errorContent = jsonContent("ErrorResponse");
const listFolderContent = jsonContent("ListFolder");
const listFolderListContent = jsonContent("ListFolderList");
const listContent = jsonContent("List");

const unauthenticated = {
  description: "UNAUTHENTICATED: the request has no signed-in person.",
  content: errorContent,
};

const validationFailed = {
  description:
    "VALIDATION_FAILED: a path parameter, query value or body does not match the request schema, the folder would be nested deeper than five levels, or a family scope has no active family.",
  content: errorContent,
};

const notFound = {
  description:
    "NOT_FOUND: the folder, the parent folder or the list does not exist, is in the trash, or the person cannot see it. Hidden items are never reported as forbidden.",
  content: errorContent,
};

const forbidden = {
  description:
    "FORBIDDEN: the list is visible to the person, but only its owner or a family member can move it.",
  content: errorContent,
};

const nameTaken = {
  description: "NAME_TAKEN: another live folder with the same parent already has this name.",
  content: errorContent,
};

const folderIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(listFolderParamsSchema.shape.id),
};

const listIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(listParamsSchema.shape.id),
};

const trashedParameter = booleanQueryParameter(
  "trashed",
  "Trashed folders (true) or live folders (false, the default).",
);

export const listFolderOpenApiPaths = {
  [toOpenApiPath(listsRoutes.listFolders)]: {
    get: {
      operationId: "listListFolders",
      summary: "List the live or trashed list folders of the personal space and each family",
      parameters: [trashedParameter],
      responses: {
        "200": { description: "The folders.", content: listFolderListContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
    post: {
      operationId: "createListFolder",
      summary: "Create a list folder at the root or inside another folder",
      requestBody: noteRequestBody("CreateListFolderRequest"),
      responses: {
        "201": { description: "The created folder.", content: listFolderContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listFolder)]: {
    patch: {
      operationId: "renameListFolder",
      summary: "Rename a list folder",
      parameters: [folderIdParameter],
      requestBody: noteRequestBody("RenameListFolderRequest"),
      responses: {
        "200": { description: "The renamed folder.", content: listFolderContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listFolder)]: {
    delete: {
      operationId: "deleteListFolder",
      summary: "Move a list folder to the trash, hiding it, its subfolders and their lists",
      parameters: [folderIdParameter],
      responses: {
        "204": { description: "The folder was moved to the trash." },
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listFolderRestore)]: {
    post: {
      operationId: "restoreListFolder",
      summary: "Restore a list folder from the trash, showing its subfolders and lists again",
      parameters: [folderIdParameter],
      responses: {
        "200": { description: "The restored folder.", content: listFolderContent },
        "401": unauthenticated,
        "404": notFound,
        "409": { description: "NAME_TAKEN or NOT_TRASHED.", content: errorContent },
      },
    },
  },
  [toOpenApiPath(listsRoutes.listInFolder)]: {
    put: {
      operationId: "moveListToFolder",
      summary: "Move a list into a folder, between folders, or out of a folder",
      parameters: [listIdParameter],
      requestBody: noteRequestBody("MoveListToFolderRequest"),
      responses: {
        "200": { description: "The moved list.", content: listContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
};
