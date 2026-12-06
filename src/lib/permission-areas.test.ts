import { describe, it, expect } from "vitest";
// Bilerek @/lib/prisma mock'lanmıyor: bu modül prisma import ETMEMELİ (client
// component'lerden de import edilir — prisma'yı sürüklerse client bundle'ı kırar,
// bkz. production build hatası: "Module not found: Can't resolve 'tls'/'net'").
import { EDITABLE_PERMISSION_AREAS } from "./permission-areas";

describe("EDITABLE_PERMISSION_AREAS (prisma'sız modül)", () => {
  it("marketing alanını içerir ve prisma'ya bağımlı değildir (DATABASE_URL olmadan import edilebilir)", () => {
    expect(EDITABLE_PERMISSION_AREAS).toContain("marketing");
  });
});
