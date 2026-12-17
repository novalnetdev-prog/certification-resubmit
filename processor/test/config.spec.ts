describe("Novalnet payment configuration", () => {
  test("uses internal logger and health check defaults", () => {
    jest.isolateModules(() => {
      const { config } = require("../src/config/config");
      expect(config.loggerLevel).toBe("info");
      expect(config.healthCheckTimeout).toBe(5000);
    });
  });

  test.each(["0", "1"])("MB WAY test mode is loaded from the existing environment setting (%s)", (value) => {
    const previous = process.env.NOVALNET_MBWAY_TEST_MODE;
    try {
      process.env.NOVALNET_MBWAY_TEST_MODE = value;
      jest.isolateModules(() => {
        const { config } = require("../src/config/config");
        expect(config.novalnet_MBWAY_TestMode).toBe(value);
      });
    } finally {
      if (previous === undefined) delete process.env.NOVALNET_MBWAY_TEST_MODE;
      else process.env.NOVALNET_MBWAY_TEST_MODE = previous;
    }
  });
});

test("loads configured logger level and health timeout", () => {
  const previous = { LOGGER_LEVEL: process.env.LOGGER_LEVEL, HEALTH_CHECK_TIMEOUT: process.env.HEALTH_CHECK_TIMEOUT };
  try {
    process.env.LOGGER_LEVEL = "debug";
    process.env.HEALTH_CHECK_TIMEOUT = "2500";
    jest.isolateModules(() => {
      const { config } = require("../src/config/config");
      expect(config.loggerLevel).toBe("debug");
      expect(config.healthCheckTimeout).toBe(2500);
    });
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});
