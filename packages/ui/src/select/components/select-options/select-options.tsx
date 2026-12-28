// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SelectOptionsProps } from "../../types.js";

export const SelectOptions = ({ options, translate }: SelectOptionsProps) =>
  options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.labelTextId === undefined ? option.label : translate(option.labelTextId)}
    </option>
  ));
