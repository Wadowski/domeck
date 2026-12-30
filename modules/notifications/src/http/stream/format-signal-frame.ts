// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { StreamSignal } from "@domeck/contracts";

export const formatSignalFrame = (signal: StreamSignal): string =>
  `event: signal\ndata: ${JSON.stringify(signal)}\n\n`;
