import { useEffect, useState } from 'react';
import yaml from 'js-yaml';
import {
  createConfig,
  lintFromString,
  bundleFromString,
  stringifyYaml,
} from '@redocly/openapi-core';

type LintError = {
  message: string;
  line?: number;
  column?: number;
};

export const useArazzo = (fileUrl: string) => {
  const [data, setData] = useState<any | null>(null);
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

        const parsed = yaml.load(text);
        setData(parsed);

        const config = await createConfig(
          { extends: ['minimal'], rules: {} },
          { configPath: '' }
        );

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
