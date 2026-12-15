import type { ChoiceOption } from "./types";

/**
 * Makes and common models for motorcycles, ATVs and mopeds (the MC step,
 * when the plate is unknown). Not complete on purpose: "Anden model" lets
 * the user type any other. Make values are stored with the lead, so never
 * change one; models are stored as the text shown.
 */
const MAKES = [
  "Aprilia", "Baotian", "Benelli", "Beta", "BMW", "Can-Am", "CFMoto", "Ducati",
  "GasGas", "Harley-Davidson", "Honda", "Husqvarna", "Indian", "Kawasaki", "KTM",
  "Kymco", "Moto Guzzi", "MV Agusta", "Niu", "Peugeot", "Piaggio", "Polaris",
  "Royal Enfield", "Super Soco", "Suzuki", "SYM", "TGB", "Triumph", "Vespa",
  "Yamaha", "Zero",
] as const;

function toValue(make: string): string {
  return make.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

const [first, ...rest] = MAKES.map((make): ChoiceOption => ({ value: toValue(make), label: make }));

export const MOTORCYCLE_MAKES: readonly [ChoiceOption, ...ChoiceOption[]] = [
  first,
  ...rest,
  { value: "other", label: "Andet mærke" },
];

export const MOTORCYCLE_MODELS: Readonly<Record<string, readonly string[]>> = {
  aprilia: ["RS 457", "RS 660", "RSV4", "SR 50", "Tuareg 660", "Tuono 660", "Tuono V4"],
  benelli: ["Leoncino", "TRK 502", "TRK 702"],
  bmw: [
    "C 400", "CE 04", "F 750 GS", "F 800 GS", "F 900 R", "F 900 XR", "G 310 GS",
    "G 310 R", "K 1600", "R 1250 GS", "R 1250 RT", "R 1300 GS", "R nineT",
    "S 1000 R", "S 1000 RR", "S 1000 XR",
  ],
  can_am: ["Outlander", "Renegade", "Ryker", "Spyder"],
  cfmoto: ["450MT", "700CL-X", "800MT", "CForce 450", "CForce 625", "CForce 1000"],
  ducati: ["Diavel", "Hypermotard", "Monster", "Multistrada", "Panigale", "Scrambler", "Streetfighter"],
  harley_davidson: [
    "Fat Bob", "Fat Boy", "Heritage Classic", "Nightster", "Pan America",
    "Road Glide", "Road King", "Sportster", "Street Bob", "Street Glide",
  ],
  honda: [
    "Africa Twin", "CB125R", "CB500F", "CB650R", "CBR500R", "CBR650R", "CRF300L",
    "Forza 125", "Gold Wing", "NC750X", "NT1100", "PCX 125", "Rebel 500",
    "Transalp", "X-ADV",
  ],
  husqvarna: ["Norden 901", "Svartpilen 401", "Vitpilen 401"],
  indian: ["Chief", "Chieftain", "FTR", "Scout"],
  kawasaki: ["Ninja 400", "Ninja 650", "Ninja ZX-6R", "Versys 650", "Versys 1000", "Vulcan S", "Z650", "Z900"],
  ktm: ["125 Duke", "390 Adventure", "390 Duke", "790 Duke", "890 Adventure", "890 Duke", "1290 Super Adventure", "1290 Super Duke"],
  kymco: ["Agility", "AK 550", "Downtown", "Like", "MXU", "Super 8"],
  moto_guzzi: ["V7", "V85 TT", "V100 Mandello", "Stelvio"],
  niu: ["MQi", "NQi", "UQi"],
  peugeot: ["Django", "Kisbee", "Speedfight", "Tweet"],
  piaggio: ["Beverly", "Liberty", "Medley", "MP3", "Zip"],
  polaris: ["General", "RZR", "Ranger", "Sportsman"],
  royal_enfield: ["Classic 350", "Continental GT 650", "Himalayan", "Hunter 350", "Interceptor 650", "Meteor 350"],
  super_soco: ["CPx", "CUx", "TC Max"],
  suzuki: ["Burgman", "DL650 V-Strom", "DL1050 V-Strom", "GSX-8S", "GSX-R", "GSX-S750", "GSX-S1000", "SV650"],
  sym: ["Fiddle", "Jet 14", "Orbit", "Symphony"],
  triumph: ["Bonneville", "Speed 400", "Speed Triple", "Street Triple", "Tiger 900", "Tiger 1200", "Trident 660"],
  vespa: ["Elettrica", "GTS 125", "GTS 300", "Primavera", "Sprint"],
  yamaha: [
    "Aerox", "MT-07", "MT-09", "NMAX 125", "R7", "Tenere 700", "Tracer 7",
    "Tracer 9", "TMAX", "XMAX", "XSR700", "XSR900", "YFM Grizzly", "YZF-R125",
  ],
  zero: ["DS", "DSR/X", "FX", "S", "SR/F"],
};
