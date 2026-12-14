import { dataOf } from '@src/api/base.api';
import { FieldsApi } from '@src/api/fields.api';
import type { Field } from '@src/api/types';
import { buildField, buildUser } from '@src/data/factories';
import { expect, test } from '@src/fixtures';

test.describe('Fields API', () => {
  test('farmer can create, update and delete a field', { tag: '@smoke' }, async ({ fieldsApi, testUser }) => {
    const newField = buildField({ area: 12.5 });

    const field = await test.step('create a field', async () => {
      const response = await fieldsApi.create(newField);
      expect(response.status()).toBe(201);
      const created = await dataOf<Field>(response);
      expect(created).toMatchObject({ ...newField, userId: testUser.id });
      return created;
    });

    await test.step('new field is on the farmer list', async () => {
      const fields = await dataOf<Field[]>(await fieldsApi.list());
      expect(fields).toContainEqual(expect.objectContaining({ id: field.id, name: newField.name }));
    });

    await test.step('update the field area', async () => {
      const response = await fieldsApi.update(field.id, { area: 20 });
      expect(response.status()).toBe(200);
      expect(await dataOf<Field>(response)).toMatchObject({ id: field.id, name: newField.name, area: 20 });
    });

    await test.step('delete the field', async () => {
      expect((await fieldsApi.remove(field.id)).status()).toBe(200);
      const fields = await dataOf<Field[]>(await fieldsApi.list());
      expect(fields.map((f) => f.id)).not.toContain(field.id);
    });
  });

  test('farmer cannot see or change a field of another farmer', async ({
    fieldsApi,
    authApi,
    request,
    userRegistry,
  }) => {
    const otherField = await test.step('another farmer creates a field', async () => {
      const otherUser = buildUser();
      const { token } = await dataOf<{ token: string }>(await authApi.register(otherUser));
      userRegistry.track(otherUser);
      return dataOf<Field>(await new FieldsApi(request, token).create(buildField()));
    });

    await test.step('the field is not on my list', async () => {
      const myFields = await dataOf<Field[]>(await fieldsApi.list());
      expect(myFields.map((f) => f.id)).not.toContain(otherField.id);
    });

    await test.step('I cannot update it', async () => {
      const response = await fieldsApi.update(otherField.id, { name: 'Taken over' });
      expect(response.status()).toBe(404);
    });
  });

  test('field with a negative area is rejected', async ({ fieldsApi }) => {
    test.info().annotations.push({
      type: 'known bug',
      description: 'API accepts negative area and empty name (returns 201). Expected 400.',
    });
    test.fail();

    const response = await fieldsApi.create(buildField({ area: -5 }));
    expect(response.status()).toBe(400);
  });
});
