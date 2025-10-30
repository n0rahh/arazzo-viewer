import { useEffect, useState } from 'react';
import yaml from 'js-yaml';
import {
  createConfig,
  lintFromString,
  bundleFromString,
  stringifyYaml,
} from '@redocly/openapi-core';

export type LintError = {
  message: string;
  line?: number;
  column?: number;
};

type ArazzoFile = any;

const resolveRefsDeep = (obj: any, components: any): any => {
    if (Array.isArray(obj)) return obj.map(o => resolveRefsDeep(o, components));
    if (typeof obj === 'object' && obj !== null) {
        if ('$ref' in obj) {
            const path = obj['$ref'].replace(/^#\/components\//, '').split('/');
            let resolved = components;
            for (const key of path) resolved = resolved?.[key];
            return resolveRefsDeep(resolved, components);
        }
        if ('reference' in obj && typeof obj.reference === 'string' && obj.reference.startsWith('$components.')) {
            const path = obj['reference'].replace(/^\$components\./, '').split('.');
            let resolved = components;
            for (const key of path) resolved = resolved?.[key];
            const final = { ...resolved, ...obj };
            delete final.reference;
            return resolveRefsDeep(final, components); 
        }
        const out: any = {};
        for (const k in obj) out[k] = resolveRefsDeep(obj[k], components);
        return out;
    }
    return obj;
};

const resolveDynamicInputs = (parameter: any, inputsSchema: any): any => {
    if (parameter.value && typeof parameter.value === 'string' && parameter.value.startsWith('$inputs.')) {
        const inputKey = parameter.value.substring('$inputs.'.length); 

        const inputDefinition = inputsSchema?.properties?.[inputKey];

        if (inputDefinition) {
            return {
                ...parameter,
                isDynamicInput: true,
                dynamicSource: parameter.value,
                inputDescription: inputDefinition.description,
                inputType: inputDefinition.type,
                inputFormat: inputDefinition.format,
            };
        }
    }
    return parameter;
};

export const useArazzo = (fileUrl: string) => {
  const [data, setData] = useState<ArazzoFile | null>(null);
  const [lintErrors, setLintErrors] = useState<LintError[] | null>(null);
  const [bundle, setBundle] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadArazzo = async () => {
      setLoading(true);
      try {
        const res = await fetch(fileUrl);
        if (!res.ok) throw new Error(`Failed to fetch file: ${res.statusText}`);
        const text = await res.text();

        const parsed: ArazzoFile = yaml.load(text) as any;

        const config = await createConfig({ extends: ['minimal'], rules: {} }, { configPath: '' });

        const lintResult = await lintFromString({
          source: stringifyYaml(parsed),
          absoluteRef: fileUrl,
          config,
        });
        setLintErrors(lintResult || null);

        const bundleResult = await bundleFromString({
          source: stringifyYaml(parsed),
          absoluteRef: fileUrl,
          config,
        });
        setBundle(bundleResult);

    const resolvedData: ArazzoFile = { ...parsed };

    if (resolvedData.workflows) {
        resolvedData.workflows = resolvedData.workflows.map((wf: any) => {
            if (wf.inputs) {
                wf.inputs = resolveRefsDeep(wf.inputs, parsed.components);
            }
            
            const stepsMap: any = {};
            wf.steps?.forEach((s: any) => (stepsMap[s.stepId] = s));


            wf.steps = wf.steps?.map((s: any) => {
                if (s.parameters) {
                    s.parameters = resolveRefsDeep(s.parameters, parsed.components);

                    s.parameters = s.parameters.map((p: any) => 
                        resolveDynamicInputs(p, wf.inputs)
                    );
                }
                
                return s;
            });

            return wf;
        });
    }
        setData(parsed);
        setLoading(false);
      } catch (err) {
        setError(err as Error);
        setLoading(false);
      }
    };

    loadArazzo();
  }, [fileUrl]);

  return { data, lintErrors, bundle, loading, error };
};
