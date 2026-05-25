import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { saveCookieConsent, trackVisitorEvent } from "../api/privacyApi";
import {
  collectVisitorDeviceInfo,
  getCookieChoice,
  getOrCreateVisitorId,
  hasCookieChoice,
  setCookieChoice,
  stringifyDeviceInfo,
  type CookieChoice,
} from "../utils/visitorPrivacy";

function getBackendErrorMessage(error: any) {
  const data = error?.response?.data;
  const status = error?.response?.status;

  if (typeof data === "string") {
    return `Status ${status}: ${data}`;
  }

  if (data?.message) {
    return `Status ${status}: ${data.message}`;
  }

  if (data?.title) {
    return `Status ${status}: ${data.title}`;
  }

  if (data?.errors) {
    return `Status ${status}: ${JSON.stringify(data.errors)}`;
  }

  if (error?.message) {
    return error.message;
  }

  return "Could not save cookie consent.";
}

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [saving, setSaving] = useState(false);
  const [analyticsAllowed, setAnalyticsAllowed] = useState(true);
  const [locationAllowed, setLocationAllowed] = useState(true);

  useEffect(() => {
    if (!hasCookieChoice()) {
      const timeout = window.setTimeout(() => setVisible(true), 600);
      return () => window.clearTimeout(timeout);
    }

    const currentChoice = getCookieChoice();

    if (currentChoice === "all") {
      trackPageViewSilently();
    }
  }, []);

  const trackPageViewSilently = async () => {
    try {
      const visitorId = getOrCreateVisitorId();

      const info = await collectVisitorDeviceInfo({
        choice: "all",
        includeLocation: false,
      });

      const deviceInfo = stringifyDeviceInfo(info);

      await trackVisitorEvent({
        visitorId,
        eventType: "page_view",
        pageUrl: window.location.href.slice(0, 900),
        deviceInfo,
        extraData: JSON.stringify({
          title: document.title.slice(0, 180),
          referrer: (document.referrer || "").slice(0, 250),
        }),
      });
    } catch (error) {
      console.log("Page view tracking skipped:", error);
    }
  };

  const saveChoice = async (choice: CookieChoice) => {
    setSaving(true);

    const allowAnalytics = choice === "all" ? analyticsAllowed : false;
    const allowLocation = choice === "all" ? locationAllowed : false;

    try {
      const info = await collectVisitorDeviceInfo({
        choice,
        includeLocation: allowLocation,
      });

      const deviceInfo = stringifyDeviceInfo(info);

      console.log("Saving cookie consent payload:", {
        visitorId: info.visitorId,
        necessaryAllowed: true,
        analyticsAllowed: allowAnalytics,
        locationAllowed: allowLocation,
        deviceInfoLength: deviceInfo.length,
      });

      await saveCookieConsent({
        visitorId: info.visitorId,
        necessaryAllowed: true,
        analyticsAllowed: allowAnalytics,
        locationAllowed: allowLocation,
        deviceInfo,
      });

      setCookieChoice(choice);
      setVisible(false);

      toast.success(
        choice === "all"
          ? "Cookie preferences saved."
          : "Necessary cookies saved."
      );

      if (allowAnalytics) {
        try {
          await trackVisitorEvent({
            visitorId: info.visitorId,
            eventType: "page_view",
            pageUrl: window.location.href.slice(0, 900),
            deviceInfo,
            extraData: JSON.stringify({
              title: document.title.slice(0, 180),
              referrer: (document.referrer || "").slice(0, 250),
              consentChoice: choice,
            }),
          });
        } catch (trackingError) {
          console.log("Tracking failed but consent was saved:", trackingError);
        }
      }
    } catch (error) {
      const message = getBackendErrorMessage(error);
      console.log("Cookie consent save error:", error);
      toast.error(message.slice(0, 220));
    } finally {
      setSaving(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[99999] px-4 pb-4 sm:px-6">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="grid gap-4 p-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="inline-flex rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold text-white">
              Privacy & Cookies
            </div>

            <h2 className="mt-3 text-lg font-semibold text-slate-950">
              We use cookies and visitor data to improve this property platform.
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Necessary data includes visitor ID, server IP, device type,
              browser, operating system, screen size, language, timezone and
              consent time. Analytics and location are optional for admin
              reports.
            </p>

            {customize ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked
                      disabled
                      className="mt-1 h-4 w-4"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        Necessary cookies
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Required for security, visitor ID, consent log and
                        device basics.
                      </p>
                    </div>
                  </div>
                </label>

                <label className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={analyticsAllowed}
                      onChange={(event) =>
                        setAnalyticsAllowed(event.target.checked)
                      }
                      className="mt-1 h-4 w-4"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        Analytics
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Track page views, searches, property clicks and contact
                        clicks.
                      </p>
                    </div>
                  </div>
                </label>

                <label className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={locationAllowed}
                      onChange={(event) =>
                        setLocationAllowed(event.target.checked)
                      }
                      className="mt-1 h-4 w-4"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        Location
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Save approximate city/region from IP and precise
                        browser location only if browser permission is accepted.
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
            <button
              type="button"
              disabled={saving}
              onClick={() => saveChoice("all")}
              className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Accept all"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => saveChoice("necessary")}
              className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-slate-950 disabled:opacity-60"
            >
              Necessary only
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => setCustomize((current) => !current)}
              className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-60"
            >
              {customize ? "Hide options" : "Customize"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}