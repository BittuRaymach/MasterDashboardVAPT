import React, { useEffect } from 'react';

const SeoHeader = ({ title }) => {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return null;
};

export default React.memo(SeoHeader);