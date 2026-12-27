// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { Button } from "../../../button/button.js";
import {
  LINKED_ITEM_ICON_SIZE,
  LINKED_ITEM_TONE_COLORS,
  LINKED_ITEM_TONE_ICONS,
  LINKED_ITEM_TYPE_TEXT_IDS,
} from "../../../constants.js";
import { cssVar } from "../../../css-var.js";
import { activatableProps } from "../../../files/activatable-props.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { VisuallyHidden } from "../../../visually-hidden/visually-hidden.js";
import { toLinkedItemTone } from "../../to-linked-item-tone.js";
import {
  linkedItemMainStyle,
  linkedItemRowStyle,
  linkedItemSubtitleStyle,
  linkedItemTitleStyle,
} from "./styles.js";
import type { LinkedItemRowProps } from "./types.js";

export const LinkedItemRow = ({ item, mode, onRemoveRequest }: LinkedItemRowProps) => {
  const { t } = useTranslation();
  const { id, entityType, isFolder, title, subtitle, onActivate, onRemove } = item;
  const tone = toLinkedItemTone(entityType, isFolder);
  const typeTextId = LINKED_ITEM_TYPE_TEXT_IDS[tone];
  const labelValues = { title, type: t(typeTextId) };
  const isActivatable = onActivate !== undefined;

  return (
    <div
      style={linkedItemRowStyle}
      data-testid="entity-link-row"
      data-tone={tone}
      className="og-linked-item og-linked-item-line"
    >
      <div
        style={linkedItemMainStyle(isActivatable)}
        data-testid="entity-link-main"
        aria-label={isActivatable ? t("entityLinks.rowLabel", labelValues) : undefined}
        {...activatableProps(onActivate)}
      >
        <MaterialIcon
          name={LINKED_ITEM_TONE_ICONS[tone]}
          size={LINKED_ITEM_ICON_SIZE}
          color={LINKED_ITEM_TONE_COLORS[tone]}
        />
        {isActivatable ? null : (
          <VisuallyHidden>
            <Text variant="caption" textId={typeTextId} />
          </VisuallyHidden>
        )}
        <Text
          variant="body"
          value={title}
          title={title}
          style={linkedItemTitleStyle}
          data-testid="entity-link-title"
        />
        {subtitle === undefined ? null : (
          <Text
            variant="caption"
            value={subtitle}
            style={linkedItemSubtitleStyle}
            data-testid="entity-link-subtitle"
          />
        )}
      </div>
      {mode === "edit" && onRemove !== undefined ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-row"
          aria-label={t("entityLinks.remove.buttonLabel", labelValues)}
          data-testid="entity-link-remove"
          onClick={() => {
            onRemoveRequest?.(id);
            onRemove();
          }}
        >
          <MaterialIcon
            name="close"
            size={LINKED_ITEM_ICON_SIZE}
            color={cssVar("linked-item-action-color")}
          />
        </Button>
      ) : null}
    </div>
  );
};
