import { CAR_MAKES } from "./forms/car-brands";

/**
 * Makes with a logo in public/images/car-makes/<value>.svg, from Simple
 * Icons 16.42 (one colour). Only used to show visitors their own car, never
 * as a sign of cooperation. A make that is not here gets the car icon.
 */
const WITH_LOGO: ReadonlySet<string> = new Set([
  "aston_martin",
  "audi",
  "bentley",
  "bmw",
  "cadillac",
  "chevrolet",
  "chrysler",
  "citroen",
  "dacia",
  "ds",
  "ferrari",
  "fiat",
  "ford",
  "honda",
  "hyundai",
  "jeep",
  "kia",
  "lamborghini",
  "lucid",
  "maserati",
  "mazda",
  "mclaren",
  "mg",
  "mini",
  "mitsubishi",
  "nissan",
  "opel",
  "peugeot",
  "polestar",
  "porsche",
  "renault",
  "rolls_royce",
  "seat",
  "skoda",
  "smart",
  "subaru",
  "suzuki",
  "tesla",
  "toyota",
  "volkswagen",
  "volvo",
]);

/** "CITROËN" and "Citroen", "MERCEDES BENZ" and "Mercedes-Benz" are the same. */
function simplify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** The logo for a car as the register names it ("VOLKSWAGEN GOLF 1.5 (2019)"). */
export function carMakeLogo(vehicle: string | undefined): string | undefined {
  if (!vehicle) return undefined;
  // The register sometimes writes "VW".
  const name = `${simplify(vehicle).replace(/^vw /, "volkswagen ")} `;
  const make = CAR_MAKES.find(
    ({ value, label }) => WITH_LOGO.has(value) && name.startsWith(`${simplify(label)} `),
  );
  return make && `/images/car-makes/${make.value}.svg`;
}
