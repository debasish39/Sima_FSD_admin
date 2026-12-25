
import { useEffect, useState } from "react";
import {
  Plus, Pencil, Trash2, X, Tv, Save, ExternalLink
} from "lucide-react";
import toast from "react-hot-toast";
import adminApi from "../api/adminApi";
import ImageUploader from "../components/ImageUploader";

const initialForm = {
  title: "",
  channel: "",
  role: "",
  year: "",
  video: "",
  thumbnail: "",
  order: 0,
  isPublished: true,
};

export default function Serials() {
  const [serials, setSerials] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSerials = async () => {
    try {
      setLoading(true);
      const response = await adminApi.get("/serials/admin");
      setSerials(response.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load serials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSerials();
  }, []);

  const updateField = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "order"
            ? Number(value)
            : value,
    }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setIsModalOpen(true);
  };

  const openEditModal = (serial) => {
    setEditingId(serial._id);
    setForm({
      title: serial.title || "",
      channel: serial.channel || "",
      role: serial.role || "",
      year: serial.year || "",
      video: serial.video || "",
      thumbnail: serial.thumbnail || "",
      order: serial.order ?? 0,
      isPublished: serial.isPublished ?? true,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error("Please enter the serial title");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await adminApi.put(`/serials/${editingId}`, form);
        toast.success("Serial updated successfully");
      } else {
        await adminApi.post("/serials", form);
        toast.success("Serial added successfully");
      }

      closeModal();
      await fetchSerials();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save serial");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this serial?")) {
      return;
    }

    try {
      await adminApi.delete(`/serials/${id}`);
      setSerials((prev) => prev.filter((item) => item._id !== id));
      toast.success("Serial deleted successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete serial");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Serial Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage television serials and acting roles.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} /> Add Serial
        </button>
      </div>

      {/* Serial list */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="mb-5 flex items-center gap-2">
          <Tv size={20} className="text-indigo-600" />
          <h2 className="font-semibold text-gray-800">
            All Serials ({serials.length})
          </h2>
        </div>

        {loading ? (
          <p className="py-12 text-center text-gray-500">
            Loading serials...
          </p>
        ) : serials.length === 0 ? (
          <div className="py-16 text-center">
            <Tv size={42} className="mx-auto mb-3 text-gray-300" />
            <p className="text-gray-500">No serials added yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {serials.map((serial) => (
              <div
                key={serial._id}
                className="overflow-hidden rounded-xl border border-gray-200"
              >
                <div className="relative aspect-video bg-gray-100">
                  {serial.thumbnail ? (
                    <img
                      src={serial.thumbnail}
                      alt={serial.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Tv size={40} className="text-gray-300" />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      serial.isPublished
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {serial.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="space-y-3 p-4">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {serial.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {serial.channel || "Channel not specified"}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      Role: {serial.role || "Not specified"}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Year: {serial.year || "Not specified"} · Order:{" "}
                      {serial.order ?? 0}
                    </p>
                  </div>

                  {serial.video && (
                    <a
                      href={serial.video}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                    >
                      Watch video <ExternalLink size={13} />
                    </a>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(serial)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-50 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                    >
                      <Pencil size={15} /> Edit
                    </button>

                    <button
                      onClick={() => handleDelete(serial._id)}
                      aria-label="Delete serial"
                      className="flex items-center justify-center rounded-lg bg-red-50 px-3 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingId ? "Edit Serial" : "Add Serial"}
              </h2>

              <button
                onClick={closeModal}
                aria-label="Close"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <ImageUploader
                value={form.thumbnail}
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, thumbnail: url }))
                }
                label="Serial Thumbnail"
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Serial Title *
                </label>
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  required
                  placeholder="Enter serial title"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Channel
                </label>
                <input
                  name="channel"
                  value={form.channel}
                  onChange={updateField}
                  placeholder="e.g. Tarang TV"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Acting Role
                </label>
                <input
                  name="role"
                  value={form.role}
                  onChange={updateField}
                  placeholder="Enter role name"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Year
                </label>
                <input
                  name="year"
                  value={form.year}
                  onChange={updateField}
                  placeholder="e.g. 2024–2025"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Video URL
                </label>
                <input
                  name="video"
                  type="url"
                  value={form.video}
                  onChange={updateField}
                  placeholder="https://youtube.com/..."
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Display Order
                </label>
                <input
                  name="order"
                  type="number"
                  value={form.order}
                  onChange={updateField}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={updateField}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span className="text-sm font-medium text-gray-700">
                  Publish this serial on the website
                </span>
              </label>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Serial"
                      : "Add Serial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
