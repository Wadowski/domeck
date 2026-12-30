// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewKind } from "@domeck/contracts";

export type ViewTabsProps = {
  readonly value: CalendarViewKind;
  readonly onChange: (view: CalendarViewKind) => void;
};
