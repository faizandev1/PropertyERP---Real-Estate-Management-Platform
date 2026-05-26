import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  getAdminSystemSettings,
  seedDefaultSystemSettings,
  upsertSystemSetting,
  type SystemSettingItem,
} from "../../api/systemSettingApi";
import { uploadWebsiteAsset } from "../../api/websiteAssetApi";

const API_BASE_URL = "https://localhost:7100";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

type SettingSection =
  | "General"
  | "Hero"
  | "Search Filter"
  | "Homepage Style"
  | "Services"
  | "Footer"
  | "Pages"
  | "Watermark";

type SettingFieldType =
  | "text"
  | "textarea"
  | "email"
  | "select"
  | "color"
  | "range"
  | "image";

type SettingFormItem = {
  key: string;
  label: string;
  helper: string;
  type: SettingFieldType;
  section: SettingSection;
  isPublic: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
};

const sections: SettingSection[] = [
  "General",
  "Hero",
  "Search Filter",
  "Homepage Style",
  "Services",
  "Footer",
  "Pages",
  "Watermark",
];

const settingFields: SettingFormItem[] = [
  {
    key: "site_name",
    label: "Site name",
    helper: "Brand name shown in header and footer.",
    type: "text",
    section: "General",
    isPublic: true,
    placeholder: "Rabwah Properties",
  },
  {
    key: "site_tagline",
    label: "Site tagline",
    helper: "Short brand line under the website name.",
    type: "text",
    section: "General",
    isPublic: true,
    placeholder: "Real estate platform",
  },
  {
    key: "support_phone",
    label: "Support phone",
    helper: "Main public support phone number.",
    type: "text",
    section: "General",
    isPublic: true,
    placeholder: "03001112222",
  },
  {
    key: "support_email",
    label: "Support email",
    helper: "Email shown on public pages.",
    type: "email",
    section: "General",
    isPublic: true,
    placeholder: "support@propertyerp.com",
  },
  {
    key: "support_whatsapp",
    label: "Support WhatsApp",
    helper: "WhatsApp number for public contact.",
    type: "text",
    section: "General",
    isPublic: true,
    placeholder: "03001112222",
  },
  {
    key: "office_address",
    label: "Office address",
    helper: "Address shown on contact page.",
    type: "textarea",
    section: "General",
    isPublic: true,
    placeholder: "Rabwah, Pakistan",
  },
  {
    key: "currency",
    label: "Currency",
    helper: "Currency label for prices.",
    type: "text",
    section: "General",
    isPublic: true,
    placeholder: "PKR",
  },
  {
    key: "default_city",
    label: "Default city",
    helper: "Default city for platform search and content.",
    type: "text",
    section: "General",
    isPublic: true,
    placeholder: "Rabwah",
  },
  {
    key: "maintenance_mode",
    label: "Maintenance mode",
    helper: "Turn public website maintenance mode on or off.",
    type: "select",
    section: "General",
    isPublic: true,
    options: [
      { label: "Off", value: "false" },
      { label: "On", value: "true" },
    ],
  },

  {
    key: "home_hero_title",
    label: "Hero title",
    helper: "Main homepage headline.",
    type: "textarea",
    section: "Hero",
    isPublic: true,
    placeholder: "Find, compare and contact property sellers faster.",
  },
  {
    key: "home_hero_subtitle",
    label: "Hero subtitle",
    helper: "Paragraph below the hero title.",
    type: "textarea",
    section: "Hero",
    isPublic: true,
    placeholder:
      "Search live properties by location, muhalla, purpose and type.",
  },
  {
    key: "home_hero_background_image",
    label: "Hero background image",
    helper: "Upload homepage hero image. JPG, PNG or WEBP, max 2MB.",
    type: "image",
    section: "Hero",
    isPublic: true,
  },
  {
    key: "home_hero_overlay_color",
    label: "Hero overlay color",
    helper: "Color overlay above hero image.",
    type: "color",
    section: "Hero",
    isPublic: true,
    placeholder: "#000000",
  },
  {
    key: "home_hero_overlay_opacity",
    label: "Hero overlay opacity",
    helper: "Darkness/lightness over hero image from 0 to 100.",
    type: "range",
    section: "Hero",
    isPublic: true,
    min: 0,
    max: 100,
  },
  {
    key: "home_hero_text_color",
    label: "Hero text color",
    helper: "Use light text for dark image, dark text for light image.",
    type: "select",
    section: "Hero",
    isPublic: true,
    options: [
      { label: "Light", value: "light" },
      { label: "Dark", value: "dark" },
    ],
  },
  {
    key: "home_hero_alignment",
    label: "Hero alignment",
    helper: "Hero title, subtitle and buttons alignment.",
    type: "select",
    section: "Hero",
    isPublic: true,
    options: [
      { label: "Left", value: "left" },
      { label: "Center", value: "center" },
    ],
  },
  {
    key: "home_hero_height",
    label: "Hero height",
    helper: "Homepage hero section height.",
    type: "select",
    section: "Hero",
    isPublic: true,
    options: [
      { label: "Small", value: "small" },
      { label: "Medium", value: "medium" },
      { label: "Large", value: "large" },
    ],
  },
  {
    key: "home_primary_button_text",
    label: "Primary button text",
    helper: "Main hero button text.",
    type: "text",
    section: "Hero",
    isPublic: true,
    placeholder: "Search properties",
  },
  {
    key: "home_secondary_button_text",
    label: "Secondary button text",
    helper: "Second hero button text.",
    type: "text",
    section: "Hero",
    isPublic: true,
    placeholder: "Dashboard",
  },

  {
    key: "home_filter_background_opacity",
    label: "Filter background opacity",
    helper: "Search filter glass background opacity from 0 to 100.",
    type: "range",
    section: "Search Filter",
    isPublic: true,
    min: 0,
    max: 100,
  },
  {
    key: "home_filter_blur",
    label: "Filter blur",
    helper: "Glass blur amount from 0 to 40.",
    type: "range",
    section: "Search Filter",
    isPublic: true,
    min: 0,
    max: 40,
  },
  {
    key: "home_filter_border_opacity",
    label: "Filter border opacity",
    helper: "Search filter border visibility from 0 to 100.",
    type: "range",
    section: "Search Filter",
    isPublic: true,
    min: 0,
    max: 100,
  },
  {
    key: "home_filter_shadow",
    label: "Filter shadow",
    helper: "Control search filter shadow strength.",
    type: "select",
    section: "Search Filter",
    isPublic: true,
    options: [
      { label: "None", value: "none" },
      { label: "Soft", value: "soft" },
      { label: "Strong", value: "strong" },
    ],
  },
  {
    key: "home_filter_input_opacity",
    label: "Input background opacity",
    helper: "Search input background opacity from 0 to 100.",
    type: "range",
    section: "Search Filter",
    isPublic: true,
    min: 0,
    max: 100,
  },

  {
    key: "home_section_background_color",
    label: "Page background color",
    helper: "Homepage results/services background color.",
    type: "color",
    section: "Homepage Style",
    isPublic: true,
    placeholder: "#f8fafc",
  },
  {
    key: "home_card_radius",
    label: "Card radius",
    helper: "Property cards and service cards border radius.",
    type: "select",
    section: "Homepage Style",
    isPublic: true,
    options: [
      { label: "Small", value: "small" },
      { label: "Medium", value: "medium" },
      { label: "Large", value: "large" },
    ],
  },
  {
    key: "home_card_shadow",
    label: "Card shadow",
    helper: "Property and service card shadow strength.",
    type: "select",
    section: "Homepage Style",
    isPublic: true,
    options: [
      { label: "None", value: "none" },
      { label: "Soft", value: "soft" },
      { label: "Strong", value: "strong" },
    ],
  },

  {
    key: "home_services_title",
    label: "Services title",
    helper: "Title above homepage service cards.",
    type: "text",
    section: "Services",
    isPublic: true,
  },
  {
    key: "home_services_subtitle",
    label: "Services subtitle",
    helper: "Short paragraph above service cards.",
    type: "textarea",
    section: "Services",
    isPublic: true,
  },
  {
    key: "home_service_1_title",
    label: "Service 1 title",
    helper: "First service card title.",
    type: "text",
    section: "Services",
    isPublic: true,
  },
  {
    key: "home_service_1_text",
    label: "Service 1 text",
    helper: "First service card description.",
    type: "textarea",
    section: "Services",
    isPublic: true,
  },
  {
    key: "home_service_2_title",
    label: "Service 2 title",
    helper: "Second service card title.",
    type: "text",
    section: "Services",
    isPublic: true,
  },
  {
    key: "home_service_2_text",
    label: "Service 2 text",
    helper: "Second service card description.",
    type: "textarea",
    section: "Services",
    isPublic: true,
  },
  {
    key: "home_service_3_title",
    label: "Service 3 title",
    helper: "Third service card title.",
    type: "text",
    section: "Services",
    isPublic: true,
  },
  {
    key: "home_service_3_text",
    label: "Service 3 text",
    helper: "Third service card description.",
    type: "textarea",
    section: "Services",
    isPublic: true,
  },

  {
    key: "footer_about_text",
    label: "Footer about text",
    helper: "Short footer description.",
    type: "textarea",
    section: "Footer",
    isPublic: true,
  },
  {
    key: "footer_copyright_text",
    label: "Footer copyright",
    helper: "Copyright line shown at the bottom.",
    type: "text",
    section: "Footer",
    isPublic: true,
  },
  {
    key: "footer_link_1_label",
    label: "Footer link 1 label",
    helper: "First footer link text.",
    type: "text",
    section: "Footer",
    isPublic: true,
  },
  {
    key: "footer_link_1_url",
    label: "Footer link 1 URL",
    helper: "First footer link URL.",
    type: "text",
    section: "Footer",
    isPublic: true,
  },
  {
    key: "footer_link_2_label",
    label: "Footer link 2 label",
    helper: "Second footer link text.",
    type: "text",
    section: "Footer",
    isPublic: true,
  },
  {
    key: "footer_link_2_url",
    label: "Footer link 2 URL",
    helper: "Second footer link URL.",
    type: "text",
    section: "Footer",
    isPublic: true,
  },
  {
    key: "footer_link_3_label",
    label: "Footer link 3 label",
    helper: "Third footer link text.",
    type: "text",
    section: "Footer",
    isPublic: true,
  },
  {
    key: "footer_link_3_url",
    label: "Footer link 3 URL",
    helper: "Third footer link URL.",
    type: "text",
    section: "Footer",
    isPublic: true,
  },

  {
    key: "about_page_title",
    label: "About page title",
    helper: "Main heading for about page.",
    type: "text",
    section: "Pages",
    isPublic: true,
  },
  {
    key: "about_page_content",
    label: "About page content",
    helper: "About page paragraph content.",
    type: "textarea",
    section: "Pages",
    isPublic: true,
  },
  {
    key: "contact_page_title",
    label: "Contact page title",
    helper: "Main heading for contact page.",
    type: "text",
    section: "Pages",
    isPublic: true,
  },

  {
    key: "image_watermark_enabled",
    label: "Watermark enabled",
    helper: "Turn watermark protection on or off for newly uploaded property images.",
    type: "select",
    section: "Watermark",
    isPublic: false,
    options: [
      { label: "Enabled", value: "true" },
      { label: "Disabled", value: "false" },
    ],
  },
  {
    key: "image_watermark_type",
    label: "Watermark type",
    helper: "Use text watermark or no watermark. Image/logo watermark can be added later.",
    type: "select",
    section: "Watermark",
    isPublic: false,
    options: [
      { label: "Text watermark", value: "text" },
      { label: "No watermark", value: "none" },
    ],
  },
  {
    key: "image_watermark_text",
    label: "Watermark text",
    helper: "Text shown on every new uploaded property image.",
    type: "text",
    section: "Watermark",
    isPublic: false,
    placeholder: "PropertyERP",
  },
  {
    key: "image_watermark_position",
    label: "Watermark position",
    helper: "Where the watermark appears on property images.",
    type: "select",
    section: "Watermark",
    isPublic: false,
    options: [
      { label: "Diagonal repeated", value: "diagonal" },
      { label: "Center", value: "center" },
      { label: "Bottom right", value: "bottom_right" },
      { label: "Bottom left", value: "bottom_left" },
      { label: "Top right", value: "top_right" },
      { label: "Top left", value: "top_left" },
    ],
  },
  {
    key: "image_watermark_opacity",
    label: "Watermark opacity",
    helper: "Use a decimal value from 0.03 to 0.70. Recommended: 0.20 to 0.30.",
    type: "text",
    section: "Watermark",
    isPublic: false,
    placeholder: "0.24",
  },
  {
    key: "image_watermark_size",
    label: "Watermark size",
    helper: "Use a decimal value from 0.02 to 0.18. Recommended: 0.045.",
    type: "text",
    section: "Watermark",
    isPublic: false,
    placeholder: "0.045",
  },
  {
    key: "image_watermark_max_width",
    label: "Max image width",
    helper: "Uploaded images wider than this will be resized. Recommended: 1600.",
    type: "text",
    section: "Watermark",
    isPublic: false,
    placeholder: "1600",
  },
  {
    key: "image_watermark_max_height",
    label: "Max image height",
    helper: "Uploaded images taller than this will be resized. Recommended: 1600.",
    type: "text",
    section: "Watermark",
    isPublic: false,
    placeholder: "1600",
  },
  {
    key: "image_watermark_quality",
    label: "Image quality",
    helper: "Final WebP quality from 55 to 95. Recommended: 82.",
    type: "text",
    section: "Watermark",
    isPublic: false,
    placeholder: "82",
  },

  {
    key: "contact_page_content",
    label: "Contact page content",
    helper: "Contact page intro content.",
    type: "textarea",
    section: "Pages",
    isPublic: true,
  },
];

function getAssetUrl(value?: string) {
  if (!value) return "";

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${API_BASE_URL}${value}`;
  }

  return `${API_BASE_URL}/${value}`;
}

function mapSettings(settings: SystemSettingItem[]) {
  return settings.reduce<Record<string, string>>((result, item) => {
    result[item.settingKey] = item.settingValue || "";
    return result;
  }, {});
}

function countChangedFields(
  current: Record<string, string>,
  original: Record<string, string>
) {
  return settingFields.filter(
    (field) => (current[field.key] || "") !== (original[field.key] || "")
  ).length;
}

function getNumberValue(value: string | undefined, fallback: number) {
  const parsed = Number(value);

  if (Number.isNaN(parsed)) {
    return fallback;
  }

  return parsed;
}

function getFilterShadow(value?: string) {
  if (value === "none") return "none";
  if (value === "strong") return "0 26px 80px rgba(15, 23, 42, 0.28)";
  return "0 24px 70px rgba(15, 23, 42, 0.16)";
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [originalSettings, setOriginalSettings] = useState<
    Record<string, string>
  >({});
  const [rawSettings, setRawSettings] = useState<SystemSettingItem[]>([]);
  const [activeSection, setActiveSection] =
    useState<SettingSection>("Hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const changedCount = useMemo(
    () => countChangedFields(settings, originalSettings),
    [settings, originalSettings]
  );

  const hasChanges = changedCount > 0;

  const activeFields = useMemo(() => {
    return settingFields.filter((field) => field.section === activeSection);
  }, [activeSection]);

  const sectionCounts = useMemo(() => {
    return sections.reduce<Record<SettingSection, number>>((result, section) => {
      result[section] = settingFields.filter(
        (field) =>
          field.section === section &&
          (settings[field.key] || "") !== (originalSettings[field.key] || "")
      ).length;

      return result;
    }, {} as Record<SettingSection, number>);
  }, [settings, originalSettings]);

  const loadSettings = async () => {
    setLoading(true);

    try {
      const response = await getAdminSystemSettings();
      const mapped = mapSettings(response);

      setRawSettings(response);
      setSettings(mapped);
      setOriginalSettings(mapped);
    } catch (error) {
      console.log("Admin settings error:", error);
      toast.error("Could not load website settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleValueChange = (key: string, value: string) => {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleImageUpload = async (key: string, file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image must be less than 2MB.");
      return;
    }

    setUploadingKey(key);

    try {
      const response = await uploadWebsiteAsset(file);

      if (!response.success) {
        toast.error(response.message || "Image upload failed.");
        return;
      }

      handleValueChange(key, response.fileUrl);
      toast.success("Image uploaded. Click Save changes to publish.");
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "Image upload failed.";

      toast.error(message);
    } finally {
      setUploadingKey(null);
    }
  };

  const handleDiscard = () => {
    if (!hasChanges) return;

    const confirmDiscard = window.confirm("Discard all unsaved changes?");

    if (!confirmDiscard) return;

    setSettings(originalSettings);
    toast.success("Changes discarded.");
  };

  const handleSaveAll = async () => {
    const changedFields = settingFields.filter(
      (field) =>
        (settings[field.key] || "") !== (originalSettings[field.key] || "")
    );

    if (changedFields.length === 0) {
      toast("No changes to save.");
      return;
    }

    setSaving(true);

    try {
      for (const field of changedFields) {
        const response = await upsertSystemSetting({
          settingKey: field.key,
          settingValue: settings[field.key] || "",
          description: field.helper,
          isPublic: field.isPublic,
        });

        if (!response.success) {
          toast.error(response.message || `Could not save ${field.label}.`);
          return;
        }
      }

      toast.success(`${changedFields.length} setting(s) saved.`);
      await loadSettings();
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        "Could not save settings.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleSeedDefaults = async () => {
    const confirmSeed = window.confirm(
      "Seed default website settings? Existing setting values may be updated."
    );

    if (!confirmSeed) return;

    setSeeding(true);

    try {
      const response = await seedDefaultSystemSettings();
      const mapped = mapSettings(response);

      setRawSettings(response);
      setSettings(mapped);
      setOriginalSettings(mapped);
      toast.success("Default settings seeded.");
    } catch (error) {
      console.log("Seed settings error:", error);
      toast.error("Could not seed default settings.");
    } finally {
      setSeeding(false);
    }
  };

  const heroPreviewImage = getAssetUrl(settings.home_hero_background_image);
  const heroOverlayColor = settings.home_hero_overlay_color || "#000000";
  const heroOverlayOpacity = getNumberValue(
    settings.home_hero_overlay_opacity,
    35
  );
  const heroTextColor =
    settings.home_hero_text_color === "dark" ? "dark" : "light";
  const heroAlignment =
    settings.home_hero_alignment === "center" ? "center" : "left";

  const filterBackgroundOpacity =
    getNumberValue(settings.home_filter_background_opacity, 82) / 100;
  const filterBorderOpacity =
    getNumberValue(settings.home_filter_border_opacity, 65) / 100;
  const filterInputOpacity =
    getNumberValue(settings.home_filter_input_opacity, 95) / 100;
  const filterBlur = getNumberValue(settings.home_filter_blur, 20);
  const filterShadow = getFilterShadow(settings.home_filter_shadow);

  return (
    <DashboardLayout
      title="Website Settings"
      subtitle="Manage homepage, design, footer, about, contact and image watermark settings."
    >
      <div className="space-y-5">
        <section className="sticky top-[88px] z-30 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-950">
                  Public website control
                </h2>

                {hasChanges ? (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                    {changedCount} unsaved change{changedCount === 1 ? "" : "s"}
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    Saved
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Adjust text, images, transparency, blur, shadow, public content and watermark protection from one place.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleSeedDefaults}
                disabled={seeding || saving}
                className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {seeding ? "Seeding..." : "Seed defaults"}
              </button>

              <button
                type="button"
                onClick={handleDiscard}
                disabled={!hasChanges || saving || seeding}
                className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Discard
              </button>

              <button
                type="button"
                onClick={handleSaveAll}
                disabled={!hasChanges || saving || seeding}
                className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm xl:self-start">
            <div className="space-y-1">
              {sections.map((section) => {
                const changedInSection = sectionCounts[section];

                return (
                  <button
                    key={section}
                    type="button"
                    onClick={() => setActiveSection(section)}
                    className={[
                      "flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold transition",
                      activeSection === section
                        ? "bg-slate-950 text-white"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
                    ].join(" ")}
                  >
                    <span>{section}</span>

                    {changedInSection > 0 ? (
                      <span
                        className={[
                          "rounded-full px-2 py-0.5 text-xs",
                          activeSection === section
                            ? "bg-white/15 text-white"
                            : "bg-amber-50 text-amber-700",
                        ].join(" ")}
                      >
                        {changedInSection}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-950">
                Settings loaded
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {rawSettings.length} records from backend
              </p>
            </div>
          </aside>

          <div className="space-y-5">
            {(activeSection === "Hero" || activeSection === "Search Filter") && (
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-4">
                  <h3 className="text-base font-semibold text-slate-950">
                    Live design preview
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Preview hero image, overlay and filter glass settings before
                    saving.
                  </p>
                </div>

                <div
                  className={[
                    "relative min-h-[430px] overflow-hidden p-6 sm:p-8",
                    heroTextColor === "light" ? "text-white" : "text-slate-950",
                  ].join(" ")}
                >
                  {heroPreviewImage ? (
                    <img
                      src={heroPreviewImage}
                      alt="Hero preview"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-slate-100" />
                  )}

                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundColor: heroOverlayColor,
                      opacity: heroOverlayOpacity / 100,
                    }}
                  />

                  <div className="relative z-10 flex min-h-[360px] flex-col justify-center">
                    <div
                      className={[
                        heroAlignment === "center"
                          ? "mx-auto max-w-3xl text-center"
                          : "max-w-3xl text-left",
                      ].join(" ")}
                    >
                      <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                        {settings.home_hero_title ||
                          "Find, compare and contact property sellers faster."}
                      </h2>

                      <p
                        className={[
                          "mt-4 max-w-2xl text-base leading-8",
                          heroAlignment === "center" ? "mx-auto" : "",
                          heroTextColor === "light"
                            ? "text-white/90"
                            : "text-slate-600",
                        ].join(" ")}
                      >
                        {settings.home_hero_subtitle ||
                          "Search live properties by location, muhalla, purpose and type."}
                      </p>
                    </div>

                    <div
                      className="mt-8 rounded-[28px] border p-4 text-slate-950 backdrop-blur-2xl"
                      style={{
                        backgroundColor: `rgba(255, 255, 255, ${filterBackgroundOpacity})`,
                        borderColor: `rgba(255, 255, 255, ${filterBorderOpacity})`,
                        backdropFilter: `blur(${filterBlur}px)`,
                        boxShadow: filterShadow,
                      }}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold">
                            Search properties
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Glass filter preview
                          </p>
                        </div>

                        <button
                          type="button"
                          className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700"
                        >
                          Advanced filters
                        </button>
                      </div>

                      <div className="mt-4 grid gap-3 md:grid-cols-4">
                        {[
                          "Location / City",
                          "Muhalla / Area",
                          "Sale or Rent",
                          "Property type",
                        ].map((item) => (
                          <div
                            key={item}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-500"
                            style={{
                              backgroundColor: `rgba(255, 255, 255, ${filterInputOpacity})`,
                            }}
                          >
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-base font-semibold text-slate-950">
                  {activeSection}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Edit this section and save all changes from the top bar.
                </p>
              </div>

              {loading ? (
                <div className="space-y-4 p-5">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="h-24 animate-pulse rounded-xl bg-slate-100"
                    />
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {activeFields.map((field) => (
                    <SettingRow
                      key={field.key}
                      field={field}
                      value={settings[field.key] || ""}
                      changed={
                        (settings[field.key] || "") !==
                        (originalSettings[field.key] || "")
                      }
                      uploading={uploadingKey === field.key}
                      onChange={(value) => handleValueChange(field.key, value)}
                      onUpload={(file) => handleImageUpload(field.key, file)}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

function SettingRow({
  field,
  value,
  changed,
  uploading,
  onChange,
  onUpload,
}: {
  field: SettingFormItem;
  value: string;
  changed: boolean;
  uploading: boolean;
  onChange: (value: string) => void;
  onUpload: (file: File) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageUrl = getAssetUrl(value);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      onUpload(file);
    }

    event.target.value = "";
  };

  return (
    <div className="grid gap-4 p-5 lg:grid-cols-[290px_minmax(0,1fr)]">
      <div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-slate-950">
            {field.label}
          </label>

          {changed ? (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              changed
            </span>
          ) : null}
        </div>

        <p className="mt-1 text-sm leading-6 text-slate-500">{field.helper}</p>
        <p className="mt-2 font-mono text-xs text-slate-400">{field.key}</p>
      </div>

      <div>
        {field.type === "image" ? (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Uploaded hero"
                  className="h-56 w-full object-cover"
                />
              ) : (
                <div className="flex h-56 items-center justify-center text-sm text-slate-500">
                  No image uploaded
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? "Uploading..." : "Upload image"}
              </button>

              {value ? (
                <button
                  type="button"
                  onClick={() => onChange("")}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
                >
                  Remove image
                </button>
              ) : null}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            <input
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder="/uploads/website/image.webp"
              className={[
                "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950",
                changed ? "border-amber-300 bg-amber-50/30" : "border-slate-300",
              ].join(" ")}
            />
          </div>
        ) : field.type === "textarea" ? (
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={4}
            placeholder={field.placeholder}
            className={[
              "w-full resize-y rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950",
              changed ? "border-amber-300 bg-amber-50/30" : "border-slate-300",
            ].join(" ")}
          />
        ) : field.type === "select" ? (
          <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={[
              "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950",
              changed ? "border-amber-300 bg-amber-50/30" : "border-slate-300",
            ].join(" ")}
          >
            {(field.options || []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : field.type === "color" ? (
          <div className="flex gap-3">
            <input
              type="color"
              value={value || field.placeholder || "#000000"}
              onChange={(event) => onChange(event.target.value)}
              className="h-12 w-16 rounded-xl border border-slate-300 bg-white p-1"
            />

            <input
              value={value || field.placeholder || "#000000"}
              onChange={(event) => onChange(event.target.value)}
              className={[
                "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950",
                changed ? "border-amber-300 bg-amber-50/30" : "border-slate-300",
              ].join(" ")}
            />
          </div>
        ) : field.type === "range" ? (
          <div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={field.min || 0}
                max={field.max || 100}
                value={value || String(field.min || 0)}
                onChange={(event) => onChange(event.target.value)}
                className="w-full"
              />

              <span className="w-16 rounded-xl bg-slate-100 px-3 py-2 text-center text-sm font-semibold text-slate-700">
                {value || String(field.min || 0)}
              </span>
            </div>
          </div>
        ) : (
          <input
            type={field.type === "email" ? "email" : "text"}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={field.placeholder}
            className={[
              "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950",
              changed ? "border-amber-300 bg-amber-50/30" : "border-slate-300",
            ].join(" ")}
          />
        )}
      </div>
    </div>
  );
}