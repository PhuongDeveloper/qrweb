import React from 'react';

export default function AdBlock({ format = 'banner' }) {
  const isBanner = format === 'banner';
  const className = isBanner ? 'ad-slot-banner' : 'ad-slot-box';
  const label = isBanner ? 'Quảng cáo (728 x 90)' : 'Quảng cáo (300 x 250)';

  return (
    <div className={`ad-slot ${className}`}>
      <span>{label}</span>
    </div>
  );
}
