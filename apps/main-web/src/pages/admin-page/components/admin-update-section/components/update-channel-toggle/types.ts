// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SystemUpdate } from "../../types.js";

export interface UpdateChannelToggleProps {
  readonly channel: SystemUpdate["channel"];
  readonly disabled: boolean;
  readonly onSaved: () => Promise<void>;
}
