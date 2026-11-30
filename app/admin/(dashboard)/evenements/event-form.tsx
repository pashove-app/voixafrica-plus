import RichTextEditor from "@/components/admin/rich-text-editor";

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]";

const CATEGORIES = ["Musique", "Sport", "Culture", "Business", "Tech", "Événement"];

export interface AdminEvent {
  id: string;
  slug: string;
  title: string;
  city: string;
  country: string;
  date: string;
  category: string;
  description: string;
  imageUrl: string;
}

export default function EventForm({ event }: { event?: AdminEvent }) {
  const isEdit = Boolean(event);

  return (
    <form
      action="/api/admin/events"
      method="post"
      className="mt-8 space-y-5 rounded-2xl border border-gray-800 bg-[#111112] p-6 md:p-8"
    >
      <input type="hidden" name="action" value={isEdit ? "update" : "create"} />
      {event && <input type="hidden" name="id" value={event.id} />}

      <div className="grid gap-5 md:grid-cols-[1fr_200px]">
        <div>
          <label htmlFor="event-title" className="mb-1 block text-sm text-gray-300">
            Titre <span className="text-[#E84818]">*</span>
          </label>
          <input id="event-title" name="title" required maxLength={200} defaultValue={event?.title} className={INPUT} />
        </div>
        <div>
          <label htmlFor="event-slug" className="mb-1 block text-sm text-gray-300">
            Slug
          </label>
          <input id="event-slug" name="slug" maxLength={90} defaultValue={event?.slug} placeholder="généré depuis le titre" className={INPUT} />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-4">
        <div>
          <label htmlFor="event-city" className="mb-1 block text-sm text-gray-300">
            Ville <span className="text-[#E84818]">*</span>
          </label>
          <input id="event-city" name="city" required maxLength={80} defaultValue={event?.city} className={INPUT} />
        </div>
        <div>
          <label htmlFor="event-country" className="mb-1 block text-sm text-gray-300">
            Pays <span className="text-[#E84818]">*</span>
          </label>
          <input id="event-country" name="country" required maxLength={80} defaultValue={event?.country} className={INPUT} />
        </div>
        <div>
          <label htmlFor="event-date" className="mb-1 block text-sm text-gray-300">
            Date affichée <span className="text-[#E84818]">*</span>
          </label>
          <input id="event-date" name="date" required maxLength={60} defaultValue={event?.date} placeholder="12 mars 2026" className={INPUT} />
        </div>
        <div>
          <label htmlFor="event-category" className="mb-1 block text-sm text-gray-300">
            Catégorie
          </label>
          <select id="event-category" name="category" defaultValue={event?.category ?? CATEGORIES[0]} className={INPUT}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <p className="mb-1 block text-sm text-gray-300">
          Description <span className="text-[#E84818]">*</span>
        </p>
        <RichTextEditor
          name="description"
          defaultValue={event?.description ?? ""}
          placeholder="Présentez l'événement, le programme et les informations pratiques…"
          ariaLabel="Description de l'événement"
        />
      </div>

      <div>
        <label htmlFor="event-image" className="mb-1 block text-sm text-gray-300">
          Image (URL) <span className="text-[#E84818]">*</span>
        </label>
        <input id="event-image" name="imageUrl" type="url" required defaultValue={event?.imageUrl} placeholder="https://…" className={INPUT} />
      </div>

      <button type="submit" className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white hover:bg-[#C93B12]">
        {isEdit ? "Enregistrer les modifications" : "Créer l'événement"}
      </button>
    </form>
  );
}
