import { getUpcomingFerry } from "../src/utils";
import { EtaDb } from "../src/type";

const serviceDayMap = {
  "287": ["0", "1", "1", "1", "1", "1", "0"], // Mon to Fri
  "319": ["0", "1", "1", "1", "1", "1", "1"], // Mon to Sat
  "448": ["1", "0", "0", "0", "0", "0", "0"], // Sun and public holidays
} as EtaDb["serviceDayMap"];

const freq = {
  "287": { "1830": null },
  "319": { "1800": null, "1900": null, "2430": null, "2530": null },
  "448": { "1815": null, "2430": null, "2700": null },
};

const upcoming = (now: string, hours = 3) =>
  getUpcomingFerry({
    holidays: ["20270101"],
    serviceDayMap,
    freq,
    date: new Date(`${now}+08:00`),
  }).filter(
    (v) => Date.parse(v) - Date.parse(`${now}+08:00`) < hours * 3600 * 1000,
  );

describe("getUpcomingFerry", () => {
  it("keeps the previous day's late sailings after midnight", () => {
    // Thursday night into Friday 1 Jan, a public holiday
    expect(upcoming("2027-01-01T00:05:00")).toEqual([
      "2027-01-01T00:30:00.000+08:00",
      "2027-01-01T01:30:00.000+08:00",
    ]);
    // the holiday night into Saturday
    expect(upcoming("2027-01-02T00:05:00")).toEqual([
      "2027-01-02T00:30:00.000+08:00",
      "2027-01-02T03:00:00.000+08:00",
    ]);
  });

  it("merges every service that runs that day", () => {
    expect(upcoming("2026-12-31T17:50:00")).toEqual([
      "2026-12-31T18:00:00.000+08:00",
      "2026-12-31T18:30:00.000+08:00",
      "2026-12-31T19:00:00.000+08:00",
    ]);
  });

  it("uses only the services of that day", () => {
    expect(upcoming("2027-01-02T17:50:00")).toEqual([
      "2027-01-02T18:00:00.000+08:00",
      "2027-01-02T19:00:00.000+08:00",
    ]);
    expect(upcoming("2027-01-03T17:50:00")).toEqual([
      "2027-01-03T18:15:00.000+08:00",
    ]);
  });

  it("keeps a sailing until its minute is over", () => {
    expect(upcoming("2026-12-31T18:00:45", 0.1)).toEqual([
      "2026-12-31T18:00:00.000+08:00",
    ]);
  });
});
