'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "tw-car-tax",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "TW",
    "jurisdiction": "TW",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2030-12-31",
    "reviewDue": "2027-01-15",
    "authority": "財政部賦稅署／交通部公路局 (MOF & MOTC Highway Bureau)",
    "officialUrl": "https://www.etax.nat.gov.tw/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Taipei",
    "sources": [
      "使用牌照稅法第6條附表一至六及電動車免徵延長至2030年12月31日 (https://www.etax.nat.gov.tw/)",
      "交通部公路局公路使用養護安全管理費（原汽車燃料使用費）費額表 (https://www.thb.gov.tw/)"
    ],
    "exclusions": [
      "營業用小客車（每季課徵）、計程車（免徵燃料費）及曳引車（貨車稅額加徵30%）",
      "自用貨車超過 7,200 c.c. 以上燃料費細分級距暫與舊版一致（≥ 7,201 c.c.），待官方附表覆核擴充"
    ],
    "assumptions": [
      "自用／個人車輛全年定額課徵；牌照稅與公路養管費各自按買方天數比例四捨五入（HALF_UP），賣方以全年減買方確保零尾差"
    ]
  },
  "ruleSets": [
    {
      "id": "tw-vehicle-tax-2026-2030",
      "from": "2026-01-01",
      "toExclusive": "2031-01-01",
      "paramsRef": "tw2026"
    }
  ],
  "format": {
    "currency": "TWD",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "type",
      "type": "enum",
      "options": [
        "car",
        "moto",
        "truck"
      ],
      "default": "car",
      "privacy": "public",
      "required": true
    },
    {
      "id": "fuel",
      "type": "enum",
      "options": [
        "gasoline",
        "diesel",
        "ev"
      ],
      "default": "gasoline",
      "privacy": "public",
      "required": true
    },
    {
      "id": "spec",
      "type": "decimal",
      "scale": 2,
      "min": "1",
      "max": "5000000",
      "allowGrouping": false,
      "default": "1800",
      "privacy": "public",
      "required": true
    },
    {
      "id": "evUnit",
      "type": "enum",
      "options": [
        "hp",
        "ps"
      ],
      "default": "hp",
      "privacy": "public",
      "required": true
    },
    {
      "id": "evSimulate",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "date",
      "type": "date",
      "default": "2026-09-01",
      "privacy": "public",
      "required": true
    },
    {
      "id": "rule",
      "type": "enum",
      "options": [
        "buyer",
        "seller"
      ],
      "default": "buyer",
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "tw2026": {
      "years": {
        "126": {
          "year": "2026",
          "days": "365",
          "jan1": "2026-01-01",
          "leap": false
        },
        "127": {
          "year": "2027",
          "days": "365",
          "jan1": "2027-01-01",
          "leap": false
        },
        "128": {
          "year": "2028",
          "days": "366",
          "jan1": "2028-01-01",
          "leap": true
        },
        "129": {
          "year": "2029",
          "days": "365",
          "jan1": "2029-01-01",
          "leap": false
        },
        "130": {
          "year": "2030",
          "days": "365",
          "jan1": "2030-01-01",
          "leap": false
        }
      },
      "carLicenseCc": [
        {
          "upTo": "50000",
          "rateNum": "0",
          "fixedMinor": "1620",
          "label": "≤ 500 c.c."
        },
        {
          "upTo": "60000",
          "rateNum": "0",
          "fixedMinor": "2160",
          "label": "501 – 600 c.c."
        },
        {
          "upTo": "120000",
          "rateNum": "0",
          "fixedMinor": "4320",
          "label": "601 – 1,200 c.c."
        },
        {
          "upTo": "180000",
          "rateNum": "0",
          "fixedMinor": "7120",
          "label": "1,201 – 1,800 c.c."
        },
        {
          "upTo": "240000",
          "rateNum": "0",
          "fixedMinor": "11230",
          "label": "1,801 – 2,400 c.c."
        },
        {
          "upTo": "300000",
          "rateNum": "0",
          "fixedMinor": "15210",
          "label": "2,401 – 3,000 c.c."
        },
        {
          "upTo": "420000",
          "rateNum": "0",
          "fixedMinor": "28220",
          "label": "3,001 – 4,200 c.c."
        },
        {
          "upTo": "540000",
          "rateNum": "0",
          "fixedMinor": "46170",
          "label": "4,201 – 5,400 c.c."
        },
        {
          "upTo": "660000",
          "rateNum": "0",
          "fixedMinor": "69690",
          "label": "5,401 – 6,600 c.c."
        },
        {
          "upTo": "780000",
          "rateNum": "0",
          "fixedMinor": "117000",
          "label": "6,601 – 7,800 c.c."
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "151200",
          "label": "≥ 7,801 c.c."
        }
      ],
      "carFuelGasCc": [
        {
          "upTo": "50000",
          "rateNum": "0",
          "fixedMinor": "2160"
        },
        {
          "upTo": "60000",
          "rateNum": "0",
          "fixedMinor": "2880"
        },
        {
          "upTo": "120000",
          "rateNum": "0",
          "fixedMinor": "4320"
        },
        {
          "upTo": "180000",
          "rateNum": "0",
          "fixedMinor": "4800"
        },
        {
          "upTo": "240000",
          "rateNum": "0",
          "fixedMinor": "6180"
        },
        {
          "upTo": "300000",
          "rateNum": "0",
          "fixedMinor": "7200"
        },
        {
          "upTo": "360000",
          "rateNum": "0",
          "fixedMinor": "8640"
        },
        {
          "upTo": "420000",
          "rateNum": "0",
          "fixedMinor": "9810"
        },
        {
          "upTo": "480000",
          "rateNum": "0",
          "fixedMinor": "11220"
        },
        {
          "upTo": "540000",
          "rateNum": "0",
          "fixedMinor": "12180"
        },
        {
          "upTo": "600000",
          "rateNum": "0",
          "fixedMinor": "13080"
        },
        {
          "upTo": "660000",
          "rateNum": "0",
          "fixedMinor": "13950"
        },
        {
          "upTo": "720000",
          "rateNum": "0",
          "fixedMinor": "14910"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "15720"
        }
      ],
      "carFuelDieselCc": [
        {
          "upTo": "50000",
          "rateNum": "0",
          "fixedMinor": "1296"
        },
        {
          "upTo": "60000",
          "rateNum": "0",
          "fixedMinor": "1728"
        },
        {
          "upTo": "120000",
          "rateNum": "0",
          "fixedMinor": "2592"
        },
        {
          "upTo": "180000",
          "rateNum": "0",
          "fixedMinor": "2880"
        },
        {
          "upTo": "240000",
          "rateNum": "0",
          "fixedMinor": "3708"
        },
        {
          "upTo": "300000",
          "rateNum": "0",
          "fixedMinor": "4320"
        },
        {
          "upTo": "360000",
          "rateNum": "0",
          "fixedMinor": "5184"
        },
        {
          "upTo": "420000",
          "rateNum": "0",
          "fixedMinor": "5886"
        },
        {
          "upTo": "480000",
          "rateNum": "0",
          "fixedMinor": "6732"
        },
        {
          "upTo": "540000",
          "rateNum": "0",
          "fixedMinor": "7308"
        },
        {
          "upTo": "600000",
          "rateNum": "0",
          "fixedMinor": "7848"
        },
        {
          "upTo": "660000",
          "rateNum": "0",
          "fixedMinor": "8370"
        },
        {
          "upTo": "720000",
          "rateNum": "0",
          "fixedMinor": "8946"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "9432"
        }
      ],
      "motoLicenseCc": [
        {
          "upTo": "15000",
          "rateNum": "0",
          "fixedMinor": "0",
          "label": "≤ 150 c.c."
        },
        {
          "upTo": "25000",
          "rateNum": "0",
          "fixedMinor": "800",
          "label": "151 – 250 c.c."
        },
        {
          "upTo": "50000",
          "rateNum": "0",
          "fixedMinor": "1620",
          "label": "251 – 500 c.c."
        },
        {
          "upTo": "60000",
          "rateNum": "0",
          "fixedMinor": "2160",
          "label": "501 – 600 c.c."
        },
        {
          "upTo": "120000",
          "rateNum": "0",
          "fixedMinor": "4320",
          "label": "601 – 1,200 c.c."
        },
        {
          "upTo": "180000",
          "rateNum": "0",
          "fixedMinor": "7120",
          "label": "1,201 – 1,800 c.c."
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "11230",
          "label": "≥ 1,801 c.c."
        }
      ],
      "motoFuelCc": [
        {
          "upTo": "5000",
          "rateNum": "0",
          "fixedMinor": "300"
        },
        {
          "upTo": "12500",
          "rateNum": "0",
          "fixedMinor": "450"
        },
        {
          "upTo": "25000",
          "rateNum": "0",
          "fixedMinor": "600"
        },
        {
          "upTo": "50000",
          "rateNum": "0",
          "fixedMinor": "900"
        },
        {
          "upTo": "60000",
          "rateNum": "0",
          "fixedMinor": "1200"
        },
        {
          "upTo": "120000",
          "rateNum": "0",
          "fixedMinor": "1800"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "2010"
        }
      ],
      "truckLicenseCc": [
        {
          "upTo": "50000",
          "rateNum": "0",
          "fixedMinor": "900",
          "label": "≤ 500 c.c."
        },
        {
          "upTo": "60000",
          "rateNum": "0",
          "fixedMinor": "1080",
          "label": "501 – 600 c.c."
        },
        {
          "upTo": "120000",
          "rateNum": "0",
          "fixedMinor": "1800",
          "label": "601 – 1,200 c.c."
        },
        {
          "upTo": "180000",
          "rateNum": "0",
          "fixedMinor": "2700",
          "label": "1,201 – 1,800 c.c."
        },
        {
          "upTo": "240000",
          "rateNum": "0",
          "fixedMinor": "3600",
          "label": "1,801 – 2,400 c.c."
        },
        {
          "upTo": "300000",
          "rateNum": "0",
          "fixedMinor": "4500",
          "label": "2,401 – 3,000 c.c."
        },
        {
          "upTo": "360000",
          "rateNum": "0",
          "fixedMinor": "5400",
          "label": "3,001 – 3,600 c.c."
        },
        {
          "upTo": "420000",
          "rateNum": "0",
          "fixedMinor": "6300",
          "label": "3,601 – 4,200 c.c."
        },
        {
          "upTo": "480000",
          "rateNum": "0",
          "fixedMinor": "7200",
          "label": "4,201 – 4,800 c.c."
        },
        {
          "upTo": "540000",
          "rateNum": "0",
          "fixedMinor": "8100",
          "label": "4,801 – 5,400 c.c."
        },
        {
          "upTo": "600000",
          "rateNum": "0",
          "fixedMinor": "9000",
          "label": "5,401 – 6,000 c.c."
        },
        {
          "upTo": "660000",
          "rateNum": "0",
          "fixedMinor": "9900",
          "label": "6,001 – 6,600 c.c."
        },
        {
          "upTo": "720000",
          "rateNum": "0",
          "fixedMinor": "10800",
          "label": "6,601 – 7,200 c.c."
        },
        {
          "upTo": "780000",
          "rateNum": "0",
          "fixedMinor": "11700",
          "label": "7,201 – 7,800 c.c."
        },
        {
          "upTo": "840000",
          "rateNum": "0",
          "fixedMinor": "12600",
          "label": "7,801 – 8,400 c.c."
        },
        {
          "upTo": "900000",
          "rateNum": "0",
          "fixedMinor": "13500",
          "label": "8,401 – 9,000 c.c."
        },
        {
          "upTo": "960000",
          "rateNum": "0",
          "fixedMinor": "14400",
          "label": "9,001 – 9,600 c.c."
        },
        {
          "upTo": "1020000",
          "rateNum": "0",
          "fixedMinor": "15300",
          "label": "9,601 – 10,200 c.c."
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "16200",
          "label": "≥ 10,201 c.c."
        }
      ],
      "truckFuelGasCc": [
        {
          "upTo": "50000",
          "rateNum": "0",
          "fixedMinor": "2160"
        },
        {
          "upTo": "60000",
          "rateNum": "0",
          "fixedMinor": "2880"
        },
        {
          "upTo": "120000",
          "rateNum": "0",
          "fixedMinor": "4320"
        },
        {
          "upTo": "180000",
          "rateNum": "0",
          "fixedMinor": "4800"
        },
        {
          "upTo": "240000",
          "rateNum": "0",
          "fixedMinor": "7710"
        },
        {
          "upTo": "300000",
          "rateNum": "0",
          "fixedMinor": "9900"
        },
        {
          "upTo": "360000",
          "rateNum": "0",
          "fixedMinor": "11880"
        },
        {
          "upTo": "420000",
          "rateNum": "0",
          "fixedMinor": "13500"
        },
        {
          "upTo": "480000",
          "rateNum": "0",
          "fixedMinor": "15420"
        },
        {
          "upTo": "540000",
          "rateNum": "0",
          "fixedMinor": "16740"
        },
        {
          "upTo": "600000",
          "rateNum": "0",
          "fixedMinor": "18000"
        },
        {
          "upTo": "660000",
          "rateNum": "0",
          "fixedMinor": "19170"
        },
        {
          "upTo": "720000",
          "rateNum": "0",
          "fixedMinor": "20490"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "25530"
        }
      ],
      "truckFuelDieselCc": [
        {
          "upTo": "50000",
          "rateNum": "0",
          "fixedMinor": "1296"
        },
        {
          "upTo": "60000",
          "rateNum": "0",
          "fixedMinor": "1728"
        },
        {
          "upTo": "120000",
          "rateNum": "0",
          "fixedMinor": "2592"
        },
        {
          "upTo": "180000",
          "rateNum": "0",
          "fixedMinor": "2880"
        },
        {
          "upTo": "240000",
          "rateNum": "0",
          "fixedMinor": "4626"
        },
        {
          "upTo": "300000",
          "rateNum": "0",
          "fixedMinor": "5940"
        },
        {
          "upTo": "360000",
          "rateNum": "0",
          "fixedMinor": "7128"
        },
        {
          "upTo": "420000",
          "rateNum": "0",
          "fixedMinor": "8100"
        },
        {
          "upTo": "480000",
          "rateNum": "0",
          "fixedMinor": "9252"
        },
        {
          "upTo": "540000",
          "rateNum": "0",
          "fixedMinor": "10044"
        },
        {
          "upTo": "600000",
          "rateNum": "0",
          "fixedMinor": "10800"
        },
        {
          "upTo": "660000",
          "rateNum": "0",
          "fixedMinor": "11502"
        },
        {
          "upTo": "720000",
          "rateNum": "0",
          "fixedMinor": "12294"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "15318"
        }
      ],
      "evCarLicenseHp": [
        {
          "upTo": "3800",
          "rateNum": "0",
          "fixedMinor": "1620",
          "label": "≤ 38 HP / 38.6 PS"
        },
        {
          "upTo": "5600",
          "rateNum": "0",
          "fixedMinor": "2160",
          "label": "38.1–56 HP / 38.7–56.8 PS"
        },
        {
          "upTo": "8300",
          "rateNum": "0",
          "fixedMinor": "4320",
          "label": "56.1–83 HP / 56.9–84.2 PS"
        },
        {
          "upTo": "18200",
          "rateNum": "0",
          "fixedMinor": "7120",
          "label": "83.1–182 HP / 84.3–184.7 PS"
        },
        {
          "upTo": "26200",
          "rateNum": "0",
          "fixedMinor": "11230",
          "label": "182.1–262 HP / 184.8–265.9 PS"
        },
        {
          "upTo": "32200",
          "rateNum": "0",
          "fixedMinor": "15210",
          "label": "262.1–322 HP / 266.0–326.8 PS"
        },
        {
          "upTo": "41400",
          "rateNum": "0",
          "fixedMinor": "28220",
          "label": "322.1–414 HP / 326.9–420.2 PS"
        },
        {
          "upTo": "46900",
          "rateNum": "0",
          "fixedMinor": "46170",
          "label": "414.1–469 HP / 420.3–476.0 PS"
        },
        {
          "upTo": "50900",
          "rateNum": "0",
          "fixedMinor": "69690",
          "label": "469.1–509 HP / 476.1–516.6 PS"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "117000",
          "label": "≥ 509.1 HP / 516.7 PS"
        }
      ],
      "evCarLicensePs": [
        {
          "upTo": "3860",
          "rateNum": "0",
          "fixedMinor": "1620",
          "label": "≤ 38 HP / 38.6 PS"
        },
        {
          "upTo": "5680",
          "rateNum": "0",
          "fixedMinor": "2160",
          "label": "38.1–56 HP / 38.7–56.8 PS"
        },
        {
          "upTo": "8420",
          "rateNum": "0",
          "fixedMinor": "4320",
          "label": "56.1–83 HP / 56.9–84.2 PS"
        },
        {
          "upTo": "18470",
          "rateNum": "0",
          "fixedMinor": "7120",
          "label": "83.1–182 HP / 84.3–184.7 PS"
        },
        {
          "upTo": "26590",
          "rateNum": "0",
          "fixedMinor": "11230",
          "label": "182.1–262 HP / 184.8–265.9 PS"
        },
        {
          "upTo": "32680",
          "rateNum": "0",
          "fixedMinor": "15210",
          "label": "262.1–322 HP / 266.0–326.8 PS"
        },
        {
          "upTo": "42020",
          "rateNum": "0",
          "fixedMinor": "28220",
          "label": "322.1–414 HP / 326.9–420.2 PS"
        },
        {
          "upTo": "47600",
          "rateNum": "0",
          "fixedMinor": "46170",
          "label": "414.1–469 HP / 420.3–476.0 PS"
        },
        {
          "upTo": "51660",
          "rateNum": "0",
          "fixedMinor": "69690",
          "label": "469.1–509 HP / 476.1–516.6 PS"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "117000",
          "label": "≥ 509.1 HP / 516.7 PS"
        }
      ],
      "evMotoLicenseHp": [
        {
          "upTo": "2019",
          "rateNum": "0",
          "fixedMinor": "0",
          "label": "≤ 20.19 HP / 21.54 PS"
        },
        {
          "upTo": "4003",
          "rateNum": "0",
          "fixedMinor": "800",
          "label": "20.20–40.03 HP / 21.55–42.71 PS"
        },
        {
          "upTo": "5007",
          "rateNum": "0",
          "fixedMinor": "1620",
          "label": "40.04–50.07 HP / 42.72–53.43 PS"
        },
        {
          "upTo": "5879",
          "rateNum": "0",
          "fixedMinor": "2160",
          "label": "50.08–58.79 HP / 53.44–62.73 PS"
        },
        {
          "upTo": "11411",
          "rateNum": "0",
          "fixedMinor": "4320",
          "label": "58.80–114.11 HP / 62.74–121.76 PS"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "7120",
          "label": "≥ 114.12 HP / 121.77 PS"
        }
      ],
      "evMotoLicensePs": [
        {
          "upTo": "2154",
          "rateNum": "0",
          "fixedMinor": "0",
          "label": "≤ 20.19 HP / 21.54 PS"
        },
        {
          "upTo": "4271",
          "rateNum": "0",
          "fixedMinor": "800",
          "label": "20.20–40.03 HP / 21.55–42.71 PS"
        },
        {
          "upTo": "5343",
          "rateNum": "0",
          "fixedMinor": "1620",
          "label": "40.04–50.07 HP / 42.72–53.43 PS"
        },
        {
          "upTo": "6273",
          "rateNum": "0",
          "fixedMinor": "2160",
          "label": "50.08–58.79 HP / 53.44–62.73 PS"
        },
        {
          "upTo": "12176",
          "rateNum": "0",
          "fixedMinor": "4320",
          "label": "58.80–114.11 HP / 62.74–121.76 PS"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "7120",
          "label": "≥ 114.12 HP / 121.77 PS"
        }
      ],
      "evTruckLicenseHp": [
        {
          "upTo": "13800",
          "rateNum": "0",
          "fixedMinor": "4500",
          "label": "≤ 138 HP / 140.1 PS"
        },
        {
          "upTo": "20000",
          "rateNum": "0",
          "fixedMinor": "6300",
          "label": "138.1–200 HP / 140.2–203.0 PS"
        },
        {
          "upTo": "24700",
          "rateNum": "0",
          "fixedMinor": "8100",
          "label": "200.1–247 HP / 203.1–250.7 PS"
        },
        {
          "upTo": "28600",
          "rateNum": "0",
          "fixedMinor": "9900",
          "label": "247.1–286 HP / 250.8–290.3 PS"
        },
        {
          "upTo": "33600",
          "rateNum": "0",
          "fixedMinor": "11700",
          "label": "286.1–336 HP / 290.4–341.0 PS"
        },
        {
          "upTo": "36100",
          "rateNum": "0",
          "fixedMinor": "13500",
          "label": "336.1–361 HP / 341.1–366.4 PS"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "15300",
          "label": "≥ 361.1 HP / 366.5 PS"
        }
      ],
      "evTruckLicensePs": [
        {
          "upTo": "14010",
          "rateNum": "0",
          "fixedMinor": "4500",
          "label": "≤ 138 HP / 140.1 PS"
        },
        {
          "upTo": "20300",
          "rateNum": "0",
          "fixedMinor": "6300",
          "label": "138.1–200 HP / 140.2–203.0 PS"
        },
        {
          "upTo": "25070",
          "rateNum": "0",
          "fixedMinor": "8100",
          "label": "200.1–247 HP / 203.1–250.7 PS"
        },
        {
          "upTo": "29030",
          "rateNum": "0",
          "fixedMinor": "9900",
          "label": "247.1–286 HP / 250.8–290.3 PS"
        },
        {
          "upTo": "34100",
          "rateNum": "0",
          "fixedMinor": "11700",
          "label": "286.1–336 HP / 290.4–341.0 PS"
        },
        {
          "upTo": "36640",
          "rateNum": "0",
          "fixedMinor": "13500",
          "label": "336.1–361 HP / 341.1–366.4 PS"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "15300",
          "label": "≥ 361.1 HP / 366.5 PS"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "isMoto",
      "op": "logic.eq",
      "args": [
        "$in.type",
        {
          "literal": "moto"
        }
      ]
    },
    {
      "id": "isTruck",
      "op": "logic.eq",
      "args": [
        "$in.type",
        {
          "literal": "truck"
        }
      ]
    },
    {
      "id": "isEv",
      "op": "logic.eq",
      "args": [
        "$in.fuel",
        {
          "literal": "ev"
        }
      ]
    },
    {
      "id": "isDiesel",
      "op": "logic.eq",
      "args": [
        "$in.fuel",
        {
          "literal": "diesel"
        }
      ]
    },
    {
      "id": "isPs",
      "op": "logic.eq",
      "args": [
        "$in.evUnit",
        {
          "literal": "ps"
        }
      ]
    },
    {
      "id": "isSellerRule",
      "op": "logic.eq",
      "args": [
        "$in.rule",
        {
          "literal": "seller"
        }
      ]
    },
    {
      "id": "carLic",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.carLicenseCc"
      ],
      "errorField": "spec"
    },
    {
      "id": "carFuelGas",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.carFuelGasCc"
      ],
      "errorField": "spec"
    },
    {
      "id": "carFuelDiesel",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.carFuelDieselCc"
      ],
      "errorField": "spec"
    },
    {
      "id": "carFuel",
      "op": "logic.if",
      "args": [
        "$n.isDiesel",
        "$n.carFuelDiesel",
        "$n.carFuelGas"
      ]
    },
    {
      "id": "motoLic",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.motoLicenseCc"
      ],
      "errorField": "spec"
    },
    {
      "id": "motoFuel",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.motoFuelCc"
      ],
      "errorField": "spec"
    },
    {
      "id": "truckLic",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.truckLicenseCc"
      ],
      "errorField": "spec"
    },
    {
      "id": "truckFuelGas",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.truckFuelGasCc"
      ],
      "errorField": "spec"
    },
    {
      "id": "truckFuelDiesel",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.truckFuelDieselCc"
      ],
      "errorField": "spec"
    },
    {
      "id": "truckFuel",
      "op": "logic.if",
      "args": [
        "$n.isDiesel",
        "$n.truckFuelDiesel",
        "$n.truckFuelGas"
      ]
    },
    {
      "id": "nonMotoLic",
      "op": "logic.if",
      "args": [
        "$n.isTruck",
        "$n.truckLic",
        "$n.carLic"
      ]
    },
    {
      "id": "iceLic",
      "op": "logic.if",
      "args": [
        "$n.isMoto",
        "$n.motoLic",
        "$n.nonMotoLic"
      ]
    },
    {
      "id": "nonMotoFuel",
      "op": "logic.if",
      "args": [
        "$n.isTruck",
        "$n.truckFuel",
        "$n.carFuel"
      ]
    },
    {
      "id": "iceFuel",
      "op": "logic.if",
      "args": [
        "$n.isMoto",
        "$n.motoFuel",
        "$n.nonMotoFuel"
      ]
    },
    {
      "id": "evCarLicHp",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.evCarLicenseHp"
      ],
      "errorField": "spec"
    },
    {
      "id": "evCarLicPs",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.evCarLicensePs"
      ],
      "errorField": "spec"
    },
    {
      "id": "evCarLic",
      "op": "logic.if",
      "args": [
        "$n.isPs",
        "$n.evCarLicPs",
        "$n.evCarLicHp"
      ]
    },
    {
      "id": "evMotoLicHp",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.evMotoLicenseHp"
      ],
      "errorField": "spec"
    },
    {
      "id": "evMotoLicPs",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.evMotoLicensePs"
      ],
      "errorField": "spec"
    },
    {
      "id": "evMotoLic",
      "op": "logic.if",
      "args": [
        "$n.isPs",
        "$n.evMotoLicPs",
        "$n.evMotoLicHp"
      ]
    },
    {
      "id": "evTruckLicHp",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.evTruckLicenseHp"
      ],
      "errorField": "spec"
    },
    {
      "id": "evTruckLicPs",
      "op": "tier.whole",
      "args": [
        "$in.spec",
        "$p.evTruckLicensePs"
      ],
      "errorField": "spec"
    },
    {
      "id": "evTruckLic",
      "op": "logic.if",
      "args": [
        "$n.isPs",
        "$n.evTruckLicPs",
        "$n.evTruckLicHp"
      ]
    },
    {
      "id": "evNonMotoLic",
      "op": "logic.if",
      "args": [
        "$n.isTruck",
        "$n.evTruckLic",
        "$n.evCarLic"
      ]
    },
    {
      "id": "evStatLic",
      "op": "logic.if",
      "args": [
        "$n.isMoto",
        "$n.evMotoLic",
        "$n.evNonMotoLic"
      ]
    },
    {
      "id": "statutoryLicense",
      "op": "logic.if",
      "args": [
        "$n.isEv",
        "$n.evStatLic",
        "$n.iceLic"
      ]
    },
    {
      "id": "evEffectiveLicense",
      "op": "logic.if",
      "args": [
        "$in.evSimulate",
        "$n.evStatLic",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "annualLicense",
      "op": "logic.if",
      "args": [
        "$n.isEv",
        "$n.evEffectiveLicense",
        "$n.iceLic"
      ]
    },
    {
      "id": "annualFuel",
      "op": "logic.if",
      "args": [
        "$n.isEv",
        {
          "int": "0"
        },
        "$n.iceFuel"
      ]
    },
    {
      "id": "annualTotal",
      "op": "math.add",
      "args": [
        "$n.annualLicense",
        "$n.annualFuel"
      ]
    },
    {
      "id": "tenureFrom1900",
      "op": "date.tenure",
      "args": [
        {
          "literal": "1900-01-01"
        },
        "$in.date"
      ],
      "errorField": "date"
    },
    {
      "id": "yearJan1",
      "op": "lookup.exact",
      "args": [
        "$p.years",
        "$n.tenureFrom1900.fullYears"
      ],
      "field": "jan1",
      "errorField": "date"
    },
    {
      "id": "yearDaysStr",
      "op": "lookup.exact",
      "args": [
        "$p.years",
        "$n.tenureFrom1900.fullYears"
      ],
      "field": "days",
      "errorField": "date"
    },
    {
      "id": "totalDays",
      "op": "math.add",
      "args": [
        "$n.yearDaysStr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "yearStr",
      "op": "lookup.exact",
      "args": [
        "$p.years",
        "$n.tenureFrom1900.fullYears"
      ],
      "field": "year",
      "errorField": "date"
    },
    {
      "id": "taxYear",
      "op": "math.add",
      "args": [
        "$n.yearStr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isLeap",
      "op": "lookup.exact",
      "args": [
        "$p.years",
        "$n.tenureFrom1900.fullYears"
      ],
      "field": "leap",
      "errorField": "date"
    },
    {
      "id": "dayIndexPlusOneObj",
      "op": "date.days",
      "args": [
        "$n.yearJan1",
        "$in.date"
      ],
      "includeStart": true,
      "includeEnd": true,
      "errorField": "date"
    },
    {
      "id": "dayIndexPlusOne",
      "op": "math.add",
      "args": [
        "$n.dayIndexPlusOneObj.calendarDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "dayIndex",
      "op": "math.sub",
      "args": [
        "$n.dayIndexPlusOne",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "sellerDays",
      "op": "logic.if",
      "args": [
        "$n.isSellerRule",
        "$n.dayIndexPlusOne",
        "$n.dayIndex"
      ]
    },
    {
      "id": "buyerDays",
      "op": "math.sub",
      "args": [
        "$n.totalDays",
        "$n.sellerDays"
      ]
    },
    {
      "id": "buyerLicense",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualLicense",
        "$n.buyerDays",
        "$n.totalDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sellerLicense",
      "op": "math.sub",
      "args": [
        "$n.annualLicense",
        "$n.buyerLicense"
      ]
    },
    {
      "id": "buyerFuel",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualFuel",
        "$n.buyerDays",
        "$n.totalDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sellerFuel",
      "op": "math.sub",
      "args": [
        "$n.annualFuel",
        "$n.buyerFuel"
      ]
    },
    {
      "id": "buyerTotal",
      "op": "math.add",
      "args": [
        "$n.buyerLicense",
        "$n.buyerFuel"
      ]
    },
    {
      "id": "sellerTotal",
      "op": "math.add",
      "args": [
        "$n.sellerLicense",
        "$n.sellerFuel"
      ]
    }
  ],
  "outputs": [
    {
      "id": "licenseTaxTwd",
      "ref": "$n.annualLicense",
      "type": "money"
    },
    {
      "id": "fuelFeeTwd",
      "ref": "$n.annualFuel",
      "type": "money"
    },
    {
      "id": "totalAnnualTwd",
      "ref": "$n.annualTotal",
      "type": "money"
    },
    {
      "id": "statutoryLicense",
      "ref": "$n.statutoryLicense",
      "type": "money"
    },
    {
      "id": "year",
      "ref": "$n.taxYear",
      "type": "integer",
      "unit": "year"
    },
    {
      "id": "leap",
      "ref": "$n.isLeap",
      "type": "boolean"
    },
    {
      "id": "totalDays",
      "ref": "$n.totalDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "sellerDays",
      "ref": "$n.sellerDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "buyerDays",
      "ref": "$n.buyerDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "buyerLicense",
      "ref": "$n.buyerLicense",
      "type": "money"
    },
    {
      "id": "sellerLicense",
      "ref": "$n.sellerLicense",
      "type": "money"
    },
    {
      "id": "buyerFuel",
      "ref": "$n.buyerFuel",
      "type": "money"
    },
    {
      "id": "sellerFuel",
      "ref": "$n.sellerFuel",
      "type": "money"
    },
    {
      "id": "buyerTotal",
      "ref": "$n.buyerTotal",
      "type": "money"
    },
    {
      "id": "sellerTotal",
      "ref": "$n.sellerTotal",
      "type": "money"
    },
    {
      "id": "evExempt",
      "ref": "$n.isEv",
      "type": "boolean"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "buyerTotal",
          "sellerTotal",
          "totalAnnualTwd"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "allowlist",
    "shareFields": [
      "type",
      "fuel",
      "spec",
      "evUnit",
      "evSimulate",
      "date",
      "rule"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "TW-CAR-LAW-01-GAS-1200CC",
      "TW-CAR-LAW-02-GAS-1500CC",
      "TW-CAR-LAW-03-GAS-2000CC",
      "TW-CAR-LAW-04-GAS-2500CC",
      "TW-CAR-LAW-05-EV-EXEMPT-2026",
      "TW-CAR-LEAP-2028-02-29-DIESEL",
      "TW-MOTO-125CC-151CC-CLIFF",
      "TW-TRUCK-2400CC-DIESEL",
      "TW-EV-CAR-2068PS-SIM",
      "TW-EV-MOTO-2019HP-2020HP"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
