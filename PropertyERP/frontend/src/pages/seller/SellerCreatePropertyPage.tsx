import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import PropertyMap, { type PropertyMapPoint } from "../../components/PropertyMap";
import {
  createSellerProperty,
  getApiErrorMessage,
  uploadSellerPropertyPhoto,
  type CreateSellerPropertyRequest,
} from "../../api/sellerPropertyApi";
import {
  geocodeRabwahPropertyLocation,
  getMuhallaCoordinates,
  RABWAH_CENTER,
  searchRabwahMuhallas,
} from "../../utils/rabwahLocations";

const listingTypes = ["sale", "rent"];
const propertyTypes = ["house", "flat", "plot", "shop", "office", "farmhouse"];
const areaUnits = ["marla", "kanal", "sqft", "sqm"];

const roomDetailPropertyTypes = ["house", "flat", "office", "farmhouse"];

const MAX_IMAGES = 4;
const MAX_IMAGE_SIZE_MB = 2;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

type PropertyFeatureKey =
  | "bedrooms"
  | "washrooms"
  | "kitchens"
  | "lounges"
  | "garages"
  | "floors";

type CreatePropertyFormState = CreateSellerPropertyRequest & {
  bedrooms: number;
  washrooms: number;
  kitchens: number;
  lounges: number;
  garages: number;
  floors: number;
};

export default function SellerCreatePropertyPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CreatePropertyFormState>({
    listingType: "sale",
    propertyType: "house",
    title: "",
    description: "",
    muhalla: "",
    city: "Rabwah",
    addressText: "",
    latitude: RABWAH_CENTER.latitude,
    longitude: RABWAH_CENTER.longitude,
    price: null,
    hidePrice: false,
    areaValue: 1,
    areaUnit: "marla",
    whatsappNumber: "",
    phoneNumber: "",
    bedrooms: 0,
    washrooms: 0,
    kitchens: 0,
    lounges: 0,
    garages: 0,
    floors: 0,
  });

  const [photos, setPhotos] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [findingLocation, setFindingLocation] = useState(false);
  const [muhallaFocused, setMuhallaFocused] = useState(false);
  const [locationMessage, setLocationMessage] = useState(
    "Type muhalla name. Matching suggestions will appear below the field."
  );

  const showRoomDetails = roomDetailPropertyTypes.includes(
    formData.propertyType
  );

  const suggestedMuhallas = useMemo(() => {
    if (!formData.muhalla.trim()) return [];
    return searchRabwahMuhallas(formData.muhalla).map((item) => item.name);
  }, [formData.muhalla]);

  const addressSuggestions = useMemo(() => {
    const muhalla = formData.muhalla || "Rabwah";

    return [
      `${muhalla}, Rabwah`,
      `Near main road, ${muhalla}, Rabwah`,
      `Near market, ${muhalla}, Rabwah`,
      `Near mosque, ${muhalla}, Rabwah`,
      `Near school, ${muhalla}, Rabwah`,
      `Street No. 1, ${muhalla}, Rabwah`,
      `House No., Street, ${muhalla}, Rabwah`,
    ];
  }, [formData.muhalla]);

  const mapPoints = useMemo<PropertyMapPoint[]>(() => {
    return [
      {
        id: "new-property",
        title: formData.title || "New property location",
        city: formData.city || "Rabwah",
        muhalla: formData.muhalla || "Rabwah",
        addressText: formData.addressText || "",
        propertyType: formData.propertyType,
        listingType: formData.listingType,
        priceText:
          formData.hidePrice || !formData.price
            ? "Price hidden"
            : `PKR ${Number(formData.price).toLocaleString()}`,
        latitude: formData.latitude ?? RABWAH_CENTER.latitude,
        longitude: formData.longitude ?? RABWAH_CENTER.longitude,
      },
    ];
  }, [formData]);

  const updateField = (
    field: keyof CreatePropertyFormState,
    value: string | number | boolean | null
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateCounter = (
    field: PropertyFeatureKey,
    direction: "minus" | "plus"
  ) => {
    setFormData((previous) => {
      const currentValue = Number(previous[field] || 0);
      const nextValue =
        direction === "plus"
          ? Math.min(currentValue + 1, 50)
          : Math.max(currentValue - 1, 0);

      return {
        ...previous,
        [field]: nextValue,
      };
    });
  };

  const handleMuhallaTyping = (value: string) => {
    const coordinates = getMuhallaCoordinates(value);

    setFormData((previous) => ({
      ...previous,
      city: "Rabwah",
      muhalla: value,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
    }));

    if (coordinates.source === "muhalla_center") {
      setLocationMessage(
        `Pin moved to ${coordinates.displayName}. Add manual address for better accuracy.`
      );
    } else {
      setLocationMessage(
        "Keep typing or select a suggestion. Manual area is also allowed."
      );
    }
  };

  const handleMuhallaSuggestionClick = (value: string) => {
    const coordinates = getMuhallaCoordinates(value);

    setFormData((previous) => ({
      ...previous,
      city: "Rabwah",
      muhalla: value,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
    }));

    setMuhallaFocused(false);
    setLocationMessage(
      `Pin moved to ${coordinates.displayName}. Add manual address for better accuracy.`
    );
  };

  const findLocationOnMap = async () => {
    if (!formData.muhalla.trim() && !formData.addressText?.trim()) {
      toast.error("Type muhalla or enter address first.");
      return;
    }

    setFindingLocation(true);

    try {
      const result = await geocodeRabwahPropertyLocation({
        city: "Rabwah",
        muhalla: formData.muhalla,
        address: formData.addressText,
      });

      setFormData((previous) => ({
        ...previous,
        city: "Rabwah",
        latitude: result.latitude,
        longitude: result.longitude,
      }));

      setLocationMessage(result.message);

      if (result.source === "exact_address") {
        toast.success("Exact map location found.");
      } else if (result.source === "muhalla_center") {
        toast.success("Using muhalla center.");
      } else {
        toast.success("Using Rabwah center.");
      }
    } catch (error) {
      console.log("Find location error:", error);
      toast.error("Could not find location.");
    } finally {
      setFindingLocation(false);
    }
  };

  useEffect(() => {
    const muhalla = formData.muhalla.trim();
    const address = formData.addressText?.trim() || "";

    if (!muhalla && address.length < 3) return;

    const timeout = window.setTimeout(async () => {
      try {
        const result = await geocodeRabwahPropertyLocation({
          city: "Rabwah",
          muhalla,
          address,
        });

        setFormData((previous) => ({
          ...previous,
          city: "Rabwah",
          latitude: result.latitude,
          longitude: result.longitude,
        }));

        setLocationMessage(result.message);
      } catch (error) {
        console.log("Auto geocode error:", error);
      }
    }, 900);

    return () => window.clearTimeout(timeout);
  }, [formData.muhalla, formData.addressText]);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (selectedFiles.length > MAX_IMAGES) {
      toast.error(`You can upload maximum ${MAX_IMAGES} images.`);
      event.target.value = "";
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    );

    if (invalidFile) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    const largeFile = selectedFiles.find(
      (file) => file.size > MAX_IMAGE_SIZE_BYTES
    );

    if (largeFile) {
      toast.error(`Each image must be less than ${MAX_IMAGE_SIZE_MB}MB.`);
      event.target.value = "";
      return;
    }

    setPhotos(selectedFiles);
  };

  const removePhoto = (index: number) => {
    setPhotos((previous) =>
      previous.filter((_, currentIndex) => currentIndex !== index)
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Property title is required.");
      return;
    }

    if (!formData.muhalla.trim()) {
      toast.error("Muhalla is required.");
      return;
    }

    if (!formData.areaValue || formData.areaValue <= 0) {
      toast.error("Area value must be greater than 0.");
      return;
    }

    if (!formData.hidePrice && (!formData.price || formData.price <= 0)) {
      toast.error("Price is required unless hide price is enabled.");
      return;
    }

    setSaving(true);

    try {
      const latestLocation = await geocodeRabwahPropertyLocation({
        city: "Rabwah",
        muhalla: formData.muhalla,
        address: formData.addressText,
      });

      const payload = {
        ...formData,
        listingType: formData.listingType,
        propertyType: formData.propertyType,
        title: formData.title.trim(),
        description: formData.description?.trim(),
        city: "Rabwah",
        muhalla: formData.muhalla.trim(),
        addressText: formData.addressText?.trim(),
        whatsappNumber: formData.whatsappNumber?.trim(),
        phoneNumber: formData.phoneNumber?.trim(),
        price: formData.hidePrice ? null : Number(formData.price),
        areaValue: Number(formData.areaValue),
        latitude: latestLocation.latitude,
        longitude: latestLocation.longitude,
        bedrooms: showRoomDetails ? Number(formData.bedrooms || 0) : 0,
        washrooms: showRoomDetails ? Number(formData.washrooms || 0) : 0,
        kitchens: showRoomDetails ? Number(formData.kitchens || 0) : 0,
        lounges: showRoomDetails ? Number(formData.lounges || 0) : 0,
        garages: showRoomDetails ? Number(formData.garages || 0) : 0,
        floors: showRoomDetails ? Number(formData.floors || 0) : 0,
      } as CreateSellerPropertyRequest;

      const response = await createSellerProperty(payload);

      if (!response.success || !response.propertyId) {
        toast.error(response.message || "Could not create property.");
        return;
      }

      for (let index = 0; index < photos.length; index += 1) {
        await uploadSellerPropertyPhoto(
          response.propertyId,
          photos[index],
          index === 0,
          index + 1
        );
      }

      toast.success("Property created successfully.");
      navigate("/seller/properties");
    } catch (error) {
      console.log("Create property error:", error);
      toast.error(getApiErrorMessage(error).slice(0, 220));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Add New Property"
      subtitle="Create a property listing with photos and satellite map location."
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-950">
              Property Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Type muhalla, choose suggestion and confirm pin on satellite map.
            </p>
          </div>

          <div className="space-y-6 p-6">
            <section>
              <h3 className="text-sm font-semibold text-slate-950">
                Basic Details
              </h3>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <SelectField
                  label="Listing Type"
                  value={formData.listingType}
                  onChange={(value) => updateField("listingType", value)}
                  options={listingTypes}
                />

                <SelectField
                  label="Property Type"
                  value={formData.propertyType}
                  onChange={(value) => updateField("propertyType", value)}
                  options={propertyTypes}
                />

                <div className="md:col-span-2">
                  <InputField
                    label="Property Title"
                    value={formData.title}
                    onChange={(value) => updateField("title", value)}
                    placeholder="Example: 5 Marla House for Sale"
                  />
                </div>

                <div className="md:col-span-2">
                  <TextAreaField
                    label="Description"
                    value={formData.description || ""}
                    onChange={(value) => updateField("description", value)}
                    placeholder="Write important details about this property..."
                  />
                </div>
              </div>
            </section>

            <section className="border-t border-slate-200 pt-6">
              <h3 className="text-sm font-semibold text-slate-950">
                Property Photos
              </h3>

              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-600 shadow-sm">
                  <PhotoIcon />
                </div>

                <p className="mt-3 text-sm font-semibold text-slate-950">
                  Select photos from computer
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG or WEBP. Maximum {MAX_IMAGES} images,{" "}
                  {MAX_IMAGE_SIZE_MB}MB each. First image becomes primary photo.
                </p>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>

              {photos.length > 0 ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {photos.map((photo, index) => (
                    <div
                      key={`${photo.name}-${index}`}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                    >
                      <div className="aspect-[4/3] bg-slate-100">
                        <img
                          src={URL.createObjectURL(photo)}
                          alt={photo.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 p-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-700">
                            {index === 0 ? "Primary photo" : photo.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {(photo.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>

            <section className="border-t border-slate-200 pt-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-950">
                    Rabwah Map Location
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Type first letters. Suggestions show below. Manual area also
                    allowed.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={findLocationOnMap}
                  disabled={findingLocation}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {findingLocation ? "Finding..." : "Find on map"}
                </button>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <InputField
                  label="City"
                  value={formData.city}
                  onChange={(value) => updateField("city", value)}
                  placeholder="Rabwah"
                  disabled
                />

                <MuhallaAutocompleteField
                  label="Muhalla / Area"
                  value={formData.muhalla}
                  focused={muhallaFocused}
                  suggestions={suggestedMuhallas}
                  onFocus={() => setMuhallaFocused(true)}
                  onBlur={() => {
                    window.setTimeout(() => setMuhallaFocused(false), 180);
                  }}
                  onChange={handleMuhallaTyping}
                  onSuggestionClick={handleMuhallaSuggestionClick}
                />

                <div className="md:col-span-2">
                  <AddressInputField
                    label="Manual Address / Landmark"
                    value={formData.addressText || ""}
                    onChange={(value) => updateField("addressText", value)}
                    placeholder="Example: House no, street, near mosque, Tahir Abad"
                    suggestions={addressSuggestions}
                  />
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <PropertyMap
                  points={mapPoints}
                  height="380px"
                  zoom={16}
                  selectedPointId="new-property"
                  satellite
                  emptyText="Type muhalla to show map pin."
                />
              </div>

              <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-950">
                  Map status
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  {locationMessage}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Latitude and longitude are saved automatically in backend.
                </p>
              </div>
            </section>

            {showRoomDetails ? (
              <section className="border-t border-slate-200 pt-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950">
                      Rooms and Facilities
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Add the main details buyers and tenants check first.
                    </p>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                    Optional
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <CounterField
                    label="Bedrooms"
                    value={formData.bedrooms}
                    onMinus={() => updateCounter("bedrooms", "minus")}
                    onPlus={() => updateCounter("bedrooms", "plus")}
                  />

                  <CounterField
                    label="Washrooms"
                    value={formData.washrooms}
                    onMinus={() => updateCounter("washrooms", "minus")}
                    onPlus={() => updateCounter("washrooms", "plus")}
                  />

                  <CounterField
                    label="Kitchens"
                    value={formData.kitchens}
                    onMinus={() => updateCounter("kitchens", "minus")}
                    onPlus={() => updateCounter("kitchens", "plus")}
                  />

                  <CounterField
                    label="Lounges"
                    value={formData.lounges}
                    onMinus={() => updateCounter("lounges", "minus")}
                    onPlus={() => updateCounter("lounges", "plus")}
                  />

                  <CounterField
                    label="Garages"
                    value={formData.garages}
                    onMinus={() => updateCounter("garages", "minus")}
                    onPlus={() => updateCounter("garages", "plus")}
                  />

                  <CounterField
                    label="Floors"
                    value={formData.floors}
                    onMinus={() => updateCounter("floors", "minus")}
                    onPlus={() => updateCounter("floors", "plus")}
                  />
                </div>
              </section>
            ) : null}

            <section className="border-t border-slate-200 pt-6">
              <h3 className="text-sm font-semibold text-slate-950">
                Price and Area
              </h3>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <NumberField
                  label="Price"
                  value={formData.price ?? ""}
                  onChange={(value) => updateField("price", value)}
                  placeholder="Example: 12500000"
                  disabled={formData.hidePrice}
                />

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={formData.hidePrice}
                      onChange={(event) =>
                        updateField("hidePrice", event.target.checked)
                      }
                      className="mt-1 h-4 w-4 rounded border-slate-300"
                    />

                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        Hide price
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Enable this when price should not be shown publicly.
                      </p>
                    </div>
                  </label>
                </div>

                <NumberField
                  label="Area Value"
                  value={formData.areaValue}
                  onChange={(value) => updateField("areaValue", value)}
                  placeholder="5"
                />

                <SelectField
                  label="Area Unit"
                  value={formData.areaUnit}
                  onChange={(value) => updateField("areaUnit", value)}
                  options={areaUnits}
                />
              </div>
            </section>

            <section className="border-t border-slate-200 pt-6">
              <h3 className="text-sm font-semibold text-slate-950">
                Contact Information
              </h3>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <InputField
                  label="Phone Number"
                  value={formData.phoneNumber || ""}
                  onChange={(value) => updateField("phoneNumber", value)}
                  placeholder="03001234567"
                />

                <InputField
                  label="WhatsApp Number"
                  value={formData.whatsappNumber || ""}
                  onChange={(value) => updateField("whatsappNumber", value)}
                  placeholder="03001234567"
                />
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-end">
            <Link
              to="/seller/properties"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Creating..." : "Create Property"}
            </button>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <PhotoIcon />
            </div>

            <h3 className="mt-4 text-base font-semibold text-slate-950">
              Muhalla suggestions
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Type first letters like “Nasir”, “Tahir”, “Darul”. Matching
              areas show below the field only while typing.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <MapPinIcon />
            </div>

            <h3 className="mt-4 text-base font-semibold text-slate-950">
              Satellite map
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Seller does not enter latitude or longitude. Coordinates are saved
              silently from muhalla and manual address.
            </p>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}

function MuhallaAutocompleteField({
  label,
  value,
  focused,
  suggestions,
  onFocus,
  onBlur,
  onChange,
  onSuggestionClick,
}: {
  label: string;
  value: string;
  focused: boolean;
  suggestions: string[];
  onFocus: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
  onSuggestionClick: (value: string) => void;
}) {
  const showSuggestions = focused && value.trim().length > 0;

  return (
    <div className="relative block">
      <span className="text-sm font-medium text-slate-700">{label}</span>

      <input
        type="text"
        value={value}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Type first letters, example: Nasir"
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400"
      />

      {showSuggestions ? (
        <div className="absolute left-0 right-0 top-[74px] z-30 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          {suggestions.length > 0 ? (
            suggestions.slice(0, 18).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSuggestionClick(suggestion)}
                className={[
                  "block w-full rounded-lg px-3 py-2 text-left text-sm transition",
                  value === suggestion
                    ? "bg-slate-950 font-semibold text-white"
                    : "text-slate-700 hover:bg-slate-50",
                ].join(" ")}
              >
                {suggestion}
              </button>
            ))
          ) : (
            <div className="px-3 py-3 text-sm text-slate-500">
              No exact suggestion. You can keep this manual muhalla.
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>

      <input
        type="text"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400 disabled:bg-slate-100 disabled:text-slate-500"
      />
    </label>
  );
}

function AddressInputField({
  label,
  value,
  onChange,
  placeholder,
  suggestions,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  suggestions: string[];
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>

      <input
        type="text"
        value={value}
        list="rabwah-address-suggestions"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400"
      />

      <datalist id="rabwah-address-suggestions">
        {suggestions.map((suggestion) => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>
    </label>
  );
}

function CounterField({
  label,
  value,
  onMinus,
  onPlus,
}: {
  label: string;
  value: number;
  onMinus: () => void;
  onPlus: () => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <span className="text-sm font-medium text-slate-700">{label}</span>

      <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2">
        <button
          type="button"
          onClick={onMinus}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-lg font-bold text-slate-700 hover:bg-slate-50"
        >
          -
        </button>

        <span className="min-w-[48px] text-center text-lg font-bold text-slate-950">
          {value}
        </span>

        <button
          type="button"
          onClick={onPlus}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-lg font-bold text-white hover:bg-slate-800"
        >
          +
        </button>
      </div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  placeholder,
  disabled = false,
}: {
  label: string;
  value: number | string;
  onChange: (value: number | null) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>

      <input
        type="number"
        value={value}
        disabled={disabled}
        onChange={(event) => {
          const rawValue = event.target.value;
          onChange(rawValue === "" ? null : Number(rawValue));
        }}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400 disabled:bg-slate-100 disabled:text-slate-400"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm capitalize text-slate-950 outline-none focus:border-slate-400"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={5}
        className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400"
      />
    </label>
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

function MapPinIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 21s7-4.6 7-11a7 7 0 1 0-14 0c0 6.4 7 11 7 11Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}