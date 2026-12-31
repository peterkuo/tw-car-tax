# LAW-SPEC: Taiwan Vehicle License Tax & Fuel Fee 2026 (`tw-car-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `tw-car-tax`
- **Jurisdiction**: Taiwan (TW — Ministry of Finance & Ministry of Transportation and Communications)
- **Statute / Scheme**: Vehicle License Tax Act (使用牌照稅法) & Highway Usage Maintenance Fee / Fuel Fee (汽車燃料使用費) — Private Passenger Car cc Brackets & Pure EV Exemption Extended Through 2030-12-31
- **Active Law Window**: `2026-01-01` to `2030-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: TWD (NT$); exact statutory annual bracket integer amounts.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Finance Taiwan (財政部賦稅署) | 使用牌照稅稅額表及電動車免徵使用牌照稅延長至2030年12月31日 | https://www.etax.nat.gov.tw/ |
| S2 | Highway Bureau MOTC (交通部公路局) | 汽機車燃料使用費費額表（自用小客車排氣量級距） | https://www.thb.gov.tw/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `propulsion` | enum | `gasoline` \| `diesel` \| `ev` | `gasoline` | Pure EVs are exempt from both license tax (local gov authorized) and fuel fee through `2030-12-31`. |
| `engineCc` | integer | `> 0` | `1800` | Cylinder displacement in cc for ICE/hybrid vehicles. |

### 3.2 Core Statutory Constants (2026 Private Passenger Car — Gasoline, S1, S2)
- `<= 500 cc`: License `1,620` + Fuel `2,160` = **`NT$3,780`**
- `501 – 600 cc`: License `2,160` + Fuel `2,880` = **`NT$5,040`**
- `601 – 1,200 cc`: License `4,320` + Fuel `4,320` = **`NT$8,640`**
- `1,201 – 1,800 cc`: License `7,120` + Fuel `4,800` = **`NT$11,920`**
- `1,801 – 2,400 cc`: License `11,230` + Fuel `6,180` = **`NT$17,410`**
- `2,401 – 3,000 cc`: License `15,210` + Fuel `7,200` = **`NT$22,410`**
- `3,001 – 3,600 cc`: License `28,220` + Fuel `8,640` = **`NT$36,860`**
- `3,601 – 4,200 cc`: License `28,220` + Fuel `9,810` = **`NT$38,030`**
- **Pure EV (2026–2030)**: License `NT$0` + Fuel `NT$0` = **`NT$0`** (exemption extended to `2030-12-31`).

### 3.3 Exact Calculation Algorithm
```text
if propulsion == 'ev':
  licenseTaxTwd = 0; fuelFeeTwd = 0; totalAnnualTwd = 0
else:
  licenseTaxTwd = lookupLicenseTax(engineCc)
  fuelFeeTwd = lookupFuelFee(engineCc, propulsion)
  totalAnnualTwd = licenseTaxTwd + fuelFeeTwd
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Gasoline 1,200 cc -> License 4,320 + Fuel 4,320 = NT$8,640)**: `propulsion=gasoline, engineCc=1200, licenseTaxTwd=4320, fuelFeeTwd=4320, totalAnnualTwd=8640` (S1, S2).
2. **Case 2 (Gasoline 1,500 cc -> License 7,120 + Fuel 4,800 = NT$11,920)**: `propulsion=gasoline, engineCc=1500, licenseTaxTwd=7120, fuelFeeTwd=4800, totalAnnualTwd=11920` (S1, S2).
3. **Case 3 (Gasoline 2,000 cc -> License 11,230 + Fuel 6,180 = NT$17,410)**: `propulsion=gasoline, engineCc=2000, licenseTaxTwd=11230, fuelFeeTwd=6180, totalAnnualTwd=17410` (S1, S2).
4. **Case 4 (Gasoline 2,500 cc -> License 15,210 + Fuel 7,200 = NT$22,410)**: `propulsion=gasoline, engineCc=2500, licenseTaxTwd=15210, fuelFeeTwd=7200, totalAnnualTwd=22410` (S1, S2).
5. **Case 5 (2026 Pure EV -> Exempt through 2030-12-31 = NT$0)**: `propulsion=ev, licenseTaxTwd=0, fuelFeeTwd=0, totalAnnualTwd=0` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Taiwan 2026 private car license tax + fuel fee cc tiers and pure EV exemption extension through 2030-12-31 across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B14 | `verified-enacted-in-force` | Blind runtime audit of `app.js` matched 2026 cc brackets, 2030-12-31 EV exemption, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
