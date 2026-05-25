export type RabwahMuhallaOption = {
  name: string;
  aliases: string[];
  latitude: number;
  longitude: number;
};

export type GeocodeResult = {
  success: boolean;
  latitude: number;
  longitude: number;
  displayName: string;
  source: "exact_address" | "muhalla_center" | "city_center";
  message: string;
};

export const RABWAH_CENTER = {
  latitude: 31.7554,
  longitude: 72.9146,
};

type BaseMuhalla = {
  name: string;
  aliases?: string[];
  latitude: number;
  longitude: number;
  directions?: boolean;
};

const DIRECTION_VARIANTS = [
  { label: "Sharqi", alias: "East", lat: 0.0002, lng: 0.0035 },
  { label: "Gharbi", alias: "West", lat: -0.0002, lng: -0.0035 },
  { label: "Janoobi", alias: "South", lat: -0.003, lng: 0.0001 },
  { label: "Shumali", alias: "North", lat: 0.003, lng: -0.0001 },
  { label: "Wasti", alias: "Central", lat: 0, lng: 0 },
];

const BASE_RABWAH_MUHALLAS: BaseMuhalla[] = [
  {
    name: "Abbas Nagar",
    aliases: ["Abbas Nagar Rabwah", "Abbas Nagar Chenab Nagar"],
    latitude: 31.7644,
    longitude: 72.9102,
    directions: true,
  },
  {
    name: "Ahmad Nagar",
    aliases: ["Ahmed Nagar", "Ahmad Nagar Rabwah", "Ahmad Nagar Chenab Nagar"],
    latitude: 31.7662,
    longitude: 72.9195,
    directions: true,
  },
  {
    name: "Aqsa Road Area",
    aliases: ["Aqsa Road", "Aqsa Road Rabwah"],
    latitude: 31.7529,
    longitude: 72.9182,
  },
  {
    name: "Bab-ul-Abwab",
    aliases: ["Babul Abwab", "Bab ul Abwab", "Babul-Abwab"],
    latitude: 31.7485,
    longitude: 72.9095,
    directions: true,
  },
  {
    name: "Basheer Abad",
    aliases: ["Bashir Abad", "Basheerabad", "Bashirabad"],
    latitude: 31.7621,
    longitude: 72.9028,
    directions: true,
  },
  {
    name: "Buyut-ul-Hamd",
    aliases: ["Buyutul Hamd", "Buyut ul Hamd", "Buyut-ul-Hamd Rabwah"],
    latitude: 31.7428,
    longitude: 72.9192,
    directions: true,
  },
  {
    name: "Chenab Hills",
    aliases: ["Chenab Hills Rabwah", "Chenab Hills Chenab Nagar"],
    latitude: 31.7481,
    longitude: 72.9296,
  },
  {
    name: "Christian Colony",
    aliases: ["Christian Colony Rabwah", "Christian Colony Chenab Nagar"],
    latitude: 31.7591,
    longitude: 72.9016,
    directions: true,
  },
  {
    name: "Dar-ul-Aloom",
    aliases: ["Darul Aloom", "Dar-ul-Uloom", "Darul Uloom", "Dar ul Aloom"],
    latitude: 31.7541,
    longitude: 72.9113,
    directions: true,
  },
  {
    name: "Dar-ul-Barakat",
    aliases: ["Darul Barakat", "Dar-ul-Barkat", "Darul Barkat"],
    latitude: 31.7571,
    longitude: 72.9163,
    directions: true,
  },
  {
    name: "Dar-ul-Fazal",
    aliases: ["Darul Fazal", "Dar-ul-Fazl", "Darul Fazl"],
    latitude: 31.7603,
    longitude: 72.9143,
    directions: true,
  },
  {
    name: "Dar-ul-Futuh",
    aliases: ["Darul Futuh", "Dar-ul-Fatuh", "Darul Fatuh"],
    latitude: 31.7597,
    longitude: 72.9203,
    directions: true,
  },
  {
    name: "Dar-ul-Nasr",
    aliases: ["Darul Nasr", "Dar-ul-Nasar", "Darul Nasar"],
    latitude: 31.7515,
    longitude: 72.9167,
    directions: true,
  },
  {
    name: "Dar-ul-Rahmat",
    aliases: ["Darul Rahmat", "Dar-ul-Rehmat", "Darul Rehmat"],
    latitude: 31.7558,
    longitude: 72.9211,
    directions: true,
  },
  {
    name: "Dar-ul-Sadar",
    aliases: ["Darul Sadar", "Dar-ul-Sadr", "Darul Sadr"],
    latitude: 31.7582,
    longitude: 72.9084,
    directions: true,
  },
  {
    name: "Dar-ul-Shukr",
    aliases: ["Darul Shukr", "Dar-ul-Shukar", "Darul Shukar"],
    latitude: 31.7535,
    longitude: 72.9045,
    directions: true,
  },
  {
    name: "Dar-ul-Yaman",
    aliases: ["Darul Yaman", "Dar-ul-Yumn", "Darul Yumn"],
    latitude: 31.7477,
    longitude: 72.9167,
    directions: true,
  },
  {
    name: "Dar-ul-Ziafat",
    aliases: ["Darul Ziafat", "Dar ul Ziafat"],
    latitude: 31.7609,
    longitude: 72.9065,
    directions: true,
  },
  {
    name: "Factory Area",
    aliases: ["Factory Area Rabwah", "Factory Area Chenab Nagar"],
    latitude: 31.7439,
    longitude: 72.9056,
    directions: true,
  },
  {
    name: "Factory Area Ahmad",
    aliases: ["Factory Area Ahmed", "Factory Ahmad Area"],
    latitude: 31.7428,
    longitude: 72.9028,
    directions: true,
  },
  {
    name: "Factory Area Salam",
    aliases: ["Factory Salam Area"],
    latitude: 31.7448,
    longitude: 72.9086,
    directions: true,
  },
  {
    name: "Gol Bazaar",
    aliases: ["Gol Bazar", "Gol Bazaar Rabwah", "Gol Bazar Rabwah"],
    latitude: 31.7554,
    longitude: 72.9139,
  },
  {
    name: "Inter Road Area",
    aliases: ["Inter Road", "Inter Road Rabwah"],
    latitude: 31.7573,
    longitude: 72.9184,
  },
  {
    name: "Kahkashan Colony",
    aliases: ["Kahkashan Colony Rabwah"],
    latitude: 31.7667,
    longitude: 72.9062,
    directions: true,
  },
  {
    name: "Masroor Plaza Area",
    aliases: ["Masroor Plaza", "Masroor Plaza Rabwah"],
    latitude: 31.7549,
    longitude: 72.9134,
  },
  {
    name: "Muslim Colony",
    aliases: ["Muslim Colony Rabwah"],
    latitude: 31.7616,
    longitude: 72.9238,
    directions: true,
  },
  {
    name: "Naseerabad",
    aliases: ["Naseer Abad", "Naseerabad Rabwah", "Naseer Abad Rabwah"],
    latitude: 31.7645,
    longitude: 72.9258,
    directions: true,
  },
  {
    name: "Nasir Abad",
    aliases: ["NasirAbad", "Nasirabad", "Nasir Abad Rabwah"],
    latitude: 31.7625,
    longitude: 72.9298,
    directions: true,
  },
  {
    name: "Nusrat Abad",
    aliases: ["NusratAbad", "Nusratabad", "Nusrat Abad Rabwah"],
    latitude: 31.7685,
    longitude: 72.9142,
    directions: true,
  },
  {
    name: "Quarters Tehrik-e-Jadid",
    aliases: ["Tehrik-e-Jadid Quarters", "Tahrik-e-Jadid Quarters"],
    latitude: 31.7577,
    longitude: 72.9109,
  },
  {
    name: "Rahman Colony",
    aliases: ["Rehman Colony", "Rahman Colony Rabwah", "Rehman Colony Rabwah"],
    latitude: 31.7526,
    longitude: 72.9293,
    directions: true,
  },
  {
    name: "Railway Road Area",
    aliases: ["Railway Road", "Railway Road Rabwah"],
    latitude: 31.7607,
    longitude: 72.9006,
  },
  {
    name: "Shakoor Park",
    aliases: ["Shakoor Park Rabwah"],
    latitude: 31.7504,
    longitude: 72.9258,
    directions: true,
  },
  {
    name: "Tahir Abad",
    aliases: ["TahirAbad", "Tahirabad", "Tahir Abad Rabwah"],
    latitude: 31.7477,
    longitude: 72.9004,
    directions: true,
  },
];

export function normalizeLocationText(value?: string) {
  if (!value) return "";

  return value
    .trim()
    .toLowerCase()
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .replaceAll(".", " ")
    .replaceAll(",", " ")
    .replace(/\s+/g, " ");
}

function createDirectionVariants(item: BaseMuhalla): RabwahMuhallaOption[] {
  if (!item.directions) {
    return [
      {
        name: item.name,
        aliases: item.aliases || [],
        latitude: item.latitude,
        longitude: item.longitude,
      },
    ];
  }

  const variants: RabwahMuhallaOption[] = [
    {
      name: item.name,
      aliases: item.aliases || [],
      latitude: item.latitude,
      longitude: item.longitude,
    },
  ];

  DIRECTION_VARIANTS.forEach((direction) => {
    variants.push({
      name: `${item.name} ${direction.label}`,
      aliases: [
        `${item.name} ${direction.alias}`,
        ...(item.aliases || []).map((alias) => `${alias} ${direction.label}`),
        ...(item.aliases || []).map((alias) => `${alias} ${direction.alias}`),
      ],
      latitude: Number((item.latitude + direction.lat).toFixed(7)),
      longitude: Number((item.longitude + direction.lng).toFixed(7)),
    });
  });

  return variants;
}

function uniqueByName(items: RabwahMuhallaOption[]) {
  const map = new Map<string, RabwahMuhallaOption>();

  items.forEach((item) => {
    const key = normalizeLocationText(item.name);

    if (!map.has(key)) {
      map.set(key, item);
    }
  });

  return Array.from(map.values());
}

export const RABWAH_MUHALLAS: RabwahMuhallaOption[] = uniqueByName(
  BASE_RABWAH_MUHALLAS.flatMap((item) => createDirectionVariants(item))
).sort((a, b) => a.name.localeCompare(b.name));

export const RABWAH_MUHALLA_NAMES = RABWAH_MUHALLAS.map((item) => item.name);

function scoreMuhalla(item: RabwahMuhallaOption, query: string) {
  const names = [item.name, ...item.aliases].map(normalizeLocationText);
  const cleanName = normalizeLocationText(item.name);

  if (names.some((name) => name === query)) return 0;
  if (names.some((name) => name.startsWith(query))) return 1;

  const queryWords = query.split(" ").filter(Boolean);

  if (
    queryWords.length > 1 &&
    names.some((name) => queryWords.every((word) => name.includes(word)))
  ) {
    return 2;
  }

  if (names.some((name) => name.includes(query))) return 3;
  if (cleanName.charAt(0) === query.charAt(0)) return 4;

  return 99;
}

export function findRabwahMuhalla(value?: string) {
  const cleanValue = normalizeLocationText(value);

  if (!cleanValue) return null;

  const scored = RABWAH_MUHALLAS.map((item) => ({
    item,
    score: scoreMuhalla(item, cleanValue),
  }))
    .filter((item) => item.score < 99)
    .sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      return a.item.name.localeCompare(b.item.name);
    });

  return scored[0]?.item || null;
}

export function searchRabwahMuhallas(query?: string, limit = 12) {
  const cleanQuery = normalizeLocationText(query);

  if (!cleanQuery) {
    return [];
  }

  return RABWAH_MUHALLAS.map((item) => ({
    item,
    score: scoreMuhalla(item, cleanQuery),
  }))
    .filter((item) => item.score < 99)
    .sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      return a.item.name.localeCompare(b.item.name);
    })
    .map((item) => item.item)
    .slice(0, limit);
}

export function getMuhallaCoordinates(muhalla?: string) {
  const found = findRabwahMuhalla(muhalla);

  if (!found) {
    return {
      latitude: RABWAH_CENTER.latitude,
      longitude: RABWAH_CENTER.longitude,
      displayName: "Rabwah / Chenab Nagar",
      source: "city_center" as const,
    };
  }

  return {
    latitude: found.latitude,
    longitude: found.longitude,
    displayName: found.name,
    source: "muhalla_center" as const,
  };
}

function buildAddressQuery(city?: string, muhalla?: string, address?: string) {
  const parts = [
    address?.trim(),
    muhalla?.trim(),
    city?.trim() || "Rabwah",
    "Chenab Nagar",
    "Punjab",
    "Pakistan",
  ].filter(Boolean);

  return parts.join(", ");
}

export async function geocodeRabwahPropertyLocation({
  city,
  muhalla,
  address,
}: {
  city?: string;
  muhalla?: string;
  address?: string;
}): Promise<GeocodeResult> {
  const fallback = getMuhallaCoordinates(muhalla);
  const hasAddress = Boolean(address && address.trim().length >= 3);
  const hasMuhalla = Boolean(muhalla && muhalla.trim().length >= 2);

  if (!hasAddress && !hasMuhalla) {
    return {
      success: true,
      latitude: RABWAH_CENTER.latitude,
      longitude: RABWAH_CENTER.longitude,
      displayName: "Rabwah / Chenab Nagar",
      source: "city_center",
      message:
        "Using Rabwah center. Type muhalla or address for better accuracy.",
    };
  }

  const query = buildAddressQuery(city, muhalla, address);

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("q", query);

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return {
        success: true,
        latitude: fallback.latitude,
        longitude: fallback.longitude,
        displayName: fallback.displayName,
        source: fallback.source,
        message: "Exact address not found. Using muhalla center.",
      };
    }

    const data = (await response.json()) as Array<{
      lat?: string;
      lon?: string;
      display_name?: string;
    }>;

    const first = data[0];

    if (!first?.lat || !first?.lon) {
      return {
        success: true,
        latitude: fallback.latitude,
        longitude: fallback.longitude,
        displayName: fallback.displayName,
        source: fallback.source,
        message: "Exact address not found. Using muhalla center.",
      };
    }

    return {
      success: true,
      latitude: Number(first.lat),
      longitude: Number(first.lon),
      displayName: first.display_name || query,
      source: "exact_address",
      message: "Exact map location found.",
    };
  } catch (error) {
    console.log("Geocode error:", error);

    return {
      success: true,
      latitude: fallback.latitude,
      longitude: fallback.longitude,
      displayName: fallback.displayName,
      source: fallback.source,
      message: "Map search unavailable. Using muhalla center.",
    };
  }
}