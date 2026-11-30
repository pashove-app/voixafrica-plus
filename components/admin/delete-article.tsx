"use client";

export default function DeleteArticleButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  return (
    <form
      action="/api/admin/articles"
      method="post"
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Supprimer « ${title} » ? Cette action est définitive.`,
        );
        if (!confirmed) event.preventDefault();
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
