const sample = {
  "orders": [
    {
      "id": "ORD-2611-001",
      "orderCode": "ORD-2611-001",
      "customerId": "CUS-001",
      "status": "CONFIRMED",
      "subtotalVnd": 3100000,
      "discountVnd": 150000,
      "totalVnd": 2950000,
      "createdAt": "2026-11-18 10:15",
      "items": [
        {
          "id": "OI-01",
          "productId": "PRD-01",
          "variantId": "VAR-GK-TIT-018-BLK",
          "itemNameSnapshot": "Gọng Titanium Nhật Bản dáng tròn mảnh",
          "qty": 1,
          "unitPriceVnd": 1450000,
          "lineDiscountVnd": 0,
          "lineTotalVnd": 1450000,
          "requiresLab": true,
          "isBackorder": false
        },
        {
          "id": "OI-02",
          "productId": "PRD-13",
          "tierId": "TIER-TR-ESS-160B-N",
          "itemNameSnapshot": "Phôi tròng Essilor Crizal Rock 1.60 (Lọc ánh sáng xanh)",
          "qty": 1,
          "unitPriceVnd": 1650000,
          "lineDiscountVnd": 0,
          "lineTotalVnd": 1650000,
          "requiresLab": true,
          "isBackorder": false
        }
      ],
      "payments": [
        {
          "id": "PAY-001",
          "orderId": "ORD-2611-001",
          "paymentType": "DEPOSIT",
          "method": "BANK_TRANSFER",
          "amountVnd": 1500000,
          "fundsVerified": true,
          "verifiedBy": "Thu ngân Lan",
          "paidAt": "2026-11-18 10:18"
        }
      ]
    },
    {
      "id": "ORD-2611-002",
      "orderCode": "ORD-2611-002",
      "customerId": "CUS-002",
      "status": "CONFIRMED",
      "subtotalVnd": 2130000,
      "discountVnd": 0,
      "totalVnd": 2130000,
      "createdAt": "2026-11-17 15:40",
      "items": [
        {
          "id": "OI-03",
          "productId": "PRD-02",
          "variantId": "VAR-GK-ACE-204-TOR",
          "itemNameSnapshot": "Gọng Acetate đồi mồi dáng vuông cổ điển",
          "qty": 1,
          "unitPriceVnd": 980000,
          "lineDiscountVnd": 0,
          "lineTotalVnd": 980000,
          "requiresLab": true,
          "isBackorder": false
        },
        {
          "id": "OI-04",
          "productId": "PRD-16",
          "itemNameSnapshot": "Phôi tròng Chemi U6 1.67 siêu mỏng",
          "qty": 1,
          "unitPriceVnd": 1150000,
          "lineDiscountVnd": 0,
          "lineTotalVnd": 1150000,
          "requiresLab": true,
          "isBackorder": false
        }
      ],
      "payments": [
        {
          "id": "PAY-002",
          "orderId": "ORD-2611-002",
          "paymentType": "DEPOSIT",
          "method": "CASH",
          "amountVnd": 1000000,
          "fundsVerified": true,
          "verifiedBy": "Chủ cửa hàng",
          "paidAt": "2026-11-17 15:42"
        }
      ]
    },
    {
      "id": "ORD-2611-003",
      "orderCode": "ORD-2611-003",
      "customerId": "CUS-003",
      "status": "COMPLETED",
      "subtotalVnd": 2300000,
      "discountVnd": 0,
      "totalVnd": 2300000,
      "createdAt": "2026-11-16 11:05",
      "items": [
        {
          "id": "OI-05",
          "productId": "PRD-08",
          "itemNameSnapshot": "Gọng thể thao ôm mặt chống trượt",
          "qty": 1,
          "unitPriceVnd": 650000,
          "lineDiscountVnd": 0,
          "lineTotalVnd": 650000,
          "requiresLab": true,
          "isBackorder": false
        },
        {
          "id": "OI-06",
          "productId": "PRD-13",
          "itemNameSnapshot": "Phôi tròng Essilor Crizal Rock 1.60 (Lọc ánh sáng xanh)",
          "qty": 1,
          "unitPriceVnd": 1650000,
          "lineDiscountVnd": 0,
          "lineTotalVnd": 1650000,
          "requiresLab": true,
          "isBackorder": false
        }
      ],
      "payments": [
        {
          "id": "PAY-003",
          "orderId": "ORD-2611-003",
          "paymentType": "DEPOSIT",
          "method": "CASH",
          "amountVnd": 1000000,
          "fundsVerified": true,
          "verifiedBy": "Thu ngân Lan",
          "paidAt": "2026-11-16 11:08"
        },
        {
          "id": "PAY-004",
          "orderId": "ORD-2611-003",
          "paymentType": "FINAL",
          "method": "BANK_TRANSFER",
          "amountVnd": 1300000,
          "fundsVerified": true,
          "verifiedBy": "Thu ngân Lan",
          "paidAt": "2026-11-17 17:20"
        }
      ]
    }
  ]
};
