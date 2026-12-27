// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import type { SelectOptionsProps, Translate } from "../../types.js";

export const SelectOptions = ({ options }: SelectOptionsProps) => {
  const { t } = useTranslation();
  const translate = t as unknown as Translate;

  return options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.labelTextId === undefined ? option.label : translate(option.labelTextId)}
    </option>
  ));
};
