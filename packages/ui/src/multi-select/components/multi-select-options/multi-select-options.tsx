// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox } from "../../../checkbox/checkbox.js";
import { multiSelectAdornmentStyle } from "../../styles.js";
import type { MultiSelectOptionsProps } from "../../types.js";

export const MultiSelectOptions = ({
  options,
  selected,
  onToggle,
  testId,
}: MultiSelectOptionsProps) =>
  options.map((option) => (
    <Checkbox
      key={option.value}
      label={
        <>
          {option.adornment !== undefined && (
            <span aria-hidden="true" style={multiSelectAdornmentStyle}>
              {option.adornment}
            </span>
          )}
          {option.label}
        </>
      }
      labelClassName="og-checkbox-label og-multi-select-option"
      checked={selected.has(option.value)}
      onChange={(event) => onToggle(option.value, event.target.checked)}
      data-testid={`${testId}-${option.value}`}
    />
  ));
