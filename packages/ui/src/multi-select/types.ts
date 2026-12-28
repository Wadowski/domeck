// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { DisclosureSectionProps } from "../disclosure-section/types.js";

export type MultiSelectOption = {
  readonly value: string;
  readonly label: string;
  readonly adornment?: ReactNode;
};

export type MultiSelectSection = Omit<DisclosureSectionProps, "children"> & {
  readonly key: string;
  readonly options: readonly MultiSelectOption[];
};

type FlatMultiSelectContent = {
  readonly options: readonly MultiSelectOption[];
  readonly sections?: never;
};

type SectionedMultiSelectContent = {
  readonly sections: readonly MultiSelectSection[];
  readonly options?: never;
};

export type MultiSelectProps = {
  readonly selected: ReadonlySet<string>;
  readonly onChange: (selected: ReadonlySet<string>) => void;
  readonly summary: string;
  readonly triggerLabel: string;
  readonly groupLabel: string;
  readonly testId: string;
} & (FlatMultiSelectContent | SectionedMultiSelectContent);

export type MultiSelectOptionsProps = {
  readonly options: readonly MultiSelectOption[];
  readonly selected: ReadonlySet<string>;
  readonly onToggle: (value: string, checked: boolean) => void;
  readonly testId: string;
};
