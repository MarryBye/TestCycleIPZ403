const { test, expect } = require('@playwright/test');
const { use } = require('../playwright.config');

const API_BASE_URL = use.baseURL;
const PET_URL = `${API_BASE_URL}/pet`;

function uniquePetId() {
  return Date.now() * 1000 + Math.floor(Math.random() * 1000);
}

test('AUTOTEST-API-PET: POST, GET, PUT, DELETE і GET 404', async ({ request }) => {
  const petId = uniquePetId();
  const pet = {
    id: petId,
    category: { id: 1, name: 'QA' },
    name: `Playwright pet ${petId}`,
    photoUrls: ['https://example.com/pet-photo.jpg'],
    tags: [{ id: 1, name: 'playwright' }],
    status: 'available',
  };
  let cleanupNeeded = false;

  try {
    const createResponse = await request.post(PET_URL, { data: pet });
    expect(createResponse.status()).toBe(200);
    cleanupNeeded = true;
    expect(await createResponse.json()).toMatchObject(pet);

    const getResponse = await request.get(`${PET_URL}/${petId}`);
    expect(getResponse.status()).toBe(200);
    expect(await getResponse.json()).toMatchObject(pet);

    const updatedPet = { ...pet, name: `Updated Playwright pet ${petId}`, status: 'sold' };
    const updateResponse = await request.put(PET_URL, { data: updatedPet });
    expect(updateResponse.status()).toBe(200);
    expect(await updateResponse.json()).toMatchObject(updatedPet);

    const updatedGetResponse = await request.get(`${PET_URL}/${petId}`);
    expect(updatedGetResponse.status()).toBe(200);
    expect(await updatedGetResponse.json()).toMatchObject(updatedPet);

    const deleteResponse = await request.delete(`${PET_URL}/${petId}`);
    expect(deleteResponse.status()).toBe(200);
    cleanupNeeded = false;

    const missingResponse = await request.get(`${PET_URL}/${petId}`);
    expect(missingResponse.status()).toBe(404);
    expect(await missingResponse.json()).toMatchObject({ message: 'Pet not found' });
  } finally {
    if (cleanupNeeded) {
      const cleanupResponse = await request.delete(`${PET_URL}/${petId}`);
      expect([200, 404]).toContain(cleanupResponse.status());
    }
  }
});

test('AUTOTEST-API-PET: GET /pet/findByStatus і GET неіснуючого Pet з 404', async ({ request }) => {
  const statusResponse = await request.get(`${PET_URL}/findByStatus?status=available`);
  expect(statusResponse.status()).toBe(200);
  expect(Array.isArray(await statusResponse.json())).toBe(true);

  const missingResponse = await request.get(`${PET_URL}/${uniquePetId()}`);
  expect(missingResponse.status()).toBe(404);
  expect(await missingResponse.json()).toMatchObject({ message: 'Pet not found' });
});
