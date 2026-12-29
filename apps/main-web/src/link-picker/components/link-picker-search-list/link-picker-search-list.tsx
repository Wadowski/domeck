// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, cssVar } from "@offgrid/ui";
import { LINK_PICKER_ROW_ICON_SIZE } from "../../constants.js";
import { LinkPickerStatus } from "../link-picker-status/link-picker-status.js";
import { LinkPickerRow } from "../link-picker-row/link-picker-row.js";
import { toSearchStatusProps } from "./to-search-status-props.js";
import type { LinkPickerSearchListProps } from "./types.js";

export const LinkPickerSearchList = ({
  search,
  searching,
  iconName,
  iconColorToken,
  textIds,
  linkedIds,
  excludedId,
  linking,
  onChoose,
}: LinkPickerSearchListProps) => {
  const rows = search.hits.filter((hit) => hit.id !== excludedId);
  const statusProps = toSearchStatusProps(search, rows.length, searching, textIds);
  if (statusProps !== null) {
    return <LinkPickerStatus {...statusProps} />;
  }
  return (
    <>
      {rows.map((row) => (
        <LinkPickerRow
          key={row.id}
          id={row.id}
          title={row.title}
          icon={
            <MaterialIcon
              name={iconName}
              size={LINK_PICKER_ROW_ICON_SIZE}
              color={cssVar(iconColorToken)}
            />
          }
          linked={linkedIds.has(row.id)}
          disabled={linking}
          onChoose={() => onChoose(row.id, row.title)}
        />
      ))}
    </>
  );
};
