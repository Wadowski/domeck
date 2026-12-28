# 0090. List folders: personal and family, nested, hidden when trashed

- **Status:** Accepted

## Context

A person groups notes into folders, personal or family ([ADR 0053](0053-notes-module.md)). Lists have no folders yet, so a long list of lists is hard to scan on a desktop rail or a phone. Folders for lists should work like the notes folders a person already knows, and they must not change the views that exist today or let a sharee see the owner's folder tree.

Notes differ from what their dialog says when a folder is trashed. The dialog and [ADR 0053](0053-notes-module.md) say the notes are hidden, but the notes module does not hide them: only their cross-entity links are hidden ([ADR 0055](0055-notes-as-linkable-entities.md), [ADR 0056](0056-note-folder-events-for-link-visibility.md)). Notes has no screen to restore a folder; the restore route exists but the web app does not call it. List folders must hide their lists as the dialog says, and a person must be able to restore a folder from a screen.

The lists module keeps its sharing rules: a sharee reads a list through row-level security ([ADR 0066](0066-lists-module-data-model.md), [ADR 0068](0068-lists-sharing-security-definer.md)). A folder is owned like a list, by one person or one family, so a sharee must not read the owner's folder tree to learn which folder a list is in.

## Decision

- We will add the table `lists.folder`. A folder belongs to one owner: a user (`user_id`) or a family (`family_id`), with the generated `owner_id` as on `lists.list`. The scope is `family-or-user`. A folder has an optional parent in the same owner, a name of 1 to 100 characters, and `deleted_at`. The table has no `version` and no events of its own.
- A folder nests up to 5 levels deep. A sibling name is unique per owner, case ignored, among live folders. A composite foreign key `(folder_id, owner_id)` stops a list from entering another owner's folder.
- A list has an optional `folder_id` in the same owner. Moving a list into, between or out of a folder does not change its `version` or `updated_at`, and publishes no event, so it cannot cause a version conflict or reorder the "updated" sort.
- Trashing a folder sets `deleted_at` on that folder only. Its subfolders and every list in them are hidden with it: we will store the hiding on the list as `lists.list.folder_trashed_at`, set on every list whose folder chain holds a trashed folder, and recompute it in the same transaction on trash and restore. Each affected list publishes the existing `list-updated-v1`, with `deletedAt = deletedAt ?? folderTrashedAt`, which the relations projection already treats as hidden. Sharee policies test `folder_trashed_at` on the list row, so a sharee never reads a folder row.
- A hidden list is hidden from owners, family members and sharees alike in every read: lists, counts, search, suggestions (as the current list and as the source of items), shared-with-me, direct reads, items, mentionables, assignees, list shares and the calendar-event load, as `hidden-folder-lists.integration.test.ts` checks for each. Links to a hidden list are hidden by the relations projection, which reads `deletedAt` from `list-updated-v1`. The owner's and members' row-level policies still return hidden rows, because restore needs them; the application filters them. The Trash view still lists them.
- A list restored from the Trash while its folder is hidden is put in no folder. A trashed folder's own lists in Trash stay as they are until the folder is restored.
- We will add a restore screen for list folders in Lists Trash, on desktop and phone, under a "Deleted folders" group. Restoring shows the folder, its subfolders and its lists again, with their shares and links. A subfolder deleted on its own before its parent stays hidden. A sibling name taken meanwhile answers 409 `NAME_TAKEN`, and the person is asked to rename the live folder first.
- A sharee of a list sees no folder of it: `folderId` is null in the API, and no folder appears in the sharee's views.
- Folder views are unchanged: All lists, General, Shopping, Personal, family views and Trash show lists in folders as before. A folder view shows only the lists directly in that folder. Shared with me is unchanged.
- Nothing purges a trashed folder or its hidden lists, as Notes does today. A trashed folder is never permanently deleted. Moving a folder, moving a list or folder between personal and family, drag and drop, and export of folders are out of scope.
- Folder routes decide access in one place: row-level security on `lists.folder`. The folder use cases read and write folders only through the request's RLS-scoped transaction (`loadOwnedFolder` and the folder insert and update), and a folder that RLS does not return answers 404. Only the owner of a personal folder and the members of a family folder can create, rename, trash or restore a folder, or place a list in one. The list routes that place or move a list (`createList`, `moveListToFolder`) decide access in two walls: `resolveListAccess` in the application layer (null means not found), and row-level security second. Folder trash, folder restore, list create, list move and list restore take row locks on the folder rows instead of an advisory lock. Each one first writes (touches) the folder row it depends on and each ancestor of it, in ascending folder id order, so Postgres holds those row locks until the transaction ends. Folder trash and restore lock the folder and its ancestors. List create and list move lock the target folder and its ancestors, and move also locks the list's current folder chain. List restore locks the list's current folder chain. After the lock, each one re-reads the list or folder and checks placement or visibility, then writes. A list whose current folder changes while it waits is locked again until its placement is stable. This keeps a list from entering a folder while the folder is being trashed, and a list restored from the trash from keeping a hidden folder.

### Rejected options

- Copying the notes code as it is. Notes does not hide its notes, and its restore has no screen, so copying it would repeat both gaps.
- Folder events with a relations folder projection, as [ADR 0056](0056-note-folder-events-for-link-visibility.md) does. It needs three folder events, a projection and sharees reading the owner's folder tree. Storing the hiding on the list needs one write per list and no new event type.
- An ancestor walk in every list query. It adds the walk to each read; a stored flag keeps reads flat.
- Letting a sharee see the folder name. The folder belongs to the owner, and the sharee needs only the list.

## Consequences

- Folder trash and restore write one row per list in the affected subtree and publish one `list-updated-v1` for each of them. A large folder costs a larger write on trash and restore.
- A trashed folder is never purged, so the Deleted folders group only grows until a person restores a folder. A purge is a later decision.
- An open edit of a list whose folder was trashed gets 404 at once (the list is hidden); after restore, the first save can return 409 once, because folder trash and restore bump the list version.
- Two equal folder names created at the same moment hit the unique index and answer 500, as they do for notes; this is accepted.
- The `list` response gains a strict `folderId` field, so the web app and the server ship together.
- A missed read path would leak a hidden list. The module tests walk each read as owner, member and sharee.
- Rollback: revert the change. The migration is additive. Code from before this decision ignores `folder_trashed_at`, so hidden lists would reappear to owners and members.
- The lists module README documents the routes, access and the restore screen. Notes is not changed by this decision; its hiding gap stays a separate issue.
