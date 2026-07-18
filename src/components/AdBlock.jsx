import React from 'react';

export default function AdBlock({ format = 'banner' }) {
  const isBanner = format === 'banner';

  const getAdCode = () => {
    if (isBanner) {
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
        srcDoc={getAdCode()}
        width={isBanner ? 728 : 300}
        height={isBanner ? 90 : 250}
        frameBorder="0"
        scrolling="no"
        style={{ maxWidth: '100%' }}
      ></iframe>
    </div>
  );
}
