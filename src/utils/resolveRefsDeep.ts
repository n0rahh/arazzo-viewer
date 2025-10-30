export const resolveRefsDeep = (obj: any, components: any): any => {
  if (Array.isArray(obj)) {
    return obj.map((o) => resolveRefsDeep(o, components));
  }

  if (typeof obj === 'object' && obj !== null) {
    if ('$ref' in obj && typeof obj.$ref === 'string') {
      const path = obj.$ref.replace(/^#\/components\//, '').split('/');
      let resolved: any = components;
      for (const key of path) resolved = resolved?.[key];
      if (!resolved) return obj;
      return resolveRefsDeep(resolved, components);
    }

    if ('reference' in obj && typeof obj.reference === 'string' && obj.reference.startsWith('$components.')) {
      const path = obj.reference.replace(/^\$components\./, '').split('.');
      let resolved: any = components;
      for (const key of path) resolved = resolved?.[key];
      if (!resolved) return obj;
      const final = { ...resolved, ...obj };
      delete final.reference;
      return resolveRefsDeep(final, components);
    }

    const out: any = {};
    for (const k in obj) {
      out[k] = resolveRefsDeep(obj[k], components);
    }
    return out;
  }

  return obj;
};