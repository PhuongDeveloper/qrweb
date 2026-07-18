import React, { useState, useRef, useMemo } from 'react';
import { Upload, Download, Image as ImageIcon, Sparkles, QrCode, Link, Type, Wifi, Landmark } from 'lucide-react';
import QRCanvasRenderer from './components/QRCanvasRenderer';
import AdBlock from './components/AdBlock';
import { formatWifiQR, formatVietQR, BANKS } from './utils/qrContent';

// ---- Các tab nguồn QR ----
const SOURCE_TABS = [
  { id: 'link', label: 'Đường Dẫn', icon: Link },
  { id: 'text', label: 'Văn Bản', icon: Type },
  { id: 'wifi', label: 'WiFi', icon: Wifi },
  { id: 'vietqr', label: 'QR Ngân Hàng', icon: Landmark },
];

function App() {
  // --- Nguồn QR ---
  const [sourceTab, setSourceTab] = useState('link');

  // Link / Text
  const [linkText, setLinkText] = useState('');
  const [bodyText, setBodyText] = useState('');

  // WiFi
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);

  // VietQR
  const [bankBin, setBankBin] = useState('970436');
  const [accountNo, setAccountNo] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  // --- Thiết kế ---
  const [mode, setMode] = useState('standard'); // 'standard', 'image', 'shape'
  const [imageSrc, setImageSrc] = useState(null);
  const [shape, setShape] = useState('heart');
  const [qrColor, setQrColor] = useState('#000000');

  const fileInputRef = useRef(null);
  const [showAdModal, setShowAdModal] = useState(false);

  // Tính nội dung QR theo tab nguồn hiện tại
  const qrText = useMemo(() => {
    switch (sourceTab) {
      case 'link':
        return linkText || '';
      case 'text':
        return bodyText || '';
      case 'wifi':
        return formatWifiQR({ ssid: wifiSsid, password: wifiPass, encryption: wifiEnc, hidden: wifiHidden });
      case 'vietqr':
        return formatVietQR({ bankBin, accountNo, amount, description });
      default:
        return linkText;
    }
  }, [sourceTab, linkText, bodyText, wifiSsid, wifiPass, wifiEnc, wifiHidden, bankBin, accountNo, amount, description]);

  // Thông báo hướng dẫn khi chưa nhập đủ dữ liệu
  const qrPlaceholder = useMemo(() => {
    if (sourceTab === 'link' && !linkText) return 'Nhập đường dẫn để tạo mã QR';
    if (sourceTab === 'text' && !bodyText) return 'Nhập văn bản để tạo mã QR';
    if (sourceTab === 'wifi' && !wifiSsid) return 'Nhập tên mạng WiFi để tạo mã QR';
    if (sourceTab === 'vietqr' && !accountNo) return 'Nhập số tài khoản để tạo mã QR';
    return null;
  }, [sourceTab, linkText, bodyText, wifiSsid, accountNo]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageSrc(event.target.result);
        setMode('image');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = () => {
    setShowAdModal(true);
  };

  const executeDownload = () => {
    setShowAdModal(false);
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `PhuongDev_QR_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="container animate-fade-in">
      {/* Header với logo */}
      <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', marginBottom: '0.75rem' }}>
          <img
            src="/logo.png"
            alt="PhuongDev Logo"
            style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <h1 className="section-title text-gradient" style={{ fontSize: '2.5rem', margin: 0 }}>
            Trình tạo QR
          </h1>
        </div>
        <p className="text-sm">Tạo mã QR tĩnh tuyệt đẹp ngay trên trình duyệt của bạn.</p>
      </header>

      <AdBlock format="banner" />

      <div className="grid-layout">
        {/* CỘT TRÁI: Cài đặt */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* --- Chọn nguồn QR --- */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <QrCode size={20} className="text-gradient" /> Nội Dung Mã QR
            </h2>

            {/* Tab chọn nguồn */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1.25rem' }}>
              {SOURCE_TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  id={`tab-${id}`}
                  onClick={() => setSourceTab(id)}
                  className={`btn ${sourceTab === id ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flexDirection: 'column', gap: '4px', padding: '10px 6px', fontSize: '0.72rem' }}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>

            {/* --- Nội dung theo từng tab --- */}

            {/* Tab: Đường dẫn */}
            {sourceTab === 'link' && (
              <div className="animate-fade-in">
                <input
                  id="input-link"
                  type="url"
                  className="input-field"
                  placeholder="https://example.com"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                />
              </div>
            )}

            {/* Tab: Văn bản */}
            {sourceTab === 'text' && (
              <div className="animate-fade-in">
                <textarea
                  id="input-text"
                  className="input-field"
                  placeholder="Nhập văn bản bất kỳ bạn muốn mã hóa vào QR..."
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  style={{ minHeight: '100px', resize: 'vertical' }}
                />
              </div>
            )}

            {/* Tab: WiFi */}
            {sourceTab === 'wifi' && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <input
                  id="wifi-ssid"
                  type="text"
                  className="input-field"
                  placeholder="Tên mạng WiFi (SSID)"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                />
                <input
                  id="wifi-password"
                  type="text"
                  className="input-field"
                  placeholder="Mật khẩu WiFi"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                />
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <select
                    id="wifi-encryption"
                    className="input-field"
                    style={{ flex: 1 }}
                    value={wifiEnc}
                    onChange={(e) => setWifiEnc(e.target.value)}
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Không mật khẩu</option>
                  </select>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', userSelect: 'none', fontSize: '0.875rem' }}>
                    <input
                      id="wifi-hidden"
                      type="checkbox"
                      checked={wifiHidden}
                      onChange={(e) => setWifiHidden(e.target.checked)}
                      style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
                    />
                    Mạng ẩn
                  </label>
                </div>
              </div>
            )}

            {/* Tab: QR Ngân Hàng (VietQR) */}
            {sourceTab === 'vietqr' && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>

                {/* Ngân hàng - bắt buộc */}
                <div>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', fontSize: '0.8rem' }}>
                    <span style={{ fontWeight: 600 }}>Ngân hàng</span>
                    <span style={{ color: '#ef4444', fontSize: '0.72rem', fontWeight: 500 }}>Bắt buộc</span>
                  </label>
                  <select
                    id="vietqr-bank"
                    className="input-field"
                    value={bankBin}
                    onChange={(e) => setBankBin(e.target.value)}
                    style={{ margin: 0 }}
                  >
                    {BANKS.map((bank) => (
                      <option key={bank.bin} value={bank.bin}>{bank.name}</option>
                    ))}
                  </select>
                </div>

                {/* Số tài khoản - bắt buộc */}
                <div>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', fontSize: '0.8rem' }}>
                    <span style={{ fontWeight: 600 }}>Số tài khoản</span>
                    <span style={{ color: '#ef4444', fontSize: '0.72rem', fontWeight: 500 }}>Bắt buộc</span>
                  </label>
                  <input
                    id="vietqr-account"
                    type="text"
                    className="input-field"
                    placeholder="Nhập số tài khoản..."
                    value={accountNo}
                    onChange={(e) => setAccountNo(e.target.value.replace(/\D/g, ''))}
                    style={{ margin: 0 }}
                  />
                </div>

                {/* Divider tùy chọn */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0.1rem 0' }}>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Tùy chọn</span>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                </div>

                {/* Số tiền - tùy chọn */}
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.8rem', fontWeight: 600 }}>
                    Số tiền (VND)
                  </label>
                  <input
                    id="vietqr-amount"
                    type="number"
                    className="input-field"
                    placeholder="Để trống nếu để người dùng nhập..."
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="0"
                    style={{ margin: 0 }}
                  />
                </div>

                {/* Nội dung chuyển khoản - tùy chọn */}
                <div>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', fontSize: '0.8rem' }}>
                    <span style={{ fontWeight: 600 }}>Nội dung chuyển khoản</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{description.length}/25</span>
                  </label>
                  <input
                    id="vietqr-desc"
                    type="text"
                    className="input-field"
                    placeholder="VD: Thanh toan don hang..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={25}
                    style={{ margin: 0 }}
                  />
                </div>

                <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.5, paddingTop: '0.1rem' }}>
                  Tương thích với Vietcombank, Techcombank, MBBank, ACB va tat ca app ngan hang ho tro VietQR.
                </p>
              </div>
            )}
          </div>

          {/* --- Chế độ thiết kế --- */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h2 className="section-title">Chế Độ Thiết Kế</h2>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <button
                id="mode-standard"
                className={`btn ${mode === 'standard' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => setMode('standard')}
              >
                <QrCode size={17} /> Tiêu Chuẩn
              </button>
              <button
                id="mode-image"
                className={`btn ${mode === 'image' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => setMode('image')}
              >
                <ImageIcon size={17} /> Ảnh Nền
              </button>
              <button
                id="mode-shape"
                className={`btn ${mode === 'shape' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setMode('shape');
                  if (qrColor === '#000000') setQrColor('#cc0000');
                }}
              >
                <Sparkles size={17} /> Trái Tim
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem', padding: '0.75rem', background: 'rgba(0,0,0,0.02)', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: qrColor, border: '1px solid rgba(0,0,0,0.1)' }}></div>
                Màu sắc mã QR:
              </label>
              <input 
                type="color" 
                value={qrColor} 
                onChange={(e) => setQrColor(e.target.value)} 
                style={{ width: '36px', height: '36px', padding: '0', border: 'none', borderRadius: '6px', cursor: 'pointer', background: 'transparent' }}
                title="Chọn màu"
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tùy chỉnh màu (Mặc định: Đen)</span>
            </div>

            {mode === 'image' && (
              <div className="animate-fade-in">
                <p className="text-sm" style={{ marginBottom: '1rem' }}>
                  Tải lên một bức ảnh. Mã QR sẽ được vẽ dán lên ảnh dạng các điểm ảnh nhỏ xen kẽ (Halftone QR).
                </p>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleImageUpload}
                />
                <button
                  id="btn-upload-image"
                  className="btn btn-outline"
                  style={{ width: '100%' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={18} /> Tải Ảnh Lên
                </button>
                {imageSrc && (
                  <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                    <p className="text-sm text-gradient">Đã tải ảnh lên thành công.</p>
                  </div>
                )}
              </div>
            )}

            {mode === 'shape' && (
              <div className="animate-fade-in">
                <p className="text-sm">
                  Mã QR biến thành một trái tim màu đỏ. Độc đáo, bắt mắt và tương thích với tất cả app quét trên mọi nền tảng.
                </p>
              </div>
            )}

            {mode === 'standard' && (
              <div className="animate-fade-in">
                <p className="text-sm">
                  Mã QR tiêu chuẩn đen trắng. Tương thích 100% với mọi máy quét, phù hợp cho in ấn và các ứng dụng cần độ chính xác cao.
                </p>
              </div>
            )}
          </div>

          <AdBlock format="box" />

          {/* Lời nhắn nhỏ của admin */}
          <div style={{ 
            background: '#fffcf0', 
            border: '1px solid #fde047', 
            borderRadius: '12px', 
            padding: '12px 16px',
            fontSize: '0.8rem',
            color: '#854d0e',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            boxShadow: '0 4px 12px rgba(253, 224, 71, 0.15)'
          }}>
            <span style={{ fontSize: '1.2rem', lineHeight: '1' }}>💡</span>
            <p style={{ margin: 0, lineHeight: 1.5 }}>
              Quảng cáo là nhằm mục đích giúp ADMIN duy trì trang web, rất mong nó không làm ảnh hưởng trải nghiệm của bạn.
            </p>
          </div>
        </div>

        {/* CỘT PHẢI: Xem trước và Tải về */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h2 className="section-title" style={{ textAlign: 'center' }}>Xem Trước</h2>

            <QRCanvasRenderer
              text={qrText}
              mode={mode}
              imageSrc={imageSrc}
              shape={shape}
              size={500}
              color={qrColor}
              placeholder={qrPlaceholder}
            />

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
              <button
                id="btn-download"
                className="btn btn-primary"
                style={{ width: '100%', maxWidth: '300px', fontSize: '1.1rem', padding: '14px 24px' }}
                onClick={handleDownload}
              >
                <Download size={20} /> Tải Mã QR (PNG)
              </button>
            </div>
          </div>

          <AdBlock format="banner" />
        </div>
      </div>

      {/* Ad Modal for Download */}
      {showAdModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.7)', zIndex: 9999,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            background: 'var(--glass-bg)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '24px',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          }}>
            <button 
              onClick={executeDownload}
              style={{
                position: 'absolute', top: '-15px', right: '-15px',
                width: '36px', height: '36px', borderRadius: '50%',
                background: 'var(--primary)', color: 'white',
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 'bold', fontSize: '18px', boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                padding: 0
              }}
              title="Đóng và Tải xuống"
            >
              ✕
            </button>
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', textAlign: 'center', color: 'var(--text)' }}>
              Mã QR của bạn đã sẵn sàng!
            </h3>
            
            <div style={{ width: '300px', height: '250px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', overflow: 'hidden' }}>
              <iframe
                srcDoc={`<html><body style="margin:0;padding:0;overflow:hidden;display:flex;justify-content:center;align-items:center;">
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
</body></html>`}
                width="300"
                height="250"
                frameBorder="0"
                scrolling="no"
              ></iframe>
            </div>
            
            <p style={{ marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Nhấn nút ✕ ở góc phải để tải xuống mã QR.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
