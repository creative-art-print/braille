(function () {
  const NPOINT_URL = "https://api.npoint.io/0fa6ad54f46296ccd265";
  const pageKey = (location.pathname || "/").replace(/[^a-zA-Z0-9_-]/g, "_");
  const VISIT_FLAG = "creativeArtVisitLogged_" + pageKey;

  if (sessionStorage.getItem(VISIT_FLAG)) return;

  function getCairoDateKey() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    const y = parts.find(p => p.type === "year")?.value || "1970";
    const m = parts.find(p => p.type === "month")?.value || "01";
    const d = parts.find(p => p.type === "day")?.value || "01";
    return y + "-" + m + "-" + d;
  }

  async function getDeviceSummarySilent() {
    const ua = navigator.userAgent || "";
    let os = "كمبيوتر / غير محدد";
    let deviceType = "كمبيوتر";
    let deviceModel = "";

    if (/iPhone/i.test(ua)) {
      os = "iOS";
      deviceType = "موبايل";
      deviceModel = "iPhone";
    } else if (/iPad/i.test(ua)) {
      os = "iPadOS";
      deviceType = "تابلت";
      deviceModel = "iPad";
    } else if (/Android/i.test(ua)) {
      os = "Android";
      deviceType = "موبايل";
      const match = ua.match(/Android[^;)]*;\s*([^;)]+)\s+Build/i);
      if (match && match[1]) {
        deviceModel = match[1].trim();
      }
    } else if (/Windows/i.test(ua)) {
      os = "Windows";
      deviceType = "كمبيوتر";
    } else if (/Macintosh|Mac OS X/i.test(ua)) {
      os = "macOS";
      deviceType = "كمبيوتر";
    }

    if (!deviceModel && navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === "function") {
      try {
        const hints = await navigator.userAgentData.getHighEntropyValues(["model", "platform"]);
        if (hints && hints.model) {
          deviceModel = hints.model.trim();
        }
        if (hints && hints.platform && os === "كمبيوتر / غير محدد") {
          os = hints.platform;
        }
      } catch (e) {}
    }

    return deviceModel
      ? deviceModel + " (" + os + ")"
      : (deviceType === "موبايل" ? "موبايل " + os : os);
  }

  async function fetchGeoWithTimeout() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch("https://ipwho.is/", {
        cache: "no-store",
        signal: controller.signal
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data && data.success) {
          return {
            country: data.country || "غير محدد",
            city: data.city || data.region || "غير محدد"
          };
        }
      }
    } catch (e) {
      clearTimeout(timer);
    }
    return { country: "غير محدد", city: "غير محدد" };
  }

  async function logSilentVisit() {
    try {
      const [geo, deviceSummary] = await Promise.all([
        fetchGeoWithTimeout(),
        getDeviceSummarySilent()
      ]);

      const res = await fetch(NPOINT_URL, { cache: "no-store" });
      if (!res.ok) return;
      const payload = await res.json();

      const now = new Date();
      const ts = now.getTime();
      const visitEntry = {
        id: "VIS-" + ts + "-" + Math.floor(Math.random() * 1000),
        timestamp: ts,
        country: geo.country,
        city: geo.city,
        device: deviceSummary,
        page: document.title || location.pathname || "الموقع",
        path: location.pathname || "/",
        referrer: document.referrer || "مباشر",
        visitedAt: now.toLocaleString("ar-EG"),
        visitedAtDateKey: getCairoDateKey()
      };

      const existingVisitors = Array.isArray(payload.visitorLogs) ? payload.visitorLogs : [];
      existingVisitors.unshift(visitEntry);
      payload.visitorLogs = existingVisitors.slice(0, 500);

      const saveRes = await fetch(NPOINT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (saveRes.ok) {
        sessionStorage.setItem(VISIT_FLAG, "1");
      }
    } catch (e) {}
  }

  if (document.readyState === "complete") {
    logSilentVisit();
  } else {
    window.addEventListener("load", logSilentVisit, { once: true });
  }
})();