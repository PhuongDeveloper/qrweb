import React, { useEffect, useRef } from 'react';
import qrcode from 'qrcode-generator';

export default function QRCanvasRenderer({
  text,
  mode,
  imageSrc,
  shape,
  size = 500,
  color = '#000000',
  placeholder = null  // Nội dung hiển thị khi chưa có dữ liệu QR hợp lệ
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, size, size);

    // Nếu không có text hợp lệ -> vẽ màn hình chờ hướng dẫn
    if (!text) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, size, size);

      // Khung bo góc
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      const pad = 24;
      ctx.strokeRect(pad, pad, size - pad * 2, size - pad * 2);
      ctx.setLineDash([]);

      // Icon QR dạng văn bản
      ctx.fillStyle = '#cbd5e1';
      ctx.font = `bold ${size * 0.16}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('QR', size / 2, size / 2 - size * 0.1);

      // Dòng hướng dẫn
      const msg = placeholder || 'Nhập thông tin để tạo mã QR';
      ctx.fillStyle = '#94a3b8';
      ctx.font = `${size * 0.045}px sans-serif`;
      ctx.fillText(msg, size / 2, size / 2 + size * 0.14);
      return;
    }

    const qrText = text;

    // Tạo mã QR (Level H - 30% sửa lỗi)
    const qr = qrcode(0, 'H');
    qr.addData(qrText);
    qr.make();

    const moduleCount = qr.getModuleCount();
    const cellSize = size / moduleCount;

    // Vùng 7x7 Finder Pattern nguyên bản
    const isStrictFinder = (row, col) => {
      if (row < 7 && col < 7) return true;
      if (row < 7 && col >= moduleCount - 7) return true;
      if (row >= moduleCount - 7 && col < 7) return true;
      return false;
    };

    // Vẽ 3 Finder Pattern chuẩn tỷ lệ 100% nhưng KHÔNG CÓ viền trắng to tướng 8x8
    // Việc bỏ viền trắng 8x8 sẽ làm cho các ô định vị trông nhỏ gọn và hòa nhập vào ảnh hơn rất nhiều
    const drawFinderPatterns = () => {
      const drawSingleFinder = (startRow, startCol) => {
        const fpStartRow = startRow === 0 ? 0 : moduleCount - 7;
        const fpStartCol = startCol === 0 ? 0 : moduleCount - 7;

        const centerX = (fpStartCol + 3.5) * cellSize;
        const centerY = (fpStartRow + 3.5) * cellSize;

        // Bạn có thể tùy chỉnh kích thước ở biến scale này (Ví dụ: 0.9 là thu nhỏ 10%, 1.0 là gốc)
        // Lưu ý: Chỉnh số này quá nhỏ (dưới 0.85) có thể làm máy quét không đọc được.
        const scale = 1.0;

        const outerBlackSize = 7 * cellSize * scale;
        const innerWhiteSize = 5 * cellSize * scale;
        const centerBlackSize = 3 * cellSize * scale;

        // Khối đen ngoài cùng
        ctx.fillStyle = color;
        ctx.fillRect(centerX - outerBlackSize / 2, centerY - outerBlackSize / 2, outerBlackSize, outerBlackSize);

        // Khối trắng bên trong
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(centerX - innerWhiteSize / 2, centerY - innerWhiteSize / 2, innerWhiteSize, innerWhiteSize);

        // Khối đen tâm
        ctx.fillStyle = color;
        ctx.fillRect(centerX - centerBlackSize / 2, centerY - centerBlackSize / 2, centerBlackSize, centerBlackSize);
      };

      // Vẽ 3 góc
      drawSingleFinder(0, 0);
      drawSingleFinder(0, moduleCount - 7);
      drawSingleFinder(moduleCount - 7, 0);
    };

    const drawStandardQR = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);

      ctx.fillStyle = color;
      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (qr.isDark(row, col)) {
            ctx.fillRect(Math.floor(col * cellSize), Math.floor(row * cellSize), Math.ceil(cellSize), Math.ceil(cellSize));
          }
        }
      }
    };

    const renderWithImage = async () => {
      if (!imageSrc) {
        drawStandardQR();
        return;
      }

      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = imageSrc;

      await new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      });

      // 1. Vẽ ảnh nền sắc nét
      ctx.drawImage(img, 0, 0, size, size);

      // 2. Vẽ các chấm dữ liệu QR
      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          // Bỏ qua vùng 7x7 ở góc (sẽ được vẽ đè lên bằng khối chuẩn)
          if (isStrictFinder(row, col)) continue;

          const isDarkModule = qr.isDark(row, col);

          const x = Math.floor(col * cellSize);
          const y = Math.floor(row * cellSize);
          const w = Math.ceil(cellSize);
          const h = Math.ceil(cellSize);
          const centerX = x + w / 2;
          const centerY = y + h / 2;

          // Bỏ qua vạch Timing Pattern cứng nhắc, vẽ dưới dạng chấm tròn nhỏ
          const dotRadius = (w / 2) * 0.45;

          ctx.beginPath();
          ctx.arc(centerX, centerY, dotRadius, 0, Math.PI * 2);

          // Dùng màu đặc 100% để tăng độ tương phản tuyệt đối cho máy quét
          if (isDarkModule) {
            ctx.fillStyle = color;
          } else {
            ctx.fillStyle = '#ffffff';
          }
          ctx.fill();
        }
      }

      // 3. Vẽ 3 khối định vị ở góc bằng tỷ lệ 100% chuẩn QR
      drawFinderPatterns();
    };

    const renderWithShape = () => {
      ctx.save();
      
      // Xóa nền trắng
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);
      
      // Tính toán kích thước QR cốt lõi sao cho vừa vặn trong canvas khi xoay
      const heartCellSize = (size * 0.55) / moduleCount;
      const S = heartCellSize * moduleCount;
      const offsetY = 0.073 * S;

      // Di chuyển gốc tọa độ để vẽ hình trái tim xoay
      ctx.translate(size/2, size/2 + offsetY);
      ctx.rotate(-135 * Math.PI / 180);
      ctx.translate(-S/2, -S/2);

      // Tạo Clipping Mask hình trái tim
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(S, 0);
      // Lobe phải (tương ứng với mép phải của QR nguyên bản)
      ctx.arc(S, S/2, S/2, -Math.PI/2, Math.PI/2, false);
      // Lobe dưới (tương ứng với mép dưới của QR nguyên bản)
      ctx.arc(S/2, S, S/2, 0, Math.PI, false);
      ctx.lineTo(0, S);
      ctx.closePath();
      ctx.clip();
      
      // Vẽ nền trắng cho khu vực trái tim
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-S/2, -S/2, S * 2, S * 2);

      // Vẽ lưới QR màu đỏ 
      // Mở rộng lưới để lấp đầy 2 bán nguyệt của trái tim
      const maxModules = Math.ceil(moduleCount * 1.5);
      for (let row = 0; row < maxModules; row++) {
        for (let col = 0; col < maxModules; col++) {
          const isCore = row < moduleCount && col < moduleCount;
          
          // Bỏ qua vẽ các khối định vị ở bước này
          if (isCore && isStrictFinder(row, col)) continue;
          
          let isDark = false;
          if (isCore) {
            isDark = qr.isDark(row, col);
          } else {
            // Tạo khoảng trắng (quiet zone) 2 block để cách ly hoàn toàn QR thật và viền fake
            // Điều này giúp máy quét không bị nhiễu bởi các chấm giả xung quanh
            const isSeparator = (col >= moduleCount && col <= moduleCount + 1) || 
                                (row >= moduleCount && row <= moduleCount + 1);
            
            if (isSeparator) {
              isDark = false; // Luôn màu trắng ở vùng cách ly
            } else {
              // Tạo các chấm giả (fake modules) ngẫu nhiên nhưng cố định để lấp đầy 2 thùy trái tim
              const hash = Math.sin(row * 12.9898 + col * 78.233) * 43758.5453;
              isDark = (hash - Math.floor(hash)) > 0.5;
            }
          }

          if (isDark) {
            ctx.fillStyle = color; // Đổi màu lưới
            ctx.fillRect(col * heartCellSize, row * heartCellSize, Math.ceil(heartCellSize), Math.ceil(heartCellSize));
          }
        }
      }

      // Vẽ lại 3 khối định vị màu đỏ
      const drawHeartFinder = (startRow, startCol) => {
        const fpStartRow = startRow === 0 ? 0 : moduleCount - 7;
        const fpStartCol = startCol === 0 ? 0 : moduleCount - 7;
        
        const centerX = (fpStartCol + 3.5) * heartCellSize;
        const centerY = (fpStartRow + 3.5) * heartCellSize;
        
        const outerBlackSize = 7 * heartCellSize;
        const innerWhiteSize = 5 * heartCellSize;
        const centerBlackSize = 3 * heartCellSize;

        ctx.fillStyle = color;
        ctx.fillRect(centerX - outerBlackSize/2, centerY - outerBlackSize/2, outerBlackSize, outerBlackSize);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(centerX - innerWhiteSize/2, centerY - innerWhiteSize/2, innerWhiteSize, innerWhiteSize);

        ctx.fillStyle = color;
        ctx.fillRect(centerX - centerBlackSize/2, centerY - centerBlackSize/2, centerBlackSize, centerBlackSize);
      };

      drawHeartFinder(0, 0);
      drawHeartFinder(0, moduleCount - 7);
      drawHeartFinder(moduleCount - 7, 0);

      ctx.restore();
    };

    if (mode === 'image') {
      renderWithImage();
    } else if (mode === 'shape') {
      renderWithShape();
    } else {
      drawStandardQR();
    }

  }, [text, mode, imageSrc, shape, size, color]);

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{
          maxWidth: '100%',
          height: 'auto',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
        }}
      />
    </div>
  );
}
