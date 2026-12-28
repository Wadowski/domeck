// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { SelectHTMLAttributes } from "react";

type StaticSelectOptionLabel = {
  readonly label: string;
  readonly labelTextId?: never;
};

type TextIdSelectOptionLabel = {
  readonly labelTextId: ParseKeys;
  readonly label?: never;
};

export type SelectOption = {
  readonly value: string;
} & (StaticSelectOptionLabel | TextIdSelectOptionLabel);

export type SelectOptionGroup = {
  readonly key: string;
  readonly label: string;
  readonly options: readonly SelectOption[];
};

type FlatSelectContent = {
  readonly options: readonly SelectOption[];
  readonly optionGroups?: never;
};

type GroupedSelectContent = {
  readonly optionGroups: readonly SelectOptionGroup[];
  readonly options?: never;
};

export type SelectOptionsProps = Pick<FlatSelectContent, "options"> & {
  readonly translate: Translate;
};

export type SelectAccent = {
  readonly background: string;
  readonly color: string;
};

export type SelectVariant = "default" | "field";

export type SelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "style" | "className" | "children" | "aria-label"
> & {
  readonly labelTextId?: ParseKeys;
  readonly labelValues?: Readonly<Record<string, string | number>>;
  readonly accent?: SelectAccent;
  readonly variant?: SelectVariant;
  readonly swatch?: string;
  readonly tint?: string;
} & (FlatSelectContent | GroupedSelectContent);

export type Translate = (key: string, values?: SelectProps["labelValues"]) => string;
