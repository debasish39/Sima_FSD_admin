
import { useEffect, useRef, useState } from "react";
import {
  Save,
  User,
  RefreshCw,
  Camera,
  ImagePlus,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import adminApi from "../api/adminApi";

const initialForm = {
  name: "",
  profession: "",
  description: "",
  email: "",
  phone: "",
  profileImage: "",
  actingSince: "",
};

export default function Profile() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const galleryInput = useRef(null);
  const cameraInput = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await adminApi.get("/profile");

      const profile =
        response.data.data ||
        response.data.profile ||
        response.data ||
        {};

      setForm({
        ...initialForm,
        ...profile,
        actingSince: profile?.actingSince ?? "",
      });
    } catch (error) {
      console.error("Profile loading error:", error);
      toast.error("Unable to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Upload image to Cloudinary
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be below 5 MB");
      e.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      const response = await adminApi.post("/upload", formData);

      if (!response.data.success || !response.data.imageUrl) {
        throw new Error("Image upload failed");
      }

      setForm((prev) => ({
        ...prev,
        profileImage: response.data.imageUrl,
      }));

      toast.success("Profile image uploaded successfully!");
    } catch (error) {
      console.error(
        "Image upload error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message || "Image upload failed"
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = () => {
    setForm((prev) => ({
      ...prev,
      profileImage: "",
    }));
  };

  // Save profile to MongoDB
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await adminApi.put("/profile", form);

      const updatedProfile =
        response.data.data ||
        response.data.profile ||
        response.data;

      setForm((prev) => ({
        ...prev,
        ...updatedProfile,
      }));

      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error(
        "Profile update error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { name: "name", label: "Full Name", type: "text" },
    { name: "profession", label: "Profession", type: "text" },
    { name: "email", label: "Email Address", type: "email" },
    { name: "phone", label: "Phone Number", type: "text" },
    { name: "actingSince", label: "Acting Since", type: "text" },
  ];

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <RefreshCw
            className="mx-auto mb-3 animate-spin text-blue-600"
            size={28}
          />
          <p className="text-sm text-gray-500">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-5 md:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Profile Management
          </h1>
          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Manage actor information and profile photo.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProfile}
          disabled={uploading || saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 sm:w-auto sm:py-2.5"
        >
          <RefreshCw size={16} />
          Reload
        </button>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="max-w-4xl space-y-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:space-y-7 sm:p-6 md:p-8"
      >
        {/* Personal Information Header */}
        <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
          <div className="shrink-0 rounded-xl bg-blue-100 p-2.5 text-blue-600 sm:p-3">
            <User size={22} />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
              Personal Information
            </h2>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Information displayed on the public portfolio.
            </p>
          </div>
        </div>

        {/* Profile Image Upload */}
        <div>
          <label className="mb-4 block text-sm font-semibold text-gray-800">
            Profile Photo
          </label>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Image Preview */}
            <div className="relative mx-auto h-36 w-36 shrink-0 sm:mx-0">
              {form.profileImage ? (
                <img
                  src={form.profileImage}
                  alt="Profile preview"
                  className="h-36 w-36 rounded-2xl border border-gray-200 bg-gray-50 object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50">
                  <User size={48} className="text-gray-300" />
                </div>
              )}

              {form.profileImage && (
                <button
                  type="button"
                  onClick={removeImage}
                  disabled={uploading}
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-2 text-white shadow transition hover:bg-red-600 disabled:opacity-50"
                  title="Remove image"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Upload Buttons */}
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
                <button
                  type="button"
                  onClick={() => cameraInput.current?.click()}
                  disabled={uploading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50 sm:px-4"
                >
                  <Camera size={17} />
                  Camera
                </button>

                <button
                  type="button"
                  onClick={() => galleryInput.current?.click()}
                  disabled={uploading}
                  className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 sm:px-4"
                >
                  <ImagePlus size={17} />
                  Gallery
                </button>
              </div>

              {uploading ? (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <RefreshCw
                    size={16}
                    className="animate-spin"
                  />
                  Uploading image to Cloudinary...
                </div>
              ) : (
                <p className="text-center text-xs text-gray-500 sm:text-left">
                  JPG, PNG, WEBP. Maximum file size 5 MB.
                </p>
              )}

              {/* Camera Input */}
              <input
                ref={cameraInput}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageUpload}
                className="hidden"
              />

              {/* Gallery Input */}
              <input
                ref={galleryInput}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* Personal Details */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-800">
            Basic Details
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  type={field.type}
                  name={field.name}
                  value={form[field.name] ?? ""}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Description
          </label>

          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            className={inputClass}
            placeholder="Enter actor description..."
          />
        </div>

        {/* Save Button */}
        <div className="border-t border-gray-100 pt-5">
          <button
            type="submit"
            disabled={saving || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto sm:w-auto"
          >
            {saving ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving
              ? "Saving..."
              : uploading
                ? "Uploading..."
                : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
