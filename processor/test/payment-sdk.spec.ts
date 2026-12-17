import { getPaymentSDK, AppLogger } from "../src/payment-sdk";
import { log } from "../src/libs/logger";

jest.mock("../src/libs/logger", () => ({
  log: { info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() },
}));
afterEach(() => jest.restoreAllMocks());

test("SDK uses a singleton and logger forwards all supported levels", () => {
  expect(getPaymentSDK()).toBe(getPaymentSDK());
  expect(getPaymentSDK().ctCartService).toBeDefined();
  const logger = new AppLogger();
  logger.debug({}, "debug");
  logger.info({}, "info");
  logger.warn({}, "warning");
  logger.error({}, "error");
  expect(log.debug).toHaveBeenCalledWith("Payment SDK diagnostic", {});
  expect(log.info).toHaveBeenCalledWith("Payment SDK diagnostic", {});
  expect(log.warn).toHaveBeenCalledWith("Payment SDK diagnostic", {});
  expect(log.error).toHaveBeenCalledWith("Payment SDK diagnostic", {});
});

test("SDK diagnostics never forward raw messages or sensitive objects", () => {
  const logger = new AppLogger();
  const sensitive = { checksum: "private-checksum", txn_secret: "private-secret", payment_data: { token: "private-token" } };
  for (const level of ["debug", "info", "warn", "error"] as const) {
    const mock = log[level] as jest.Mock;
    mock.mockClear();
    logger[level](sensitive, "private-response-body");
    expect(mock).toHaveBeenCalledWith("Payment SDK diagnostic", {});
    expect(JSON.stringify(mock.mock.calls)).not.toContain("private-");
  }
});
