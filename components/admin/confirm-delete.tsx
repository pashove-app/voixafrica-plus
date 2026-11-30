"use client";

export default function ConfirmDeleteButton({
  action,
  id,
  message,
}: {
  action: string;
  id: string;
  message: string;
}) {
  return (
    <form
      action={action}
      method="post"
      onSubmit={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        name="action"
        value="delete"
        className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium text-gray-400 transition-colors hover:border-[#E84818] hover:text-[#E84818]"
      >
        Supprimer
      </button>
    </form>
  );
}
