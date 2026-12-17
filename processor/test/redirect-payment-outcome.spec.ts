import { fixture, reference, tid, transaction, gateway, respond } from "./utils/payment-service-fixtures";

describe("verified redirect payment outcome", () => {
  test.each([
    ["PAYPAL", 94, "Besteller hat Transaktion abgebrochen", "cancelled"],
    ["IDEAL", "94", "Besteller hat Transaktion abgebrochen", "cancelled"],
    ["CREDITCARD", 406007, "Kreditkartenzahlung nicht möglich: Karte abgelaufen", "failed"],
  ])("%s preserves verified failure code %s and original message", async (method, code, message, expected) => {
    fixture.mockPayment.transactions = [transaction("Pending")];
    const response = gateway("FAILURE", { payment_type: method, amount: 0, status_code: code }, "FAILURE");
    Object.assign(response.result, { status_code: code, status_text: message });
    respond(response);
    expect(await fixture.service.verifyRedirectFailure("payment", reference, tid, "de")).toEqual({ status: expected, message });
    expect(fixture.mockPayment.transactions[0].state).toBe("Failure");
    expect(fixture.mockPayment.transactions[0].custom.fields.transactionComments).toContain(message);
  });

  test("successful lookup uses transaction error rather than generic OK", async () => {
    fixture.mockPayment.transactions = [transaction("Pending")];
    respond(gateway("FAILURE", { status_text: "Declined by provider" }));
    expect(await fixture.service.verifyRedirectFailure("payment", reference, tid, "en")).toEqual({ status: "failed", message: "Declined by provider" });
  });

  test("lookup failure without transaction cannot mark payment failed", async () => {
    fixture.mockPayment.transactions = [transaction("Pending")];
    respond({ result: { status: "FAILURE", status_code: 94 } });
    expect(await fixture.service.verifyRedirectFailure("payment", reference, tid, "en")).toBeUndefined();
    expect(fixture.mockPayment.transactions[0].state).toBe("Pending");
  });
});
