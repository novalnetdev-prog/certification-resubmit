import {
  Logger,
  RequestContextData,
  setupPaymentSDK,
} from "@commercetools/connect-payments-sdk";
import { config } from "./config/config";
import {
  getRequestContext,
  updateRequestContext,
} from "./libs/fastify/context/context";
import { log } from "./libs/logger/index";


export class AppLogger implements Logger {
  public debug = (_obj: object, _message: string) => {
    log.debug("Payment SDK diagnostic", {});
  };
  public info = (_obj: object, _message: string) => {
    log.info("Payment SDK diagnostic", {});
  };
  public warn = (_obj: object, _message: string) => {
    log.warn("Payment SDK diagnostic", {});
  };
  public error = (_obj: object, _message: string) => {
    log.error("Payment SDK diagnostic", {});
  };
}

export const appLogger = new AppLogger();


let paymentSDKInstance: ReturnType<typeof setupPaymentSDK> | null = null;


export const getPaymentSDK = () => {

  if (!paymentSDKInstance) {
    if (
      !config.clientId ||
      !config.clientSecret ||
      !config.projectKey ||
      !config.authUrl ||
      !config.apiUrl ||
      !config.sessionUrl ||
      !config.jwksUrl ||
      !config.jwtIssuer ||
      !config.checkoutUrl
    ) {
      throw new Error("Missing required commercetools configuration");
    }

    paymentSDKInstance = setupPaymentSDK({
      apiUrl: config.apiUrl,
      authUrl: config.authUrl,
      checkoutUrl: config.checkoutUrl,
      clientId: config.clientId,
      clientSecret: config.clientSecret,
      projectKey: config.projectKey,
      sessionUrl: config.sessionUrl,
      jwksUrl: config.jwksUrl,
      jwtIssuer: config.jwtIssuer,

      getContextFn: (): RequestContextData => {
        const { correlationId, requestId, authentication } =
          getRequestContext();
        return {
          correlationId: correlationId || "",
          requestId: requestId || "",
          authentication,
        };
      },

      updateContextFn: (context: Partial<RequestContextData>) => {
        const requestContext = Object.assign(
          {},
          context.correlationId ? { correlationId: context.correlationId } : {},
          context.requestId ? { requestId: context.requestId } : {},
          context.authentication
            ? { authentication: context.authentication }
            : {},
        );
        updateRequestContext(requestContext);
      },

      logger: appLogger,
    });
  }

  return paymentSDKInstance;
};

export const paymentSDK = getPaymentSDK();
