import { useState, useEffect } from 'react';

export const useChongRungTimKiem = (giaTriGoc, doTreMs = 400) => {
  const [giaTriSauTre, setGiaTriSauTre] = useState(giaTriGoc);

  useEffect(() => {
    const maHenGio = window.setTimeout(() => {
      setGiaTriSauTre(giaTriGoc);
    }, doTreMs);

    return () => {
      window.clearTimeout(maHenGio);
    };
  }, [giaTriGoc, doTreMs]);

  return giaTriSauTre;
};
