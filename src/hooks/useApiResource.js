import { useEffect, useState } from 'react';

const loading = { status: 'loading', data: null };

export function useApiResource(load, argument) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let current = true;

    load(argument).then(data => {
      if (current) setResult({ load, argument, attempt, status: 'ready', data });
    }).catch(() => {
      if (current) setResult({ load, argument, attempt, status: 'error', data: null });
    });

    return () => { current = false; };
  }, [load, argument, attempt]);

  const matches = result?.load === load && result.argument === argument && result.attempt === attempt;
  return {
    ...(matches ? result : loading),
    retry: () => setAttempt(count => count + 1),
  };
}
