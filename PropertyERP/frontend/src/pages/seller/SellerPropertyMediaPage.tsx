import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  deleteSellerPropertyPhoto,
  getApiErrorMessage,
  getSellerPropertyDetail,
  getSellerPropertyMedia,
  uploadSellerPropertyPhoto,
  type PropertyItem,
  type PropertyMedia,
} from "../../api/sellerPropertyApi";

const API_BASE_URL = "https://localhost:7100";
const MAX_IMAGES = 4;
const MAX_IMAGE_SIZE_MB = 2;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

function getMediaUrl(fileUrl?: string) {
  if (!fileUrl) return "";
  if (fileUrl.startsWith("http")) return fileUrl;
  return `${API_BASE_URL}${fileUrl}`;
}

function formatFileSize(size: number) {
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export default function SellerPropertyMediaPage() {
  const { propertyId } = useParams();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [property, setProperty] = useState<PropertyItem | null>(null);
  const [media, setMedia] = useState<PropertyMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingMediaId, setDeletingMediaId] = useState<string | null>(null);

  const imageMedia = useMemo(() => {
    return media
      .filter((item) => item.mediaType?.toLowerCase() === "image")
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  }, [media]);

  const remainingSlots = Math.max(0, MAX_IMAGES - imageMedia.length);
  const canUploadMore = remainingSlots > 0 && !uploading;

  const loadData = async () => {
    if (!propertyId) return;

    setLoading(true);

    try {
      const propertyResponse = await getSellerPropertyDetail(propertyId);
      setProperty(propertyResponse);

      const mediaResponse = await getSellerPropertyMedia(propertyId);
      setMedia(mediaResponse);
    } catch (error) {
      console.log("Load property media error:", error);
      toast.error(getApiErrorMessage(error).slice(0, 220));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [propertyId]);

  const resetInput = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!propertyId) {
      toast.error("Property id missing.");
      resetInput();
      return;
    }

    const selectedFiles = Array.from(event.target.files || []);

    if (selectedFiles.length === 0) return;

    if (imageMedia.length >= MAX_IMAGES) {
      toast.error(`Maximum ${MAX_IMAGES} images are allowed.`);
      resetInput();
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      toast.error(
        `You can upload only ${remainingSlots} more image${
          remainingSlots === 1 ? "" : "s"
        }.`
      );
      resetInput();
      return;
    }

    const invalidTypeFile = selectedFiles.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    );

    if (invalidTypeFile) {
      toast.error("Only JPG, PNG and WEBP images are allowed. Videos are disabled here.");
      resetInput();
      return;
    }

    const oversizedFile = selectedFiles.find(
      (file) => file.size > MAX_IMAGE_SIZE_BYTES
    );

    if (oversizedFile) {
      toast.error(
        `${oversizedFile.name} is ${formatFileSize(
          oversizedFile.size
        )}. Maximum image size is ${MAX_IMAGE_SIZE_MB}MB.`
      );
      resetInput();
      return;
    }

    setUploading(true);

    try {
      for (let index = 0; index < selectedFiles.length; index += 1) {
        const file = selectedFiles[index];

        const response = await uploadSellerPropertyPhoto(
          propertyId,
          file,
          imageMedia.length === 0 && index === 0,
          imageMedia.length + index + 1
        );

        if (!response.success) {
          throw new Error(response.message || "Upload failed.");
        }
      }

      toast.success(
        `${selectedFiles.length} image${
          selectedFiles.length === 1 ? "" : "s"
        } uploaded successfully.`
      );

      await loadData();
    } catch (error) {
      console.log("Upload media error:", error);
      toast.error(getApiErrorMessage(error).slice(0, 220));
    } finally {
      setUploading(false);
      resetInput();
    }
  };

  const handleDeleteMedia = async (mediaId?: string | null) => {
    if (!mediaId) {
      toast.error("Media id missing.");
      return;
    }

    const confirmDelete = window.confirm("Delete this image?");

    if (!confirmDelete) return;

    setDeletingMediaId(mediaId);

    try {
      const response = await deleteSellerPropertyPhoto(mediaId);

      if (response.success) {
        toast.success("Image deleted.");
        await loadData();
      } else {
        toast.error(response.message || "Could not delete image.");
      }
    } catch (error) {
      console.log("Delete media error:", error);
      toast.error(getApiErrorMessage(error).slice(0, 220));
    } finally {
      setDeletingMediaId(null);
    }
  };

  return (
    <DashboardLayout
      title="Property Images"
      subtitle="Upload and manage listing photos. Maximum 4 images, 2MB each."
    >
      {loading ? (
        <div className="space-y-5">
          <div className="h-24 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />
          <div className="h-72 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />
        </div>
      ) : (
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-500">
                  Property listing
                </p>

                <h2 className="mt-1 truncate text-xl font-semibold text-slate-950">
                  {property?.title || "Property"}
                </h2>

                <p className="mt-1 truncate text-sm text-slate-500">
                  {property?.muhalla}, {property?.city}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  to={`/seller/properties/edit/${propertyId}`}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
                >
                  Edit property
                </Link>

                <Link
                  to="/seller/properties"
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
                >
                  Back to properties
                </Link>
              </div>
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(320px,0.45fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">
                    Upload images
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Upload clear property images. JPG, PNG or WEBP only.
                  </p>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {imageMedia.length}/{MAX_IMAGES} images
                </span>
              </div>

              <label
                className={[
                  "mt-5 flex min-h-[210px] flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center transition",
                  canUploadMore
                    ? "cursor-pointer border-slate-300 bg-slate-50 hover:border-slate-950 hover:bg-white"
                    : "cursor-not-allowed border-slate-200 bg-slate-100 opacity-70",
                ].join(" ")}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-600 shadow-sm ring-1 ring-slate-200">
                  <PhotoIcon />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-950">
                  {uploading
                    ? "Uploading..."
                    : canUploadMore
                    ? "Click to upload property images"
                    : "Image limit reached"}
                </p>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Maximum {MAX_IMAGES} images. Each image must be less than{" "}
                  {MAX_IMAGE_SIZE_MB}MB. Videos are not allowed on this upload page.
                </p>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={!canUploadMore}
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-slate-950">
                Upload rules
              </h3>

              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <RuleRow label="Allowed files" value="JPG, PNG, WEBP" />
                <RuleRow label="Maximum images" value="4 images" />
                <RuleRow label="Maximum size" value="2MB per image" />
                <RuleRow label="Current slots" value={`${remainingSlots} left`} />
              </div>

              {imageMedia.length >= MAX_IMAGES ? (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  You already uploaded 4 images. Delete an old image before uploading a new one.
                </div>
              ) : null}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-950">
                  Uploaded images
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Images shown here are used on public property pages.
                </p>
              </div>

              <span className="text-sm font-medium text-slate-500">
                {imageMedia.length} of {MAX_IMAGES}
              </span>
            </div>

            {imageMedia.length === 0 ? (
              <div className="p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <PhotoIcon />
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-950">
                  No images uploaded
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Upload property images to make this listing look complete.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4">
                {imageMedia.map((item, index) => {
                  const imageUrl = getMediaUrl(item.fileUrl);

                  return (
                    <div
                      key={item.mediaId || `${item.fileUrl}-${index}`}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                    >
                      <div className="relative aspect-[4/3] bg-slate-100">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={property?.title || "Property image"}
                            className="h-full w-full object-cover"
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm text-slate-500">
                            Image not available
                          </div>
                        )}

                        {item.isPrimary ? (
                          <span className="absolute left-3 top-3 rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold text-white">
                            Primary
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center justify-between gap-3 p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-950">
                            Image {index + 1}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            Sort order {item.sortOrder || index + 1}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={deletingMediaId === item.mediaId}
                          onClick={() => handleDeleteMedia(item.mediaId)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingMediaId === item.mediaId ? "Deleting" : "Delete"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

function RuleRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-semibold text-slate-950">{value}</span>
    </div>
  );
}

function PhotoIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m4 16 4.5-4.5a2 2 0 0 1 2.8 0L16 16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="m14 14 1.5-1.5a2 2 0 0 1 2.8 0L21 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M15 9h.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}