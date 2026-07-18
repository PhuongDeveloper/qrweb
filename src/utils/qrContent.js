/**
 * Cac ham utility de format noi dung QR theo tung loai nguon
 * Tat ca xu ly hoan toan phia client, khong can backend
 */

/**
 * Format WiFi QR string theo chuan IEEE 802.11
 * @param {string} ssid - Ten mang WiFi
 * @param {string} password - Mat khau
 * @param {string} encryption - 'WPA', 'WEP', 'nopass'
 * @param {boolean} hidden - Mang an hay khong
 */
export function formatWifiQR({ ssid, password, encryption = 'WPA', hidden = false }) {
  if (!ssid) return '';
  const escapedSsid = ssid.replace(/[\\;,"]/g, c => `\\${c}`);
  const escapedPass = password.replace(/[\\;,"]/g, c => `\\${c}`);
  return `WIFI:T:${encryption};S:${escapedSsid};P:${escapedPass};H:${hidden ? 'true' : 'false'};;`;
}

/**
 * Format VietQR EMVCo string theo chuẩn NAPAS - VietQR chính thức
 * Cấu trúc TLV (Tag-Length-Value) lồng nhau đúng chuẩn
 */
export function formatVietQR({ bankBin, accountNo, amount, description }) {
  if (!bankBin || !accountNo) return '';

  const tl = (tag, value) => {
    const len = String(value.length).padStart(2, '0');
    return `${tag}${len}${value}`;
  };

  // Cấu trúc lồng nhau bên trong Tag 38 theo chuẩn NAPAS
  const innerMerchantInfo =
    tl('00', bankBin) +
    tl('01', accountNo) +
    tl('02', 'QRIBFTTA');

  const merchantAccountInfo =
    tl('00', 'A000000727') +
    tl('01', innerMerchantInfo);

  // Tag 62: Additional Data Field Template
  let additionalData = '';
  if (description) {
    additionalData = tl('62', tl('08', description.slice(0, 25)));
  }

  // Lắp ráp chuỗi QR chưa có CRC
  let qrData =
    tl('00', '01') +                            // Payload Format Indicator
    tl('01', '12') +                            // Point of Initiation: 12 = dynamic
    tl('38', merchantAccountInfo) +             // Merchant Account Info (VietQR)
    tl('52', '9999') +                          // Merchant Category Code
    tl('53', '704') +                           // Transaction Currency: 704 = VND
    (amount ? tl('54', String(amount)) : '') +  // Số tiền (tùy chọn)
    tl('58', 'VN') +                            // Country Code
    tl('59', 'VIETQR') +                        // Tên người nhận
    tl('60', 'Ha Noi') +                        // Thành phố
    additionalData +
    '6304';                                     // Tag CRC (chưa có giá trị)

  // Tính CRC-16/CCITT-FALSE và ghép vào cuối
  return qrData + crc16(qrData);
}


/**
 * Ham tinh toan CRC-16/CCITT-FALSE (CRC-16-IBM)
 * Dung cho chuan EMVCo QR
 */
function crc16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Danh sach cac ngan hang pho bien tai Viet Nam kem ma BIN
 */
export const BANKS = [
  { name: 'Vietcombank (VCB)', bin: '970436', shortName: 'VCB' },
  { name: 'Techcombank (TCB)', bin: '970407', shortName: 'TCB' },
  { name: 'MB Bank', bin: '970422', shortName: 'MB' },
  { name: 'ACB', bin: '970416', shortName: 'ACB' },
  { name: 'VPBank', bin: '970432', shortName: 'VPB' },
  { name: 'BIDV', bin: '970418', shortName: 'BIDV' },
  { name: 'Agribank', bin: '970405', shortName: 'AGB' },
  { name: 'TPBank', bin: '970423', shortName: 'TPB' },
  { name: 'SHB', bin: '970443', shortName: 'SHB' },
  { name: 'MSB', bin: '970426', shortName: 'MSB' },
  { name: 'HDBank', bin: '970437', shortName: 'HDB' },
  { name: 'Sacombank (STB)', bin: '970403', shortName: 'STB' },
  { name: 'VietinBank (CTG)', bin: '970415', shortName: 'CTG' },
  { name: 'Nam A Bank', bin: '970428', shortName: 'NAB' },
  { name: 'OCB', bin: '970448', shortName: 'OCB' },
  { name: 'SeABank', bin: '970440', shortName: 'SSB' },
  { name: 'LienVietPostBank', bin: '970449', shortName: 'LPB' },
  { name: 'Eximbank', bin: '970431', shortName: 'EIB' },
  { name: 'VIB', bin: '970441', shortName: 'VIB' },
  { name: 'BacABank', bin: '970409', shortName: 'BAB' },
];
