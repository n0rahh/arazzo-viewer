import { describe, it, expect, vi } from 'vitest';
import { resolveDynamicInputs } from '../resolveDynamicInputs';

vi.mock('../resolveRefsDeep', () => ({
  resolveRefsDeep: vi.fn((obj) => obj),
}));

describe('resolveDynamicInputs', () => {
  const components = {
    apply_coupon_input: {
      properties: {
        my_pet_tags: { type: 'array', items: { type: 'string' }, description: 'tags desc' },
        store_id: { type: 'string', description: 'store id' },
      },
    },
  };

  it('should replace $inputs.* with actual definition', () => {
    const param = { name: 'tags', value: '$inputs.my_pet_tags' };
    const result = resolveDynamicInputs(param, components);
    expect(result.value).toEqual({ type: 'array', items: { type: 'string' }, description: 'tags desc' });
  });

  it('should leave parameter unchanged if no $inputs prefix', () => {
    const param = { name: 'tags', value: 'staticValue' };
    const result = resolveDynamicInputs(param, components);
    expect(result).toEqual(param);
  });

  it('should leave parameter unchanged if key not in components', () => {
    const param = { name: 'tags', value: '$inputs.nonexistent' };
    const result = resolveDynamicInputs(param, components);
    expect(result).toEqual(param);
  });
});
