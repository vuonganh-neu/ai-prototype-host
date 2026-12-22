/* Dữ liệu mẫu màn 06 — tra cứu đơn và Sổ Kính. Dùng chung với app.js qua biến toàn cục. */
const STAGES=[['CONFIRMED','Chờ chuẩn bị'],['PREP','Chuẩn bị phôi'],['PRE_INSPECT','Kiểm phôi'],['CUT_MOUNT','Cắt mài & lắp'],['QC','Kiểm tra QC'],['READY','Sẵn sàng giao']];
const GROUPS={ALL:'Tất cả',LAB:'Đang gia công',READY:'Sẵn sàng nhận',DONE:'Đã giao',WARR:'Bảo hành'};
const GBADGE={LAB:['b-warn','Đang gia công'],READY:['b-ok','Sẵn sàng nhận'],DONE:['b-neutral','Đã giao'],WARR:['b-info','Đang bảo hành']};

/* ========== DỮ LIỆU MẪU ========== */
// Frames/lenses dùng lặp lại cho danh sách dài
const F=['Gọng Titan Aero 2301','Gọng Acetate Oval 118','Gọng Nhẹ Siêu Mảnh S9','Gọng Vuông Đen Classic','Gọng Nửa Viền Metro','Gọng Trẻ Em Flex K3'];
const L=['Tròng 1.60 chống ánh sáng xanh','Tròng 1.67 siêu mỏng HMC','Tròng đổi màu 1.56','Tròng 1.60 Aspheric HMC','Tròng kiểm soát cận thị học sinh'];
const mk=(id,date,group,o)=>Object.assign({id:'ORD-'+id,date,group},o);
const ORDERS_LAN=[
 mk('20261203-031','2026-12-03','LAB',{items:[[F[0],1,1850000],[L[1],2,1980000]],total:5810000,paid:2900000,stage:3,eta:'2026-12-09',store:'Minh Quang'}),
 mk('20261129-018','2026-11-29','LAB',{items:[[F[3],1,980000],[L[0],2,1280000]],total:3540000,paid:3540000,stage:1,eta:'2026-12-11'}),
 mk('20261125-044','2026-11-25','READY',{items:[[F[1],1,1250000],[L[3],2,1450000]],total:4150000,paid:1000000,readyAt:'2026-12-05',keepUntil:'2026-12-20'}),
 mk('20261120-009','2026-11-20','READY',{items:[['Kính râm Polarized P44',1,1690000]],total:1690000,paid:1690000,readyAt:'2026-12-06',keepUntil:'2026-12-21'}),
 mk('20261018-027','2026-10-18','WARR',{items:[[F[2],1,1450000],[L[2],2,1100000]],total:3650000,paid:3650000,deliveredAt:'2026-10-24',warranty:{until:'2027-10-24',ticket:{id:'BH-0412',status:'Đang sửa',issue:'Lỏng ốc bản lề phải',opened:'2026-12-01',eta:'2026-12-08'}}}),
 mk('20260922-015','2026-09-22','DONE',{items:[[F[4],1,890000],[L[3],2,1450000]],total:3790000,paid:3790000,deliveredAt:'2026-09-28',warranty:{until:'2027-09-28'}}),
 mk('20260814-036','2026-08-14','WARR',{items:[['Dịch vụ thay tròng',2,600000]],total:1200000,paid:1200000,deliveredAt:'2026-08-16',warranty:{until:'2027-02-16',ticket:{id:'BH-0377',status:'Đã hoàn tất',issue:'Tròng bị xước nhẹ',opened:'2026-11-10',eta:'2026-11-12'}}}),
 mk('20260602-008','2026-06-02','DONE',{items:[[F[1],1,1250000],[L[0],2,1280000]],total:3810000,paid:3810000,deliveredAt:'2026-06-08',warranty:{until:'2027-06-08'}}),
 mk('20260310-021','2026-03-10','DONE',{items:[['Dung dịch & khăn lau kính',2,85000],['Hộp kính cao cấp',1,120000]],total:290000,paid:290000,deliveredAt:'2026-03-10'}),
 mk('20251205-012','2025-12-05','DONE',{items:[[F[0],1,1850000],[L[1],2,1980000]],total:5810000,paid:5810000,deliveredAt:'2025-12-11',warranty:{until:'2026-12-11'}}),
 mk('20250714-033','2025-07-14','DONE',{items:[[F[3],1,980000],[L[3],2,1450000]],total:3880000,paid:3880000,deliveredAt:'2025-07-19',warranty:{until:'2026-07-19'}}),
 mk('20250120-005','2025-01-20','DONE',{items:[[F[4],1,890000],[L[0],2,1280000]],total:3450000,paid:3450000,deliveredAt:'2025-01-25'}),
 mk('20240611-019','2024-06-11','DONE',{items:[[F[2],1,1450000],[L[2],2,1100000]],total:3650000,paid:3650000,deliveredAt:'2024-06-16'}),
 mk('20231102-002','2023-11-02','DONE',{items:[[F[1],1,1250000],[L[0],2,1280000]],total:3810000,paid:3810000,deliveredAt:'2023-11-07'})
];
const ORDERS_KHOA=[
 mk('20261201-040','2026-12-01','LAB',{items:[[F[5],1,790000],[L[4],2,2150000]],total:5090000,paid:2500000,stage:2,eta:'2026-12-08'}),
 mk('20260610-014','2026-06-10','DONE',{items:[[F[5],1,790000],[L[4],2,2150000]],total:5090000,paid:5090000,deliveredAt:'2026-06-16',warranty:{until:'2027-06-16'}})
];
const rx=(date,o,src,pd,note,clinic)=>({date,od:o.slice(0,3),os:o.slice(3),src,pd,note,clinic});
const EXAMS_LAN=[
 rx('2026-11-25',['-3.50','-0.75','175','-3.25','-0.50','5'],'IN',61,'Tăng nhẹ 0.25D mắt phải. Khuyên giảm thời gian nhìn gần liên tục.'),
 rx('2026-05-30',['-3.25','-0.75','175','-3.25','-0.50','5'],'IN',61,'Ổn định. Tái khám sau 6 tháng.'),
 rx('2025-11-28',['-3.25','-0.75','175','-3.00','-0.50','5'],'IN',61,'Đổi tròng chống ánh sáng xanh.'),
 rx('2025-07-10',['-3.00','-0.50','170','-3.00','-0.50','10'],'EXT',61,'Toa mang từ bệnh viện, cửa hàng cắt kính theo toa.','BV Mắt Trung ương'),
 rx('2025-01-18',['-3.00','-0.50','170','-2.75','-0.50','10'],'IN',60,'Ổn định.'),
 rx('2024-06-08',['-2.75','-0.50','170','-2.75','-0.25','10'],'IN',60,'Tăng 0.25D hai mắt.'),
 rx('2023-10-30',['-2.50','-0.25','165','-2.50','-0.25','10'],'IN',60,'Khám lần đầu tại Minh Quang.'),
 rx('2022-04-12',['-2.25','0.00','0','-2.25','0.00','0'],'EXT',60,'Toa phòng khám mắt (khách mang tới).','PK Mắt Sài Gòn'),
 rx('2021-03-02',['-2.00','0.00','0','-2.00','0.00','0'],'EXT',59,'Toa phòng khám mắt (khách mang tới).','PK Mắt Sài Gòn')
];
const EXAMS_KHOA=[
 rx('2026-11-30',['-1.75','-0.50','180','-1.50','-0.25','175'],'IN',56,'Tăng 0.50D trong 5 tháng. Đề nghị tròng kiểm soát cận thị, tái khám 3 tháng.'),
 rx('2026-06-08',['-1.25','-0.25','180','-1.25','-0.25','175'],'IN',56,'Bắt đầu đeo tròng kiểm soát cận thị.'),
 rx('2025-12-20',['-0.75','0.00','0','-0.75','0.00','0'],'IN',55,'Khám lần đầu, cận nhẹ.')
];
const UNITS_LAN=[
 {name:F[0],lens:L[1],bought:'2026-12-03',status:'Đang gia công · dự kiến 09/12',wUntil:null,cur:true},
 {name:F[1],lens:L[3],bought:'2026-11-25',status:'Sẵn sàng nhận tại cửa hàng',wUntil:null,cur:true},
 {name:F[2],lens:L[2],bought:'2026-10-24',status:'Đang bảo hành · BH-0412',wUntil:'2027-10-24'},
 {name:F[4],lens:L[3],bought:'2026-09-28',status:'Đang sử dụng',wUntil:'2027-09-28'},
 {name:F[1],lens:L[0],bought:'2026-06-08',status:'Đang sử dụng',wUntil:'2027-06-08'}
];
const UNITS_KHOA=[
 {name:F[5],lens:L[4],bought:'2026-12-01',status:'Đang gia công · dự kiến 08/12',wUntil:null,cur:true},
 {name:F[5],lens:L[4],bought:'2026-06-16',status:'Đang sử dụng',wUntil:'2027-06-16'}
];
const CUSTOMERS={
 lan:{init:'L',name:'Nguyễn Thị Lan',phone:'0912 345 678',masked:'0912 *** 678',zalo:true,orders:ORDERS_LAN,exams:EXAMS_LAN,units:UNITS_LAN},
 khoa:{init:'K',name:'Trần Minh Khoa',phone:'0987 654 321',masked:'0987 *** 321',zalo:false,orders:ORDERS_KHOA,exams:EXAMS_KHOA,units:UNITS_KHOA},
 nam:{init:'N',name:'Lê Hoàng Nam',phone:'0903 111 222',masked:'0903 *** 222',zalo:false,orders:[],exams:[],units:[]}
};

