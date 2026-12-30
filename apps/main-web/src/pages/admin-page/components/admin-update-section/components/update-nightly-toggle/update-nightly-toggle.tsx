// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webSystemClient } from "../../../../../../api/web-api-client.js";
import { UpdateToggleRow } from "../update-toggle-row/update-toggle-row.js";
import type { UpdateNightlyToggleProps } from "./types.js";

export const UpdateNightlyToggle = ({ nightlyEnabled }: UpdateNightlyToggleProps) => (
  <UpdateToggleRow
    testId="admin-update-nightly-toggle"
    icon="nightlight"
    labelTextId="admin.update.nightlyToggle"
    helpTextId="admin.update.nightlyHelp"
    value={nightlyEnabled}
    disabled={false}
    onSave={async (next) => (await webSystemClient.setNightlyUpdate(next)).enabled}
  />
);
