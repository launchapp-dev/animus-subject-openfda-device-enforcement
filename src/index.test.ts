import { describe, expect, it } from "vitest";
import {
  classificationKey,
  labelsFromRecord,
  matchesConfiguredFilters,
  matchesFilters,
  nativeStatus,
  normalized,
  parseOpenFdaDate,
  parseRecallSubjectId,
  priorityFromRecord,
  quoteSearchValue,
  recallNumberFromRecord,
  recallSubjectId,
  statusFromRecord,
  subjectFromRecord,
} from "./index";

const config = {
  apiUrl: "https://api.fda.gov",
  search: "product_description:catheter",
  limit: 50,
};

const record = {
  event_id: "99277",
  recall_number: "Z-1234-2025",
  status: "Ongoing",
  classification: "Class II",
  product_type: "Devices",
  product_description: "Hemodialysis catheter kit distributed to hospitals",
  product_quantity: "120 kits",
  reason_for_recall: "Packaging may contain an incorrectly sized catheter component.",
  recalling_firm: "Example Medical Devices LLC",
  distribution_pattern: "Distributed nationwide in the United States.",
  address_1: "200 Device Park",
  state: "MN",
  city: "Minneapolis",
  country: "United States",
  postal_code: "55401",
  voluntary_mandated: "Voluntary: Firm initiated",
  initial_firm_notification: "Letter",
  report_date: "20250507",
  recall_initiation_date: "20250421",
  center_classification_date: "20250501",
  code_info: "Lot ABC123",
  more_code_info: "UDI examples are included in the firm notice.",
  openfda: {},
};

describe("openFDA device enforcement helpers", () => {
  it("builds ids", () => {
    expect(recallSubjectId("Z-1234-2025")).toBe("openfda.device_enforcement:Z-1234-2025");
    expect(parseRecallSubjectId("openfda.device_enforcement:Z-1234-2025")).toBe("Z-1234-2025");
    expect(quoteSearchValue('F "quoted"')).toBe('"F \\"quoted\\""');
  });

  it("maps records to subjects", () => {
    const subject = subjectFromRecord(config, record, "2026-05-29T16:00:00Z");
    expect(subject.id).toBe("openfda.device_enforcement:Z-1234-2025");
    expect(subject.kind).toBe("openfda.device_enforcement");
    expect(subject.title).toBe("Class II: Hemodialysis catheter kit distributed to hospitals");
    expect(subject.status).toBe("in-progress");
    expect(subject.native_status).toBe("ongoing");
    expect(subject.assignee).toBe("Example Medical Devices LLC");
    expect(subject.priority).toBe(1);
    expect(subject.custom?.recall_number).toBe("Z-1234-2025");
    expect(subject.custom?.more_code_info).toContain("UDI");
  });

  it("extracts enforcement fields", () => {
    expect(recallNumberFromRecord(record)).toBe("Z-1234-2025");
    expect(normalized("Class II")).toBe("class-ii");
    expect(classificationKey(record)).toBe("class-ii");
    expect(nativeStatus(record)).toBe("ongoing");
    expect(statusFromRecord(record)).toBe("in-progress");
    expect(statusFromRecord({ ...record, status: "Completed" })).toBe("done");
    expect(statusFromRecord({ ...record, status: "Ongoing", classification: "Class I" })).toBe("blocked");
    expect(priorityFromRecord({ ...record, classification: "Class III" })).toBe(2);
  });

  it("labels and filters records", () => {
    expect(labelsFromRecord(config, record)).toEqual([
      "openfda",
      "device-enforcement",
      "ongoing",
      "search:product_description:catheter",
      "classification:class-ii",
      "status:ongoing",
      "product_type:Devices",
      "country:United States",
      "state:MN",
      "firm:Example Medical Devices LLC",
      "report_year:2025",
    ]);
    expect(matchesConfiguredFilters({ ...config, localClassification: "Class II", localStatus: "ongoing" }, record)).toBe(true);
    expect(matchesConfiguredFilters({ ...config, localClassification: "Class I" }, record)).toBe(false);
    expect(matchesConfiguredFilters({ ...config, localQuery: "catheter" }, record)).toBe(true);
    expect(matchesFilters(config, record, { labels_all: ["openfda", "device-enforcement", "ongoing"] })).toBe(true);
  });

  it("normalizes openFDA dates", () => {
    expect(parseOpenFdaDate("20250507")).toBe("2025-05-07T00:00:00.000Z");
    expect(parseOpenFdaDate(undefined)).toBeUndefined();
  });
});
