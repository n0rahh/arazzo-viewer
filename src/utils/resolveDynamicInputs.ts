import { resolveRefsDeep } from "./resolveRefsDeep";

export const resolveDynamicInputs = (parameter: any, inputsSchema: any): any => {
  if (
    parameter.value &&
    typeof parameter.value === 'string' &&
    parameter.value.startsWith('$inputs.')
  ) {
    const inputKey = parameter.value.substring('$inputs.'.length);

    const allInputs = inputsSchema || {};
    let inputDefinition: any = null;

    for (const [_, inputObj] of Object.entries(allInputs)) {
      const props = (inputObj as any)?.properties || {};
      if (inputKey in props) {
        inputDefinition = props[inputKey];
        break;
      }
    }

    if (inputDefinition) {
      return {
        ...parameter,
        value: resolveRefsDeep(inputDefinition, inputsSchema),
      };
    }
  }

  return parameter;
};
