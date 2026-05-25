import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import PropertyMap, { type PropertyMapPoint } from "../../components/PropertyMap";
import {
  getApiErrorMessage,
  getSellerPropertyDetail,
  updateSellerProperty,
  type UpdateSellerPropertyRequest,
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

type PropertyFeatureKey =
  | "bedrooms"
  | "washrooms"
  | "kitchens"
  | "lounges"
  | "garages"
  | "floors";

export default function SellerEditPropertyPage() {
  const navigate = useNavigate();
  const { propertyId } = useParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [findingLocation, setFindingLocation] = useState(false);
  const [muhallaFocused, setMuhallaFocused] = useState(false);
  const [locationMessage, setLocationMessage] = useState(
    "Update muhalla or address to refresh the map pin."
  );

  const [formData, setFormData] = useState<UpdateSellerPropertyRequest>({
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
        id: propertyId || "edit-property",
        title: formData.title || "Property location",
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
  }, [formData, propertyId]);

  useEffect(() => {
    const loadProperty = async () => {
      if (!propertyId) {
        setLoading(false);
        return;
      }

      try {
        const property = await getSellerPropertyDetail(propertyId);

        setFormData({
          listingType: property.listingType || "sale",
          propertyType: property.propertyType || "house",
          title: property.title || "",
          description: property.description || "",
          muhalla: property.muhalla || "",
          city: "Rabwah",
          addressText: property.addressText || "",
          latitude: property.latitude ?? RABWAH_CENTER.latitude,
          longitude: property.longitude ?? RABWAH_CENTER.longitude,
          price: property.price ?? null,
          hidePrice: property.hidePrice ?? false,
          areaValue: property.areaValue || 1,
          areaUnit: property.areaUnit || "marla",
          whatsappNumber: property.whatsappNumber || "",
          phoneNumber: property.phoneNumber || "",
          bedrooms: Number(property.bedrooms || 0),
          washrooms: Number(property.washrooms || 0),
          kitchens: Number(property.kitchens || 0),
          lounges: Number(property.lounges || 0),
          garages: Number(property.garages || 0),
          floors: Number(property.floors || 0),
        });

        setLocationMessage(
          "Saved property location loaded. Update muhalla or address if needed."
        );
      } catch (error) {
        console.log("Load edit property error:", error);
        toast.error(getApiErrorMessage(error).slice(0, 220));
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [propertyId]);

  const updateField = (
    field: keyof UpdateSellerPropertyRequest,
    value: string | number | boolean | null
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
      city: "Rabwah",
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
    if (loading) return;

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
  }, [formData.muhalla, formData.addressText, loading]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!propertyId) {
      toast.error("Property id missing.");
      return;
    }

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

      const payload: UpdateSellerPropertyRequest = {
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
      };

      const response = await updateSellerProperty(propertyId, payload);

      if (response.success) {
        toast.success(response.message || "Property updated successfully.");
        navigate("/seller/properties");
      } else {
        toast.error(response.message || "Could not update property.");
      }
    } catch (error) {
      console.log("Update property error:", error);
      toast.error(getApiErrorMessage(error).slice(0, 220));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Edit Property"
      subtitle="Update property listing details. After update, admin review may be required again."
    >
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-4 w-44 animate-pulse rounded-full bg-slate-200" />
          <div className="mt-5 h-72 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-950">
              Property Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Update listing information. Media can be changed from the media page.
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
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-950">
                    Rabwah Map Location
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    City is fixed to Rabwah. Update muhalla or address to move
                    the pin.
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
                  value={formData.city || "Rabwah"}
                  onChange={() => undefined}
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
                  selectedPointId={propertyId || "edit-property"}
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
                  Latitude and longitude update automatically.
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
                      Add the details buyers and tenants check first.
                    </p>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                    Optional
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <CounterField
                    label="Bedrooms"
                    value={Number(formData.bedrooms || 0)}
                    onMinus={() => updateCounter("bedrooms", "minus")}
                    onPlus={() => updateCounter("bedrooms", "plus")}
                  />

                  <CounterField
                    label="Washrooms"
                    value={Number(formData.washrooms || 0)}
                    onMinus={() => updateCounter("washrooms", "minus")}
                    onPlus={() => updateCounter("washrooms", "plus")}
                  />

                  <CounterField
                    label="Kitchens"
                    value={Number(formData.kitchens || 0)}
                    onMinus={() => updateCounter("kitchens", "minus")}
                    onPlus={() => updateCounter("kitchens", "plus")}
                  />

                  <CounterField
                    label="Lounges"
                    value={Number(formData.lounges || 0)}
                    onMinus={() => updateCounter("lounges", "minus")}
                    onPlus={() => updateCounter("lounges", "plus")}
                  />

                  <CounterField
                    label="Garages"
                    value={Number(formData.garages || 0)}
                    onMinus={() => updateCounter("garages", "minus")}
                    onPlus={() => updateCounter("garages", "plus")}
                  />

                  <CounterField
                    label="Floors"
                    value={Number(formData.floors || 0)}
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
                      <p className="mt-1 text-xs text-slate-500">
                        Public price will not be shown.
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
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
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
        list="rabwah-edit-address-suggestions"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400"
      />

      <datalist id="rabwah-edit-address-suggestions">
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
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400 disabled:bg-slate-100"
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