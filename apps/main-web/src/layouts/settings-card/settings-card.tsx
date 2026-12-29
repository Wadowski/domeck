// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { settingsCardStyle } from "./styles.js";
import type { SettingsCardProps } from "./types.js";

export const SettingsCard = ({ children }: SettingsCardProps) => (
  <div style={settingsCardStyle}>{children}</div>
);
