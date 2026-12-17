import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const lookupVehicle = vi.fn();
const configured = vi.fn(() => true);
vi.mock("@/lib/integrations/license-plate/motorapi", () => ({
  lookupVehicle: (...args: unknown[]) => lookupVehicle(...args),
  isLicensePlateLookupConfigured: () => configured(),
}));

const lookupBuilding = vi.fn();
vi.mock("@/lib/integrations/bbr/building", () => ({
  lookupBuilding: (...args: unknown[]) => lookupBuilding(...args),
}));

const { formConfig } = await import("@/config/forms");
const { addBbrSources, addRegistryData } = await import("./registry-data");

const values = {
  insuranceTypes: ["car", "travel"],
  car: { hasLicensePlate: "yes", licensePlate: "AB12345" },
  travel: { tripType: "annual" },
};

describe("addRegistryData", () => {
  beforeEach(() => {
    lookupVehicle.mockReset();
    configured.mockReturnValue(true);
  });

  it("saves the vehicle under the insurance's answers, looked up on the server", async () => {
    lookupVehicle.mockResolvedValue({ make: "Toyota", model: "Yaris" });
    const result = await addRegistryData(formConfig, values);
    expect(lookupVehicle).toHaveBeenCalledWith("AB12345", { timeoutMs: 3000 });
    expect(result.car).toMatchObject({
      licensePlate: "AB12345",
      registry: {
        licensePlate: { source: "motorapi", vehicle: { make: "Toyota", model: "Yaris" } },
      },
    });
    // The input is not changed.
    expect(values.car).not.toHaveProperty("registry");
  });

  it("saves the lead without vehicle data when the lookup fails or finds nothing", async () => {
    lookupVehicle.mockRejectedValue(new Error("MotorAPI answered 500"));
    const failed = await addRegistryData(formConfig, values);
    expect(failed.car).not.toHaveProperty("registry");

    lookupVehicle.mockResolvedValue(null);
    expect((await addRegistryData(formConfig, values)).car).not.toHaveProperty("registry");
  });

  it("skips unselected insurances and does nothing when not configured", async () => {
    await addRegistryData(formConfig, { ...values, insuranceTypes: ["travel"] });
    expect(lookupVehicle).not.toHaveBeenCalled();

    configured.mockReturnValue(false);
    expect(await addRegistryData(formConfig, values)).toBe(values);
    expect(lookupVehicle).not.toHaveBeenCalled();
  });
});

describe("addBbrSources", () => {
  const ADDRESS = { id: "0a3f5097-146a-32b8-e044-0003ba298018", text: "Tretommervej 30A, 8240 Risskov" };

  it("records per home fact whether it is BBR's, changed or the customer's", async () => {
    lookupBuilding.mockResolvedValue({ buildYear: 1963, livingArea: 176, roofType: "hard", houseType: "detached" });
    const house = { address: ADDRESS, buildYear: 1963, livingArea: 180, roofType: "hard", houseType: "detached" };
    const result = await addBbrSources(formConfig, { insuranceTypes: ["house"], house });
    expect(lookupBuilding).toHaveBeenCalledWith(ADDRESS.id);
    expect(result.house).toMatchObject({
      registry: {
        bbr: {
          source: "bbr",
          origin: { buildYear: "bbr", livingArea: "changed", roofType: "bbr", houseType: "bbr" },
        },
      },
    });
  });

  it("marks facts BBR did not have as the customer's, and skips typed addresses", async () => {
    lookupBuilding.mockReset();
    lookupBuilding.mockResolvedValue({ residenceType: "apartment" });
    const homeContents = { address: ADDRESS, residenceType: "apartment", livingArea: 72, tenure: "tenant" };
    const result = await addBbrSources(formConfig, { insuranceTypes: ["home_contents"], home_contents: homeContents });
    expect((result.home_contents as { registry: { bbr: { origin: unknown } } }).registry.bbr.origin).toEqual({
      residenceType: "bbr",
      livingArea: "customer",
      tenure: "customer",
    });

    lookupBuilding.mockReset();
    const typed = { insuranceTypes: ["house"], house: { address: { text: "Ny Vej 1, 9999 Nyby" } } };
    expect(await addBbrSources(formConfig, typed)).toBe(typed);
    expect(lookupBuilding).not.toHaveBeenCalled();
  });
});
