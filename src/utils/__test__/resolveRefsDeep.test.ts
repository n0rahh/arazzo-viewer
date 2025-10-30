import { describe, it, expect } from 'vitest';
import { resolveRefsDeep } from '../resolveRefsDeep';

describe('resolveRefsDeep', () => {
  it('should return primitives as is', () => {
    expect(resolveRefsDeep(42, {})).toBe(42);
    expect(resolveRefsDeep('hello', {})).toBe('hello');
  });

  it('should resolve $ref from components', () => {
    const obj = { $ref: '#/components/inputs/my_input' };
    const components = {
      inputs: {
        my_input: { type: 'string', description: 'A test input' },
      },
    };
    const resolved = resolveRefsDeep(obj, components);
    expect(resolved).toEqual({ type: 'string', description: 'A test input' });
  });

  it('should resolve nested objects with $ref', () => {
    const obj = { param: { $ref: '#/components/inputs/my_input' } };
    const components = {
      inputs: { my_input: { type: 'string', description: 'A test input' } },
    };
    const resolved = resolveRefsDeep(obj, components);
    expect(resolved.param).toEqual({ type: 'string', description: 'A test input' });
  });

  it('should resolve reference starting with $components.', () => {
    const obj = { reference: '$components.inputs.my_input', extra: true };
    const components = {
      inputs: { my_input: { type: 'number', description: 'num input' } },
    };
    const resolved = resolveRefsDeep(obj, components);
    expect(resolved).toEqual({ type: 'number', description: 'num input', extra: true });
  });

  it('should handle arrays of objects with $ref', () => {
    const obj = [{ $ref: '#/components/inputs/my_input' }];
    const components = {
      inputs: { my_input: { type: 'string' } },
    };
    const resolved = resolveRefsDeep(obj, components);
    expect(resolved).toEqual([{ type: 'string' }]);
  });

  it('should return original object if $ref not found', () => {
    const obj = { $ref: '#/components/inputs/nonexistent' };
    const components = { inputs: {} };
    const resolved = resolveRefsDeep(obj, components);
    expect(resolved).toEqual(obj);
  });
});
