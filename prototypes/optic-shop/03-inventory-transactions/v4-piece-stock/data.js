// Dữ liệu mẫu màn 03 (biến toàn cục dùng bởi app.js).
// Thuật ngữ theo hợp đồng: variant (màu/size, đơn vị chiếc) · tier = dải độ SPH×CYL (đơn vị chiếc) · ledger = sổ giao dịch bất biến
const CATS = { FRAME: 'Gọng kính', SUNGLASSES: 'Kính mát', LENS: 'Tròng kính (phôi)', ACCESSORY: 'Phụ kiện', CONSUMABLE: 'Vật tư' };
const CAT_FILTERS = [['ALL', 'Tất cả'], ['FRAME', 'Gọng'], ['SUNGLASSES', 'Kính mát'], ['LENS', 'Tròng'], ['OTHER', 'Phụ kiện & vật tư']];
const T = (id, sf, st, cf, ct, stock) => ({ id, sphFrom: sf, sphTo: st, cylFrom: cf, cylTo: ct, stock });
const V = (id, sku, color, hex, size, stock) => ({ id, sku, color, hex, size, stock });
const seedProducts = () => ([
  { id: 'P01', sku: 'GK-TIT-018', name: 'Gọng Titanium Nhật Bản dáng tròn mảnh', cat: 'FRAME', unit: 'chiếc', cost: 780000, min: 3,
    variants: [V('V01a', 'GK-TIT-018-BK', 'Đen mờ', '#1F2937', '49-20-145', 3), V('V01b', 'GK-TIT-018-SV', 'Bạc', '#CBD5E1', '49-20-145', 2), V('V01c', 'GK-TIT-018-RG', 'Vàng hồng', '#D6A77A', '47-20-140', 0)] },
  { id: 'P02', sku: 'GK-ACE-204', name: 'Gọng Acetate đồi mồi dáng vuông cổ điển', cat: 'FRAME', unit: 'chiếc', cost: 490000, min: 4,
    variants: [V('V02a', 'GK-ACE-204-TS51', 'Đồi mồi', '#78350F', '51-19-145', 5), V('V02b', 'GK-ACE-204-TS53', 'Đồi mồi', '#78350F', '53-19-145', 2), V('V02c', 'GK-ACE-204-BK51', 'Đen bóng', '#111827', '51-19-145', 3), V('V02d', 'GK-ACE-204-GR51', 'Xanh rêu', '#3F6212', '51-19-145', 1)] },
  { id: 'P03', sku: 'GK-TR9-055', name: 'Gọng TR90 siêu nhẹ cho học sinh', cat: 'FRAME', unit: 'chiếc', cost: 190000, min: 5,
    variants: [V('V03a', 'GK-TR9-055-NV', 'Xanh navy', '#1E3A8A', '47-17-138', 1), V('V03b', 'GK-TR9-055-PK', 'Hồng phấn', '#F9A8D4', '47-17-138', 1), V('V03c', 'GK-TR9-055-BK', 'Đen', '#111827', '47-17-138', 0)] },
  { id: 'P05', sku: 'GK-MET-114', name: 'Gọng kim loại mảnh dáng đa giác vàng hồng', cat: 'FRAME', unit: 'chiếc', cost: 310000, min: 3, stock: 9 },
  { id: 'P09', sku: 'KM-POL-881', name: 'Kính mát Polarized chống chói lái xe', cat: 'SUNGLASSES', unit: 'chiếc', cost: 640000, min: 2, stock: 5 },
  { id: 'P10', sku: 'KM-URB-312', name: 'Kính mát thời trang dáng Cat-eye đen bóng', cat: 'SUNGLASSES', unit: 'chiếc', cost: 410000, min: 2, stock: 0 },
  { id: 'P13', sku: 'TR-ESS-160B', name: 'Phôi tròng Essilor Crizal Rock 1.60 (lọc ánh sáng xanh)', cat: 'LENS', unit: 'chiếc', cost: 920000, min: 6,
    tiers: [T('T13a', 0, -2, 0, -2, 12), T('T13b', -2.25, -4, 0, -2, 8), T('T13c', -4.25, -6, 0, -2, 3), T('T13d', -6.25, -8, 0, -2, 0), T('T13e', 0, -4, -2.25, -4, 2)] },
  { id: 'P14', sku: 'TR-ESS-167R', name: 'Phôi tròng Essilor Crizal Rock 1.67 siêu mỏng', cat: 'LENS', unit: 'chiếc', cost: 1420000, min: 4,
    tiers: [T('T14a', -2.25, -4, 0, -2, 2), T('T14b', -4.25, -6, 0, -2, 3), T('T14c', -6.25, -9, 0, -2, 1)] },
  { id: 'P15', sku: 'TR-CHE-160U', name: 'Phôi tròng Chemi U6 1.60 lọc ánh sáng xanh', cat: 'LENS', unit: 'chiếc', cost: 360000, min: 6,
    tiers: [T('T15a', 0, -2, 0, -2, 9), T('T15b', -2.25, -4, 0, -2, 7), T('T15c', -4.25, -6, 0, -2, 2)] },
  { id: 'P16', sku: 'TR-CHE-167P', name: 'Phôi tròng Chemi U6 1.67 siêu mỏng', cat: 'LENS', unit: 'chiếc', cost: 580000, min: 6,
    tiers: [T('T16a', -3, -5, 0, -2, 2), T('T16b', -5.25, -8, 0, -2, 1), T('T16c', -3, -8, -2.25, -4, 1)] },
  { id: 'P17', sku: 'TR-ZES-160T', name: 'Phôi tròng đổi màu Zeiss PhotoFusion X 1.60', cat: 'LENS', unit: 'chiếc', cost: 1750000, min: 2,
    tiers: [T('T17a', 0, -3, 0, -2, 1), T('T17b', -3.25, -6, 0, -2, 1)] },
  { id: 'P18', sku: 'TR-HOY-174S', name: 'Phôi tròng Hoya Stellify 1.74 cực mỏng (cận nặng)', cat: 'LENS', unit: 'chiếc', cost: 2050000, min: 2,
    tiers: [T('T18a', -6, -9, 0, -2, 1), T('T18b', -9.25, -12, 0, -2, 1)] },
  { id: 'P19', sku: 'TR-KSC-159', name: 'Phôi tròng kiểm soát cận thị học sinh Stellest', cat: 'LENS', unit: 'chiếc', cost: 2700000, min: 2, tiers: [] },
  { id: 'P20', sku: 'PK-BOX-001', name: 'Hộp kính da cứng cao cấp + khăn microfiber', cat: 'ACCESSORY', unit: 'cái', cost: 45000, min: 10, stock: 34 },
  { id: 'P21', sku: 'PK-CLN-002', name: 'Dung dịch xịt rửa kính chống bám hơi nước 60ml', cat: 'ACCESSORY', unit: 'chai', cost: 22000, min: 8, stock: 28 },
  { id: 'P22', sku: 'VT-LO-OCVIT', name: 'Lô vật tư tiêu hao bàn kỹ thuật (ốc, đệm mũi, miếng dán mài)', cat: 'CONSUMABLE', unit: 'lô', cost: 320000, min: 2, stock: 6 }
]);
const L = (id, slip, at, pid, oid, type, delta, after, ref, note, by) => ({ id, slip, at, pid, oid, type, delta, after, ref, note, by });
const seedLedger = () => ([
  L('GD-016', 'PK-2612-003', '2026-12-07 09:10', 'P01', 'V01a', 'SALE_OUT', -1, 3, 'ORD-2612-009', 'Bán qua POS', 'Hệ thống POS'),
  L('GD-015', 'PK-2612-002', '2026-12-05 09:20', 'P13', 'T13c', 'LAB_CONSUME', -1, 3, 'JOB-2612-004', 'Xuất phôi cho phiếu Lab', 'Lê Thị Hạnh (Lab)'),
  L('GD-014', 'PK-2612-002', '2026-12-05 09:20', 'P13', 'T13b', 'LAB_CONSUME', -1, 8, 'JOB-2612-003', 'Xuất phôi cho phiếu Lab', 'Lê Thị Hạnh (Lab)'),
  L('GD-013', 'PK-2612-001', '2026-12-03 14:05', 'P16', 'T16b', 'LAB_SPOILAGE', -1, 1, 'JOB-2612-001', 'Mài hỏng mắt phải — làm lại', 'Lê Thị Hạnh (Lab)'),
  L('GD-012', 'PK-2611-021', '2026-12-02 10:15', 'P02', 'V02b', 'INBOUND', 2, 2, 'PO-ACE-1202', 'Nhập bổ sung size 53', 'Nguyễn Văn Quản'),
  L('GD-011', 'PK-2611-020', '2026-12-01 15:30', 'P15', 'T15a', 'INBOUND', 6, 9, 'PO-CHE-1201', 'Nhập lô phôi Chemi 1.60', 'Nguyễn Văn Quản'),
  L('GD-010', 'PK-2611-020', '2026-12-01 15:30', 'P15', 'T15b', 'INBOUND', 4, 7, 'PO-CHE-1201', 'Nhập lô phôi Chemi 1.60', 'Nguyễn Văn Quản'),
  L('GD-009', 'PK-2611-019', '2026-11-28 17:10', 'P20', null, 'STOCKTAKE', -2, 34, '', 'Kiểm kê cuối tháng: thiếu 2 hộp', 'Nguyễn Văn Quản'),
  L('GD-008', 'PK-2611-018', '2026-11-26 11:00', 'P13', 'T13a', 'INBOUND', 10, 12, 'PO-ESS-1126', 'Nhập lô Essilor 1.60', 'Nguyễn Văn Quản'),
  L('GD-007', 'PK-2611-017', '2026-11-22 09:45', 'P17', 'T17a', 'RETURN_IN', 1, 1, 'ORD-2611-002', 'Khách trả phôi chưa cắt', 'Nguyễn Văn Quản'),
  L('GD-006', 'PK-2611-016', '2026-11-18 10:20', 'P01', 'V01c', 'SALE_OUT', -1, 0, 'ORD-2611-001', 'Bán qua POS', 'Hệ thống POS'),
  L('GD-005', 'PK-2611-015', '2026-11-15 09:00', 'P09', null, 'ADJUSTMENT', 1, 5, '', 'Tìm thấy 1 chiếc ở tủ trưng bày', 'Nguyễn Văn Quản')
]);


const lensCatalog = [
 {name:'Chemi U2 1.56',sku:'TR-CHM-156',tiers:[[-3,0,-1.5,0],[-6,-3.25,-2,0]],min:3},
 {name:'Essilor Crizal Rock 1.60',sku:'LNS-ESS-160-ROCK',tiers:[[-8,-6.25,-4,-2.25],[-8,-6.25,-2,0],[-6,-4.25,-2,0],[-4,0,-2,0],[.25,2,-2,0]],min:2},
 {name:'Hoya 1.67 · Phân bên',sku:'TR-HOY-167',tiers:[[-3,0,-1,0],[-6,-3.25,-1,0]],min:2,sided:true}
];
const essilor = {'-7,-3':8,'-7,-1':12,'-5,-1':28,'-3,-1':17,'-2.5,-0.75':30,'1,0':20};
function makeCells(){
 const cells=[];
 lensCatalog.forEach((p,i)=>p.tiers.forEach(([a,b,c,d],t)=>{
   for(const side of p.sided?['R','L']:['U']) for(let s=a;s<=b;s+=.25)for(let y=c;y<=d;y+=.25){
     const k=Math.abs(s*4)*17+Math.abs(y*4)*31+i*5+t+(side==='L'?3:0);
     const qty=i===1?essilor[[s,y]]||0:(k*7+3)%11;
     const policy=i===1&&!qty?'ask':k%23===0&&!qty?'off':k%13===1?'ask':'keep';
     cells.push({id:cells.length,i,t,s,y,side,qty,policy,wait:policy==='keep'&&qty<2&&k%3===0?2:0});
   }
 }));
 return {cells,log:[]};
}
