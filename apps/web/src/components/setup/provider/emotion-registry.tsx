"use client";

import { useState } from "react";
import { useServerInsertedHTML } from "next/navigation";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";

/**
 * Collects Emotion (Chakra) styles during server rendering and writes them into <head>,
 * instead of inline <style> tags in the body, so server and client HTML match.
 */
export function EmotionRegistry({ children }: { children: React.ReactNode }) {
  const [registry] = useState(() => {
    const cache = createCache({ key: "css" });
    cache.compat = true;
    const insert = cache.insert;
    let names: string[] = [];
    cache.insert = (...args) => {
      const serialized = args[1];
      if (cache.inserted[serialized.name] === undefined) names.push(serialized.name);
      return insert(...args);
    };
    const flush = () => {
      const out = names;
      names = [];
      return out;
    };
    return { cache, flush };
  });

  useServerInsertedHTML(() => {
    const flushed = registry.flush();
    if (flushed.length === 0) return null;
    let css = "";
    for (const name of flushed) {
      const style = registry.cache.inserted[name];
      if (typeof style === "string") css += style;
    }
    return <style key={registry.cache.key} data-emotion={`${registry.cache.key} ${flushed.join(" ")}`} dangerouslySetInnerHTML={{ __html: css }} />;
  });

  return <CacheProvider value={registry.cache}>{children}</CacheProvider>;
}
