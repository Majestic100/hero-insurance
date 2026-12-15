/**
 * Common car models per make (the values in car-brands.ts), for the model
 * dropdown on the car step when the plate is unknown. Not complete on
 * purpose: "Anden model" lets the user type any other model. The model is
 * stored as the text shown here, so a list can change without breaking
 * stored leads. Makes without a list get a plain text field.
 */
export const CAR_MODELS: Readonly<Record<string, readonly string[]>> = {
  alfa_romeo: ["Giulia", "Giulietta", "Junior", "MiTo", "Stelvio", "Tonale"],
  audi: [
    "A1", "A3", "A4", "A5", "A6", "A7", "A8", "e-tron", "e-tron GT", "Q2", "Q3",
    "Q4 e-tron", "Q5", "Q6 e-tron", "Q7", "Q8", "Q8 e-tron", "TT",
  ],
  bmw: [
    "1-serie", "2-serie", "3-serie", "4-serie", "5-serie", "6-serie", "7-serie",
    "8-serie", "i3", "i4", "i5", "i7", "iX", "iX1", "iX2", "iX3", "X1", "X2",
    "X3", "X4", "X5", "X6", "X7", "Z4",
  ],
  byd: ["Atto 2", "Atto 3", "Dolphin", "Dolphin Surf", "Han", "Seal", "Seal U", "Sealion 7", "Tang"],
  citroen: [
    "Berlingo", "C1", "C3", "C3 Aircross", "C4", "C4 X", "C5", "C5 Aircross",
    "C5 X", "ë-C3", "ë-C4", "Jumpy", "SpaceTourer",
  ],
  cupra: ["Born", "Formentor", "Leon", "Tavascan", "Terramar"],
  dacia: ["Duster", "Jogger", "Logan", "Sandero", "Spring"],
  ds: ["DS 3", "DS 4", "DS 7", "DS 9"],
  fiat: ["500", "500e", "500X", "600", "Doblo", "Ducato", "Grande Panda", "Panda", "Punto", "Tipo"],
  ford: [
    "B-Max", "C-Max", "EcoSport", "Explorer", "Fiesta", "Focus", "Galaxy", "Ka",
    "Kuga", "Mondeo", "Mustang", "Mustang Mach-E", "Puma", "Ranger", "S-Max",
    "Tourneo", "Transit",
  ],
  honda: ["Civic", "CR-V", "e", "e:Ny1", "HR-V", "Jazz", "ZR-V"],
  hyundai: [
    "Bayon", "i10", "i20", "i30", "i40", "Inster", "Ioniq", "Ioniq 5", "Ioniq 6",
    "Kona", "Santa Fe", "Tucson",
  ],
  jaguar: ["E-Pace", "F-Pace", "F-Type", "I-Pace", "XE", "XF"],
  jeep: ["Avenger", "Compass", "Grand Cherokee", "Renegade", "Wrangler"],
  kia: [
    "Ceed", "EV3", "EV6", "EV9", "Niro", "Picanto", "ProCeed", "Rio", "Sorento",
    "Soul", "Sportage", "Stonic", "XCeed",
  ],
  land_rover: [
    "Defender", "Discovery", "Discovery Sport", "Range Rover", "Range Rover Evoque",
    "Range Rover Sport", "Range Rover Velar",
  ],
  lexus: ["CT", "ES", "IS", "LBX", "NX", "RX", "RZ", "UX"],
  lynk_and_co: ["01", "02"],
  mazda: ["2", "3", "6", "CX-3", "CX-30", "CX-5", "CX-60", "CX-80", "MX-30", "MX-5"],
  mercedes_benz: [
    "A-Klasse", "B-Klasse", "C-Klasse", "CLA", "CLS", "E-Klasse", "EQA", "EQB",
    "EQC", "EQE", "EQS", "G-Klasse", "GLA", "GLB", "GLC", "GLE", "GLS",
    "S-Klasse", "V-Klasse", "Vito", "Sprinter",
  ],
  mg: ["3", "4", "5", "Cyberster", "HS", "Marvel R", "MG4", "S5", "ZS"],
  mini: ["Aceman", "Clubman", "Cooper", "Countryman", "Paceman"],
  mitsubishi: ["ASX", "Colt", "Eclipse Cross", "L200", "Outlander", "Space Star"],
  nissan: ["Ariya", "Juke", "Leaf", "Micra", "Navara", "Note", "Qashqai", "X-Trail"],
  opel: [
    "Adam", "Astra", "Combo", "Corsa", "Crossland", "Frontera", "Grandland",
    "Insignia", "Karl", "Meriva", "Mokka", "Vivaro", "Zafira",
  ],
  peugeot: [
    "107", "108", "206", "207", "208", "308", "407", "408", "508", "2008",
    "3008", "5008", "Partner", "Rifter", "Traveller", "e-208", "e-2008",
  ],
  polestar: ["2", "3", "4"],
  porsche: ["911", "Cayenne", "Macan", "Panamera", "Taycan"],
  renault: [
    "5", "Arkana", "Austral", "Captur", "Clio", "Espace", "Kadjar", "Kangoo",
    "Megane", "Megane E-Tech", "Scenic", "Scenic E-Tech", "Symbioz", "Twingo",
    "Zoe",
  ],
  seat: ["Alhambra", "Arona", "Ateca", "Ibiza", "Leon", "Mii", "Tarraco"],
  skoda: [
    "Citigo", "Elroq", "Enyaq", "Fabia", "Kamiq", "Karoq", "Kodiaq", "Octavia",
    "Rapid", "Roomster", "Scala", "Superb", "Yeti",
  ],
  smart: ["#1", "#3", "ForFour", "ForTwo"],
  subaru: ["Crosstrek", "Forester", "Impreza", "Outback", "Solterra", "XV"],
  suzuki: ["Across", "Baleno", "Celerio", "Ignis", "Jimny", "S-Cross", "Swace", "Swift", "Vitara"],
  tesla: ["Model 3", "Model S", "Model X", "Model Y"],
  toyota: [
    "Aygo", "Aygo X", "bZ4X", "C-HR", "Camry", "Corolla", "Corolla Cross",
    "Corolla Touring Sports", "GR86", "Highlander", "Hilux", "Land Cruiser",
    "Prius", "Proace", "RAV4", "Supra", "Yaris", "Yaris Cross",
  ],
  volkswagen: [
    "Amarok", "Arteon", "Caddy", "California", "Caravelle", "Golf", "ID.3",
    "ID.4", "ID.5", "ID.7", "ID. Buzz", "Multivan", "Passat", "Polo", "Sharan",
    "T-Cross", "T-Roc", "Taigo", "Tiguan", "Touareg", "Touran", "Transporter",
    "up!",
  ],
  volvo: [
    "C40", "EC40", "EX30", "EX40", "EX90", "S60", "S90", "V40", "V60", "V90",
    "XC40", "XC60", "XC90",
  ],
  xpeng: ["G6", "G9", "P7"],
  zeekr: ["001", "7X", "X"],
};
