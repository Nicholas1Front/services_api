import { beforeEach, describe, expect, it, jest } from "@jest/globals";

interface ServiceRecord {
  id: string;
  ownerId: string;
}

const findById = jest.fn<(id: string) => Promise<ServiceRecord | null>>();
const update = jest.fn<
  (id: string, data: { title?: string; description?: string | null; status?: string }) => Promise<ServiceRecord>
>();
const remove = jest.fn<(id: string) => Promise<{ id: string }>>();

jest.unstable_mockModule("./services.repository.js", () => ({
  servicesRepository: {
    findById,
    update,
    delete: remove,
  },
}));

jest.unstable_mockModule("../dashboard/dashboard.cache.js", () => ({
  invalidateDashboardCache: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
}));

const { servicesService } = await import("./services.service.js");

const service: ServiceRecord = { id: "service-1", ownerId: "owner-1" };
const serviceOwner = { id: "owner-1", name: "Owner", email: "owner@example.com", role: "DEVELOPER" as const };
const adminOther = { id: "admin-2", name: "Admin", email: "admin@example.com", role: "ADMIN" as const };

describe("servicesService ownership permissions", () => {
  beforeEach(() => {
    findById.mockReset();
    update.mockReset();
    remove.mockReset();
    findById.mockResolvedValue(service);
    update.mockResolvedValue(service);
    remove.mockResolvedValue({ id: service.id });
  });

  it("allows only the service owner to update it", async () => {
    await expect(
      servicesService.updateService(adminOther, service.id, { title: "Changed" }),
    ).rejects.toMatchObject({ statusCode: 403, code: "FORBIDDEN" });

    expect(update).not.toHaveBeenCalled();

    await expect(
      servicesService.updateService(serviceOwner, service.id, { title: "Changed" }),
    ).resolves.toEqual(service);

    expect(update).toHaveBeenCalledWith(service.id, { title: "Changed" });
  });

  it("allows only the service owner to delete it", async () => {
    await expect(
      servicesService.deleteService(adminOther, service.id),
    ).rejects.toMatchObject({ statusCode: 403, code: "FORBIDDEN" });

    expect(remove).not.toHaveBeenCalled();

    await expect(
      servicesService.deleteService(serviceOwner, service.id),
    ).resolves.toEqual({ id: service.id });

    expect(remove).toHaveBeenCalledWith(service.id);
  });
});
