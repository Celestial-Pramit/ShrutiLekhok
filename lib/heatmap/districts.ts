/**
 * Canonical 64-district metadata registry matching private.districts in
 * supabase/migrations/20261230190600_reference.sql.
 *
 * Includes Bangla/English names, divisions, and alias normalization for
 * geoBoundaries ADM2 GeoJSON shapeName variations (e.g., Bogra -> BOGURA,
 * Chittagong -> CHATTOGRAM, Comilla -> CUMILLA, Jessore -> JASHORE).
 */

export interface DistrictMeta {
  code: string;
  nameEn: string;
  nameBn: string;
  divisionEn: string;
  divisionBn: string;
}

export const BANGLADESH_DISTRICTS: readonly DistrictMeta[] = [
  // Dhaka Division (13)
  { code: "DHAKA", nameEn: "Dhaka", nameBn: "ঢাকা", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "FARIDPUR", nameEn: "Faridpur", nameBn: "ফরিদপুর", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "GAZIPUR", nameEn: "Gazipur", nameBn: "গাজীপুর", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "GOPALGANJ", nameEn: "Gopalganj", nameBn: "গোপালগঞ্জ", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "KISHOREGANJ", nameEn: "Kishoreganj", nameBn: "কিশোরগঞ্জ", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "MADARIPUR", nameEn: "Madaripur", nameBn: "মাদারীপুর", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "MANIKGANJ", nameEn: "Manikganj", nameBn: "মানিকগঞ্জ", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "MUNSHIGANJ", nameEn: "Munshiganj", nameBn: "মুন্সীগঞ্জ", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "NARAYANGANJ", nameEn: "Narayanganj", nameBn: "নারায়ণগঞ্জ", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "NARSINGDI", nameEn: "Narsingdi", nameBn: "নরসিংদী", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "RAJBARI", nameEn: "Rajbari", nameBn: "রাজবাড়ী", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "SHARIATPUR", nameEn: "Shariatpur", nameBn: "শরীয়তপুর", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  { code: "TANGAIL", nameEn: "Tangail", nameBn: "টাঙ্গাইল", divisionEn: "Dhaka", divisionBn: "ঢাকা" },
  // Chattogram Division (11)
  { code: "BANDARBAN", nameEn: "Bandarban", nameBn: "বান্দরবান", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "BRAHMANBARIA", nameEn: "Brahmanbaria", nameBn: "ব্রাহ্মণবাড়িয়া", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "CHANDPUR", nameEn: "Chandpur", nameBn: "চাঁদপুর", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "CHATTOGRAM", nameEn: "Chattogram", nameBn: "চট্টগ্রাম", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "CUMILLA", nameEn: "Cumilla", nameBn: "কুমিল্লা", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "COXS_BAZAR", nameEn: "Cox's Bazar", nameBn: "কক্সবাজার", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "FENI", nameEn: "Feni", nameBn: "ফেনী", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "KHAGRACHHARI", nameEn: "Khagrachhari", nameBn: "খাগড়াছড়ি", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "LAKSHMIPUR", nameEn: "Lakshmipur", nameBn: "লক্ষ্মীপুর", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "NOAKHALI", nameEn: "Noakhali", nameBn: "নোয়াখালী", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  { code: "RANGAMATI", nameEn: "Rangamati", nameBn: "রাঙ্গামাটি", divisionEn: "Chattogram", divisionBn: "চট্টগ্রাম" },
  // Khulna Division (10)
  { code: "BAGERHAT", nameEn: "Bagerhat", nameBn: "বাগেরহাট", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "CHUADANGA", nameEn: "Chuadanga", nameBn: "চুয়াডাঙ্গা", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "JASHORE", nameEn: "Jashore", nameBn: "যশোর", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "JHENAIDAH", nameEn: "Jhenaidah", nameBn: "ঝিনাইদহ", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "KHULNA", nameEn: "Khulna", nameBn: "খুলনা", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "KUSHTIA", nameEn: "Kushtia", nameBn: "কুষ্টিয়া", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "MAGURA", nameEn: "Magura", nameBn: "মাগুরা", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "MEHERPUR", nameEn: "Meherpur", nameBn: "মেহেরপুর", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "NARAIL", nameEn: "Narail", nameBn: "নড়াইল", divisionEn: "Khulna", divisionBn: "খুলনা" },
  { code: "SATKHIRA", nameEn: "Satkhira", nameBn: "সাতক্ষীরা", divisionEn: "Khulna", divisionBn: "খুলনা" },
  // Rajshahi Division (8)
  { code: "BOGURA", nameEn: "Bogura", nameBn: "বগুড়া", divisionEn: "Rajshahi", divisionBn: "রাজশাহী" },
  { code: "CHAPAINAWABGANJ", nameEn: "Chapainawabganj", nameBn: "চাঁপাইনবাবগঞ্জ", divisionEn: "Rajshahi", divisionBn: "রাজশাহী" },
  { code: "JOYPURHAT", nameEn: "Joypurhat", nameBn: "জয়পুরহাট", divisionEn: "Rajshahi", divisionBn: "রাজশাহী" },
  { code: "NAOGAON", nameEn: "Naogaon", nameBn: "নওগাঁ", divisionEn: "Rajshahi", divisionBn: "রাজশাহী" },
  { code: "NATORE", nameEn: "Natore", nameBn: "নাটোর", divisionEn: "Rajshahi", divisionBn: "রাজশাহী" },
  { code: "PABNA", nameEn: "Pabna", nameBn: "পাবনা", divisionEn: "Rajshahi", divisionBn: "রাজশাহী" },
  { code: "RAJSHAHI", nameEn: "Rajshahi", nameBn: "রাজশাহী", divisionEn: "Rajshahi", divisionBn: "রাজশাহী" },
  { code: "SIRAJGANJ", nameEn: "Sirajganj", nameBn: "সিরাজগঞ্জ", divisionEn: "Rajshahi", divisionBn: "রাজশাহী" },
  // Rangpur Division (8)
  { code: "DINAJPUR", nameEn: "Dinajpur", nameBn: "দিনাজপুর", divisionEn: "Rangpur", divisionBn: "রংপুর" },
  { code: "GAIBANDHA", nameEn: "Gaibandha", nameBn: "গাইবান্ধা", divisionEn: "Rangpur", divisionBn: "রংপুর" },
  { code: "KURIGRAM", nameEn: "Kurigram", nameBn: "কুড়িগ্রাম", divisionEn: "Rangpur", divisionBn: "রংপুর" },
  { code: "LALMONIRHAT", nameEn: "Lalmonirhat", nameBn: "লালমনিরহাট", divisionEn: "Rangpur", divisionBn: "রংপুর" },
  { code: "NILPHAMARI", nameEn: "Nilphamari", nameBn: "নীলফামারী", divisionEn: "Rangpur", divisionBn: "রংপুর" },
  { code: "PANCHAGARH", nameEn: "Panchagarh", nameBn: "পঞ্চগড়", divisionEn: "Rangpur", divisionBn: "রংপুর" },
  { code: "RANGPUR", nameEn: "Rangpur", nameBn: "রংপুর", divisionEn: "Rangpur", divisionBn: "রংপুর" },
  { code: "THAKURGAON", nameEn: "Thakurgaon", nameBn: "ঠাকুরগাঁও", divisionEn: "Rangpur", divisionBn: "রংপুর" },
  // Barishal Division (6)
  { code: "BARGUNA", nameEn: "Barguna", nameBn: "বরগুনা", divisionEn: "Barishal", divisionBn: "বরিশাল" },
  { code: "BARISHAL", nameEn: "Barishal", nameBn: "বরিশাল", divisionEn: "Barishal", divisionBn: "বরিশাল" },
  { code: "BHOLA", nameEn: "Bhola", nameBn: "ভোলা", divisionEn: "Barishal", divisionBn: "বরিশাল" },
  { code: "JHALAKATHI", nameEn: "Jhalakathi", nameBn: "ঝালকাঠি", divisionEn: "Barishal", divisionBn: "বরিশাল" },
  { code: "PATUAKHALI", nameEn: "Patuakhali", nameBn: "পটুয়াখালী", divisionEn: "Barishal", divisionBn: "বরিশাল" },
  { code: "PIROJPUR", nameEn: "Pirojpur", nameBn: "পিরোজপুর", divisionEn: "Barishal", divisionBn: "বরিশাল" },
  // Sylhet Division (4)
  { code: "HABIGANJ", nameEn: "Habiganj", nameBn: "হবিগঞ্জ", divisionEn: "Sylhet", divisionBn: "সিলেট" },
  { code: "MOULVIBAZAR", nameEn: "Moulvibazar", nameBn: "মৌলভীবাজার", divisionEn: "Sylhet", divisionBn: "সিলেট" },
  { code: "SUNAMGANJ", nameEn: "Sunamganj", nameBn: "সুনামগঞ্জ", divisionEn: "Sylhet", divisionBn: "সিলেট" },
  { code: "SYLHET", nameEn: "Sylhet", nameBn: "সিলেট", divisionEn: "Sylhet", divisionBn: "সিলেট" },
  // Mymensingh Division (4)
  { code: "JAMALPUR", nameEn: "Jamalpur", nameBn: "জামালপুর", divisionEn: "Mymensingh", divisionBn: "ময়মনসিংহ" },
  { code: "MYMENSINGH", nameEn: "Mymensingh", nameBn: "ময়মনসিংহ", divisionEn: "Mymensingh", divisionBn: "ময়মনসিংহ" },
  { code: "NETROKONA", nameEn: "Netrokona", nameBn: "নেত্রকোণা", divisionEn: "Mymensingh", divisionBn: "ময়মনসিংহ" },
  { code: "SHERPUR", nameEn: "Sherpur", nameBn: "শেরপুর", divisionEn: "Mymensingh", divisionBn: "ময়মনসিংহ" },
] as const;

export const DISTRICT_BY_CODE = new Map<string, DistrictMeta>(
  BANGLADESH_DISTRICTS.map((d) => [d.code, d]),
);

const DISTRICT_ALIASES: Record<string, string> = {
  BARISAL: "BARISHAL",
  BOGRA: "BOGURA",
  BRAHAMANBARIA: "BRAHMANBARIA",
  CHITTAGONG: "CHATTOGRAM",
  COMILLA: "CUMILLA",
  COXSBAZAR: "COXS_BAZAR",
  "COX'S BAZAR": "COXS_BAZAR",
  "COXS BAZAR": "COXS_BAZAR",
  JESSORE: "JASHORE",
  JHALOKATI: "JHALAKATHI",
  JHALOKATHI: "JHALAKATHI",
  MAULVIBAZAR: "MOULVIBAZAR",
  NAWABGANJ: "CHAPAINAWABGANJ",
  "CHAPAI NAWABGANJ": "CHAPAINAWABGANJ",
  NETRAKONA: "NETROKONA",
};

/**
 * Normalizes any raw district name (e.g., GeoJSON shapeName, alternate spelling,
 * or DB code) into the canonical private.districts.code identifier.
 */
export function normalizeDistrictCode(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, " ");
  if (DISTRICT_BY_CODE.has(cleaned)) return cleaned;
  const underscored = cleaned.replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  if (DISTRICT_BY_CODE.has(underscored)) return underscored;
  const alias = DISTRICT_ALIASES[cleaned] ?? DISTRICT_ALIASES[underscored];
  if (alias && DISTRICT_BY_CODE.has(alias)) return alias;
  return null;
}

export function getDistrictMeta(code: string): DistrictMeta | undefined {
  return DISTRICT_BY_CODE.get(code.toUpperCase());
}
