// Конфігурація Playwright для командного проєкту.
// baseURL використовується API-тестами (Swagger Petstore).
// UI-тести AcademyBugs мають вказувати повний URL через page.goto('https://academybugs.com/find-bugs/').
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: 'https://petstore.swagger.io/v2',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // firefox та webkit навмисно вимкнені:
    // API-тести створюють і видаляють об'єкти на спільному сервері Petstore,
    // паралельний запуск у кількох рушіях спричиняє конфлікти.
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
