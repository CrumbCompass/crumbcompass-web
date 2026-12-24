import { useCallback, useEffect, useState } from 'react';
import apiClient from '../services/api';
import { buildCatalogue } from '../models/catalogue';
import { keepReady, useScoresVersion } from './scoresVersion';

const PAGE = 100; // the API's max limit

// shortcut: the whole catalogue is read in the browser; move search to the API
// when there are more than a few hundred products.
const readAll = async (path) => {
  const all = [];
  for (let skip = 0; ; skip += PAGE) {
    const page = await apiClient.get(`${path}?skip=${skip}&limit=${PAGE}`, true);
    all.push(...page);
    if (page.length < PAGE) return all;
  }
};

const EMPTY = buildCatalogue({});

// status: 'loading' | 'ready' | 'error'. api.js caches the calls for five minutes.
export const useCatalogue = (enabled = true) => {
  const [state, setState] = useState({ status: 'loading', catalogue: EMPTY });

  const version = useScoresVersion();

  const load = useCallback(async () => {
    try {
      const [bakeries, products, categories] = await Promise.all([
        readAll('/bakeries/'),
        readAll('/products/'),
        apiClient.get('/categories/', true),
      ]);
      setState({ status: 'ready', catalogue: buildCatalogue({ bakeries, products, categories }) });
    } catch {
      setState(keepReady({ status: 'error', catalogue: EMPTY }));
    }
  }, []);

  useEffect(() => {
    if (enabled) load();
  }, [enabled, load, version]);

  const retry = () => {
    setState({ status: 'loading', catalogue: EMPTY });
    load();
  };

  return { ...state, retry };
};
