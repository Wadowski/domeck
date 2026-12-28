// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { SelectFieldFrame } from "./components/select-field-frame/select-field-frame.js";
import { SelectOptions } from "./components/select-options/select-options.js";
import { selectAccentStyle, selectFieldDecoratedStyle, selectStyle } from "./styles.js";
import type { SelectProps, Translate } from "./types.js";

const selectElementStyle = (
  variant: SelectProps["variant"],
  accent: SelectProps["accent"],
  swatch: string | undefined,
  tint: string | undefined,
) => {
  if (variant === "field") {
    return swatch === undefined ? undefined : selectFieldDecoratedStyle(swatch, tint);
  }
  return { ...selectStyle, ...selectAccentStyle(accent) };
};

export const Select = ({
  options,
  optionGroups,
  accent,
  variant = "default",
  labelTextId,
  labelValues,
  swatch,
  tint,
  ...rest
}: SelectProps) => {
  const { t } = useTranslation();
  const translate = t as unknown as Translate;

  const selectElement = (
    <select
      aria-label={labelTextId === undefined ? undefined : translate(labelTextId, labelValues)}
      className={variant === "field" ? "og-focusable og-select-field" : "og-focusable"}
      style={selectElementStyle(variant, accent, swatch, tint)}
      {...rest}
    >
      {optionGroups === undefined ? (
        <SelectOptions options={options} translate={translate} />
      ) : (
        optionGroups.map((group) => (
          <optgroup key={group.key} label={group.label}>
            <SelectOptions options={group.options} translate={translate} />
          </optgroup>
        ))
      )}
    </select>
  );

  return variant === "field" && swatch !== undefined ? (
    <SelectFieldFrame swatch={swatch}>{selectElement}</SelectFieldFrame>
  ) : (
    selectElement
  );
};
