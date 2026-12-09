import 'dotenv/config';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://localhost:3001';
const apiBaseURL = process.env.API_BASE_URL || 'http://localhost:8090';
const demoAppRoot =
  process.env.DEMO_APP_ROOT ||
  path.resolve(process.cwd(), '..', '..', 'demo-app-qa-main');
const isLocalURL = (url: string) =>
  ['localhost', '127.0.0.1', '::1'].includes(new URL(url).hostname);
const shouldStartLocalStack =
  !process.env.CI &&
  isLocalURL(baseURL) &&
  isLocalURL(apiBaseURL) &&
  existsSync(path.join(demoAppRoot, 'code', 'demo-app-ui', 'package.json'));

function findJavaHome(): string | undefined {
  const temurinRoot = process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, 'Programs', 'Temurin')
    : undefined;
  const temurinJavaHome =
    temurinRoot && existsSync(temurinRoot)
      ? readdirSync(temurinRoot)
          .filter((directory) => /^jdk-21/i.test(directory))
          .sort()
          .reverse()
          .map((directory) => path.join(temurinRoot, directory))
          .find((directory) =>
            existsSync(path.join(directory, 'bin', 'java.exe')),
          )
      : undefined;

  return temurinJavaHome || process.env.JAVA_HOME;
}

const javaHome = shouldStartLocalStack ? findJavaHome() : undefined;
if (shouldStartLocalStack && !javaHome) {
  throw new Error(
    'Local app startup requires JDK 21. Set JAVA_HOME or install Temurin 21.',
  );
}

const localServiceEnv = {
  ...process.env,
  JAVA_HOME: javaHome || process.env.JAVA_HOME || '',
  PATH: javaHome
    ? `${path.join(javaHome, 'bin')};${process.env.PATH || ''}`
    : process.env.PATH || '',
};

const webServer = shouldStartLocalStack
  ? [
      {
        command:
          'mvn spring-boot:run -Dspring-boot.run.profiles=contract-test -Dmaven.test.skip=true',
        cwd: path.join(demoAppRoot, 'code', 'claims-service'),
        url: 'http://127.0.0.1:8080/v3/api-docs',
        timeout: 240_000,
        reuseExistingServer: !process.env.CI,
        env: localServiceEnv,
      },
      {
        command:
          'mvn spring-boot:run -Dspring-boot.run.profiles=contract-test -Dmaven.test.skip=true',
        cwd: path.join(demoAppRoot, 'code', 'bff-service'),
        url: 'http://127.0.0.1:8090/v3/api-docs',
        timeout: 240_000,
        reuseExistingServer: !process.env.CI,
        env: {
          ...localServiceEnv,
          CLAIMS_SERVICE_URL: 'http://127.0.0.1:8080',
          KAFKA_CONSUMER_AUTO_STARTUP: 'false',
        },
      },
      {
        command:
          'npm run generate:api && npm run dev -- --hostname 127.0.0.1 --port 3001',
        cwd: path.join(demoAppRoot, 'code', 'demo-app-ui'),
        url: 'http://127.0.0.1:3001/login',
        timeout: 240_000,
        reuseExistingServer: !process.env.CI,
        env: {
          ...process.env,
          NEXT_PUBLIC_BFF_URL: 'http://127.0.0.1:8090',
          JAVA_HOME: javaHome || process.env.JAVA_HOME || '',
          PATH: localServiceEnv.PATH || '',
        },
      },
    ]
  : undefined;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  outputDir: 'test-results/artifacts',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000
  },
  webServer,
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ],
  metadata: { apiBaseURL: apiBaseURL || 'not-configured' }
});
