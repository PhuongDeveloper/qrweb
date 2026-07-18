import React, { useState, useEffect } from 'react';

export default function AdBlock({ format = 'banner' }) {
  const isBanner = format === 'banner';
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const getAdCode = () => {
    if (isBanner) {
      if (isMobile) {
        // 320x50 cho Mobile
        return `<html><body style="margin:0;padding:0;overflow:hidden;display:flex;justify-content:center;align-items:center;">
<script>
  atOptions = {
    'key' : 'bb2646b39ae22324acd0746625756ed3',
    'format' : 'iframe',
    'height' : 50,
    'width' : 320,
    'params' : {}
  };
</script>
<script src="https://www.highperformanceformat.com/bb2646b39ae22324acd0746625756ed3/invoke.js"></script>
</body></html>`;
      } else {
        // 728x90 cho Desktop
        return `<html><body style="margin:0;padding:0;overflow:hidden;display:flex;justify-content:center;align-items:center;">
<script>
  atOptions = {
    'key' : '1f8d59504aa21187f13f3698b1227ea6',
    'format' : 'iframe',
    'height' : 90,
    'width' : 728,
    'params' : {}
  };
</script>
<script src="https://www.highperformanceformat.com/1f8d59504aa21187f13f3698b1227ea6/invoke.js"></script>
</body></html>`;
      }
    } else {
      return `<html><body style="margin:0;padding:0;overflow:hidden;display:flex;justify-content:center;align-items:center;">
<script>
  atOptions = {
    'key' : 'f4906f333d2d6d5ae2ab9b4f50cd485f',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script src="https://www.highperformanceformat.com/f4906f333d2d6d5ae2ab9b4f50cd485f/invoke.js"></script>
</body></html>`;
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', margin: '1rem 0', width: '100%', overflow: 'hidden' }}>
      <iframe
        key={isMobile ? 'mobile' : 'desktop'}
        srcDoc={getAdCode()}
        width={isBanner ? (isMobile ? 320 : 728) : 300}
        height={isBanner ? (isMobile ? 50 : 90) : 250}
        frameBorder="0"
        scrolling="no"
        style={{ maxWidth: '100%' }}
      ></iframe>
    </div>
  );
}
