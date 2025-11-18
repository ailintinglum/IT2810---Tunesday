import { useState, type FormEvent } from "react";

/**
 * Props for PlaylistCreateSection component
 * creating: whether the playlist creation form is visible
 * onAdd: callback when a new playlist is added
 * onCancel: callback when creation is cancelled
 * className: optional additional CSS classes for styling
 */
interface PlaylistCreateSectionProps {
  creating: boolean;
  onAdd: (name: string) => void;
  onCancel: () => void;
  className?: string;
  error?: string;
}

/**
 * PlaylistCreateSection component allows users to create a new playlist.
 * It displays a form with an input for the playlist name and buttons to add or cancel.
 *
 * Accessibility:
 * - Aria-labels and titles for input, buttons and form
 *
 * @param creating - whether the creation form should be shown
 * @param onAdd - callback function when a new playlist is added
 * @param onCancel - callback function when creation is cancelled
 * @param className - optional additional CSS classes for styling
 * @returns a form for creating a new playlist when `creating` is true with a Add button and a Cancel button
 *          The Add button triggers the onAdd callback with the entered name
 *          The Cancel button triggers the onCancel callback
 */
export default function PlaylistCreateSection({
  creating,
  onAdd,
  onCancel,
  className = "",
  error,
}: PlaylistCreateSectionProps) {
  const [name, setName] = useState("");

  console.log("PlaylistCreateSection rendered with error:", error);

  if (!creating) return null;

  // Handle form submission to add a new playlist
  function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName("");
  }

  // Render the playlist creation form
  return (
    <div className="mb-2">
      {error && (
        <div className="mb-2 p-2 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-sm font-sans">
          {error}
        </div>
      )}
      <form
        onSubmit={submit}
        className={["flex flex-wrap items-center gap-2", className].join(" ")}
        aria-label="Create new playlist form"
        title="Create new playlist form"
      >
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Input playlist name"
          title="Input playlist name"
          placeholder="Playlist name"
          className="min-w-0 flex-1 bg-[#2E3335] text-[#FFF6DF] placeholder-[#9CA3AF] border-[#FF7C2B] rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-[#FF7C2B]"
        />
        <button
          type="submit"
          className="px-2 py-1 text-xs rounded bg-[#FF7C2B] text-[#121415] font-semibold hover:bg-[#FF9653] transition cursor-pointer"
          aria-label="Add playlist"
          title="Add playlist"
        >
          Add
        </button>
        <button
          type="button"
          onClick={() => {
            setName("");
            onCancel();
          }}
          aria-label="Cancel playlist creation"
          title="Cancel playlist creation"
          className="px-2 py-1 text-xs rounded bg-[#2E3335] text-[#FFF6DF] font-semibold hover:bg-[#3A4042] transition cursor-pointer"
        >
          Cancel
        </button>
      </form>
    </div>
  );
}
