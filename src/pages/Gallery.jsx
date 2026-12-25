
import { useEffect, useState } from "react";
import {
  Plus, Pencil, Trash2, X, Image as ImageIcon, Save,
  RefreshCw, Upload, Images, Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import adminApi from "../api/adminApi";
import ImageUploader from "../components/ImageUploader";

const initialForm = {
  image: "",
  title: "",
  caption: "",
  order: 0,
  isPublished: true,
};

const fieldClass =
  "w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

const MAX_IMAGE_SIZE = 15 * 1024 * 1024;

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Multiple upload states
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const response = await adminApi.get("/gallery/admin");
      setImages(response.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load gallery");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape" && !saving && !bulkUploading) {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isModalOpen, saving, bulkUploading]);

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
    setSelectedFiles([]);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setSelectedFiles([]);

    setForm({
      image: item.image || "",
      title: item.title || "",
      caption: item.caption || "",
      order: item.order ?? 0,
      isPublished: item.isPublished ?? true,
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving || bulkUploading) return;

    setIsModalOpen(false);
    setEditingId(null);
    setForm(initialForm);
    setSelectedFiles([]);
  };

  // Select multiple photos
  const handleMultipleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const validFiles = [];
    let rejected = 0;

    files.forEach((file) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        rejected++;
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        rejected++;
        return;
      }

      validFiles.push(file);
    });

    if (rejected > 0) {
      toast.error(`${rejected} file(s) rejected. Use JPG, PNG or WebP below 15 MB.`);
    }

    setSelectedFiles((prev) => {
      const combined = [...prev, ...validFiles];
      const unique = combined.filter(
        (file, index, arr) =>
          arr.findIndex(
            (item) =>
              item.name === file.name &&
              item.size === file.size &&
              item.lastModified === file.lastModified
          ) === index
      );

      return unique;
    });

    e.target.value = "";
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Upload each photo and create its own gallery entry
  const handleBulkUpload = async () => {
    if (!selectedFiles.length) {
      toast.error("Please select at least one photo");
      return;
    }

    try {
      setBulkUploading(true);
      setUploadProgress(0);

      let successful = 0;
      let failed = 0;

      for (let i = 0; i < selectedFiles.length; i++) {
        try {
          const file = selectedFiles[i];

          const formData = new FormData();
          formData.append("image", file);

          const uploadResponse = await adminApi.post("/upload", formData);

          if (!uploadResponse.data.success || !uploadResponse.data.imageUrl) {
            throw new Error("Image upload failed");
          }

          await adminApi.post("/gallery", {
            image: uploadResponse.data.imageUrl,
            title: form.title.trim(),
            caption: form.caption.trim(),
            order: Number(form.order) + i,
            isPublished: form.isPublished,
          });

          successful++;
        } catch (error) {
          failed++;
          console.error(
            `Upload failed for ${selectedFiles[i].name}:`,
            error.response?.data || error
          );
        }

        setUploadProgress(Math.round(((i + 1) / selectedFiles.length) * 100));
      }

      if (successful > 0) {
        toast.success(`${successful} photo(s) added successfully`);
      }

      if (failed > 0) {
        toast.error(`${failed} photo(s) failed to upload`);
      }

      if (successful > 0) {
        setIsModalOpen(false);
        setSelectedFiles([]);
        setForm(initialForm);
        setEditingId(null);
        await fetchGallery();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Bulk upload failed");
    } finally {
      setBulkUploading(false);
      setUploadProgress(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Multiple photo creation
    if (!editingId && selectedFiles.length > 0) {
      await handleBulkUpload();
      return;
    }

    if (!form.image) {
      toast.error("Please upload a gallery image");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await adminApi.put(`/gallery/${editingId}`, form);
        toast.success("Gallery image updated");
      } else {
        await adminApi.post("/gallery", form);
        toast.success("Gallery image added");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchGallery();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save image");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this image?")) return;

    try {
      await adminApi.delete(`/gallery/${id}`);
      setImages((prev) => prev.filter((item) => item._id !== id));
      toast.success("Gallery image deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete image");
    }
  };

  const publishedCount = images.filter((item) => item.isPublished).length;
  const draftCount = images.length - publishedCount;

  return (
    <div className="min-w-0 space-y-5 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600 sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-indigo-600" />
            Portfolio Content
          </div>

          <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            Gallery Management
          </h1>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Add, edit and manage your portfolio photos.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Photos
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <SummaryCard label="Total Photos" value={images.length} color="text-gray-900" />
        <SummaryCard label="Published" value={publishedCount} color="text-emerald-600" />
        <SummaryCard label="Drafts" value={draftCount} color="text-amber-600" />
      </div>

      {/* Gallery */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-3 py-4 sm:px-5 sm:py-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ImageIcon size={20} />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
                Gallery Photos
              </h2>
              <p className="text-[11px] text-gray-400 sm:text-xs">
                {images.length} photos available
              </p>
            </div>
          </div>

          <button
            onClick={fetchGallery}
            disabled={loading}
            title="Refresh"
            aria-label="Refresh gallery"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:bg-gray-50 hover:text-indigo-600 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:gap-5 sm:p-5 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="overflow-hidden rounded-xl border border-gray-100">
                <div className="aspect-[4/3] animate-pulse bg-gray-100" />
                <div className="space-y-2 p-3">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-gray-100" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="px-4 py-14 text-center sm:py-16">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
              <ImageIcon size={30} />
            </div>

            <h3 className="font-semibold text-gray-800">No gallery photos yet</h3>
            <p className="mt-1 text-sm text-gray-400">
              Upload your first portfolio photo.
            </p>

            <button
              onClick={openAddModal}
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus size={16} />
              Add Photo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:gap-5 sm:p-5 lg:grid-cols-4">
            {images.map((item) => (
              <div
                key={item._id}
                className="group min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-lg sm:rounded-2xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                  <img
                    src={item.image}
                    alt={item.title || "Gallery photo"}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span
                    className={`absolute right-2 top-2 rounded-full px-2 py-1 text-[9px] font-semibold shadow-sm sm:right-3 sm:top-3 sm:px-3 sm:text-xs ${
                      item.isPublished
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {item.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="space-y-3 p-2.5 sm:p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-semibold text-gray-800 sm:text-sm">
                      {item.title || "Untitled"}
                    </h3>

                    <p className="mt-1 line-clamp-2 min-h-8 break-words text-[10px] leading-relaxed text-gray-500 sm:text-xs">
                      {item.caption || "No caption"}
                    </p>

                    <p className="mt-2 text-[9px] text-gray-400 sm:text-[11px]">
                      Order: {item.order ?? 0}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(item)}
                      className="flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-50 py-2 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100 sm:text-sm"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(item._id)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                      aria-label="Delete image"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="flex max-h-[94dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-white/50 bg-white shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                  Portfolio Editor
                </p>

                <h2 className="mt-1 text-lg font-bold text-gray-900 sm:text-xl">
                  {editingId ? "Edit Gallery Photo" : "Add Gallery Photos"}
                </h2>
              </div>

              <button
                onClick={closeModal}
                disabled={saving || bulkUploading}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-gray-200 disabled:opacity-50"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6"
            >
              {/* Multiple photo picker for new records */}
              {!editingId && (
                <div className="space-y-3">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 px-4 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleMultipleFiles}
                      disabled={bulkUploading}
                      className="hidden"
                    />

                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                      <Images size={24} />
                    </div>

                    <span className="text-sm font-bold text-gray-800">
                      Select Multiple Photos
                    </span>

                    <span className="mt-1 text-xs text-gray-500">
                      JPG, PNG or WebP · Up to 15 MB per photo
                    </span>
                  </label>

                  {selectedFiles.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-gray-800">
                          {selectedFiles.length} photos selected
                        </p>

                        <button
                          type="button"
                          disabled={bulkUploading}
                          onClick={() => setSelectedFiles([])}
                          className="text-xs font-semibold text-red-500 hover:text-red-700"
                        >
                          Clear all
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                        {selectedFiles.map((file, index) => (
                          <div key={`${file.name}-${file.lastModified}`} className="relative">
                            <img
                              src={URL.createObjectURL(file)}
                              alt={file.name}
                              className="aspect-square w-full rounded-xl border border-gray-200 object-cover"
                            />

                            {!bulkUploading && (
                              <button
                                type="button"
                                onClick={() => removeSelectedFile(index)}
                                className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow-md"
                                aria-label="Remove photo"
                              >
                                <X size={14} />
                              </button>
                            )}

                            <p className="mt-1 truncate text-[10px] text-gray-500">
                              {file.name}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Existing single uploader for editing */}
              {editingId && (
                <ImageUploader
                  value={form.image}
                  onChange={(url) =>
                    setForm((prev) => ({ ...prev, image: url }))
                  }
                  label="Gallery Photo"
                />
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Photo Title
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  placeholder="Enter photo title"
                  className={fieldClass}
                />
                {!editingId && (
                  <p className="mt-1 text-xs text-gray-400">
                    This title will be used for all selected photos.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Caption
                </label>

                <textarea
                  name="caption"
                  value={form.caption}
                  onChange={updateField}
                  rows={3}
                  placeholder="Enter photo caption"
                  className={`${fieldClass} resize-y`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Starting Display Order
                </label>

                <input
                  type="number"
                  name="order"
                  min="0"
                  value={form.order}
                  onChange={updateField}
                  className={fieldClass}
                />

                <p className="mt-2 text-xs text-gray-400">
                  Each next photo gets the next order number.
                </p>
              </div>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 sm:p-4 ${
                  form.isPublished
                    ? "border-emerald-100 bg-emerald-50/60"
                    : "border-amber-100 bg-amber-50/60"
                }`}
              >
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={updateField}
                  className="h-5 w-5 shrink-0 accent-indigo-600"
                />

                <span className="min-w-0 text-sm font-medium text-gray-700">
                  Publish photos on the website
                  <span className="mt-0.5 block text-xs font-normal text-gray-500">
                    {form.isPublished
                      ? "Visible to public visitors"
                      : "Hidden from public visitors"}
                  </span>
                </span>
              </label>

              {bulkUploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-indigo-700">
                    <span>Uploading photos...</span>
                    <span>{uploadProgress}%</span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-indigo-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving || bulkUploading}
                  className="min-h-11 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || bulkUploading}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving || bulkUploading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : selectedFiles.length > 0 ? (
                    <Upload size={17} />
                  ) : (
                    <Save size={17} />
                  )}

                  {bulkUploading
                    ? `Uploading ${uploadProgress}%`
                    : saving
                      ? "Saving..."
                      : editingId
                        ? "Update Photo"
                        : selectedFiles.length > 0
                          ? `Upload ${selectedFiles.length} Photos`
                          : "Add Photo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:rounded-2xl sm:p-5">
      <p className="truncate text-[10px] font-medium text-gray-500 sm:text-sm">
        {label}
      </p>
      <h3 className={`mt-1.5 text-xl font-bold sm:mt-2 sm:text-3xl ${color}`}>
        {value}
      </h3>
    </div>
  );
}
