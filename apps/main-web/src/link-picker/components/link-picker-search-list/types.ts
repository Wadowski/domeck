// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { cssVar } from "@offgrid/ui";
import type { AsyncStatus } from "../../../async-resource/types.js";
import type { LinkPickerMessageTextId } from "../../types.js";

export type LinkSearchHit = {
  readonly id: string;
  readonly title: string;
};

export type LinkSearchState = {
  readonly hits: readonly LinkSearchHit[];
  readonly status: AsyncStatus;
  readonly retry: () => Promise<void>;
};

export type LinkPickerSearchTextIds = {
  readonly empty: LinkPickerMessageTextId;
  readonly emptySearch: LinkPickerMessageTextId;
  readonly loadFailed: LinkPickerMessageTextId;
};

export type LinkPickerSearchListProps = {
  readonly search: LinkSearchState;
  readonly searching: boolean;
  readonly iconName: string;
  readonly iconColorToken: Parameters<typeof cssVar>[0];
  readonly textIds: LinkPickerSearchTextIds;
  readonly linkedIds: ReadonlySet<string>;
  readonly excludedId: string | null;
  readonly linking: boolean;
  readonly onChoose: (targetId: string, title: string) => void;
};
