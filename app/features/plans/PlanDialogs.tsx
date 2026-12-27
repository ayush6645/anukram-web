import type { FormEvent } from "react";
import { Button } from "~/components/common/Button";
import { Dialog } from "~/components/common/Dialog";
import { Field } from "~/components/common/Field";

interface RenameDialogProps {
  title: string;
  onSave: (title: string) => void;
  onClose: () => void;
}

export function RenameDialog({ title, onSave, onClose }: Readonly<RenameDialogProps>) {
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(String(new FormData(event.currentTarget).get("title")));
  }

  return (
    <Dialog title="Rename plan" onClose={onClose}>
      <form onSubmit={save}>
        <Field label="Plan name">
          <input name="title" defaultValue={title} maxLength={120} required />
        </Field>
        <div className="row">
          <Button type="submit">Save name</Button>
          <Button look="plain" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

interface DeleteDialogProps {
  onDelete: () => void;
  onClose: () => void;
}

export function DeleteDialog({ onDelete, onClose }: Readonly<DeleteDialogProps>) {
  return (
    <Dialog title="Delete this plan?" onClose={onClose}>
      <p>Its lessons, notes and quiz results go too. This cannot be undone.</p>
      <div className="row">
        <Button look="bad" onClick={onDelete}>
          Delete plan
        </Button>
        <Button look="plain" autoFocus onClick={onClose}>
          Keep it
        </Button>
      </div>
    </Dialog>
  );
}
