// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LinkedItems } from "@offgrid/ui";
import {
  NOTE_LINKS_HEADING_ID,
  NOTE_LINKS_SECTION_ID,
} from "../../../../../../notes/links/constants.js";
import { RemoveLinkConfirmation } from "../../../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import { NoteLinkAdd } from "./components/note-link-add/note-link-add.js";
import { noteLinksSectionStyle } from "./styles.js";
import type { NoteLinksSectionProps } from "./types.js";

export const NoteLinksSection = (props: NoteLinksSectionProps) => {
  const { status, items, retry } = props;
  return (
    <section
      id={NOTE_LINKS_SECTION_ID}
      data-testid="note-links-section"
      style={noteLinksSectionStyle}
      aria-labelledby={NOTE_LINKS_HEADING_ID}
    >
      <LinkedItems
        status={status}
        items={items}
        mode={props.mode}
        testIdPrefix="note-links"
        heading={{ id: NOTE_LINKS_HEADING_ID, textId: "notes.links.heading", focusable: true }}
        emptyTextId="notes.links.empty"
        failedTextId="notes.links.loadFailed"
        retryTextId="notes.links.retry"
        onRetry={retry}
        addAction={props.mode === "edit" ? <NoteLinkAdd {...props.linkAction} /> : undefined}
      />
      {props.mode === "edit" && props.removeTarget !== null && (
        <RemoveLinkConfirmation
          target={props.removeTarget}
          familyId={props.familyId}
          onCancel={props.cancelRemove}
          onRemoved={props.onRemoved}
        />
      )}
    </section>
  );
};
