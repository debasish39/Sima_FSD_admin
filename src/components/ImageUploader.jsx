
import { useRef, useState } from "react";
import { Camera, ImagePlus, X, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import adminApi from "../api/adminApi";

export default function ImageUploader({
  value,
  onChange,
  label = "Upload Image",
}) {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be below 5 MB");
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

      onChange(response.data.imageUrl);
      toast.success("Image uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error.response?.data || error);
      toast.error(
        error.response?.data?.message || "Image upload failed"
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <label className="mb-3 block text-sm font-semibold text-gray-700">
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-5">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-gray-50">
          {value ? (
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus size={36} className="text-gray-300" />
          )}

          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              disabled={uploading}
              className="absolute right-1 top-1 rounded-full bg-red-500 p-1.5 text-white"
              title="Remove image"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Camera size={17} />
            Camera
          </button>

          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 rounded-lg border px-4 py-3 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <ImagePlus size={17} />
            Photo Gallery
          </button>

          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleUpload}
            className="hidden"
          />

          <input
            ref={galleryRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />

          {uploading && (
            <p className="flex w-full items-center gap-2 text-sm text-blue-600">
              <RefreshCw size={15} className="animate-spin" />
              Uploading to Cloudinary...
            </p>
          )}
        </div>
      </div>

      <p className="mt-2 text-xs text-gray-400">
        JPG, PNG or WEBP · Maximum 5 MB
      </p>
    </div>
  );
}
