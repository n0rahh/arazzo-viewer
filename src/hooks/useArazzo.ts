import { useEffect, useState } from 'react';
import yaml from 'js-yaml';
import {
  createConfig,
  lintFromString,
  bundleFromString,
  stringifyYaml,
} from '@redocly/openapi-core';
import { resolveRefsDeep } from '../utils/resolveRefsDeep';
import { resolveDynamicInputs } from '../utils/resolveDynamicImports';

export type LintError = {
  message: string;
  line?: number;
  column?: number;
};

type ArazzoFile = any;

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

        const resolved = resolveRefsDeep(parsed, parsed.components);

        if (resolved.workflows) {
          resolved.workflows = resolved.workflows.map((wf: any) => {
            if (wf.inputs) {
              wf.inputs = resolveRefsDeep(wf.inputs, parsed.components);
            }

            wf.steps = wf.steps?.map((s: any) => {
              if (s.parameters) {
                s.parameters = resolveRefsDeep(s.parameters, parsed.components);
                s.parameters = s.parameters.map((p: any) =>
                  resolveDynamicInputs(p, parsed.components.inputs)
                );
              }
              return s;
            });

            return wf;
          });
        }

        setData(resolved);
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
