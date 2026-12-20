Feature: Price breakdown
  The backend calculates and freezes every booking price (pickcar-API PricingService).
  The UI shows those amounts as they are and only works out the number of days for the label.

  Scenario Outline: Days charged follow the backend rule
    When I count the rental days from "<pickup>" to "<return>"
    Then the rental lasts <days> days

    Examples:
      | pickup               | return               | days |
      | 2026-06-01T10:00:00Z | 2026-06-04T10:00:00Z | 3    |
      | 2026-06-01T10:00:00Z | 2026-06-04T10:00:01Z | 4    |
      | 2026-06-01T10:00:00Z | 2026-06-01T11:00:00Z | 1    |
      | 2026-06-01T10:00:00Z | 2026-06-02T10:00:00Z | 1    |
      | 2026-06-01T12:00:00+02:00 | 2026-06-02T10:00:00Z | 1 |
      | 2026-06-04T10:00:00Z | 2026-06-01T10:00:00Z | null |
      | 2026-06-01T10:00:00Z | 2026-06-01T10:00:00Z | null |
      |                      | 2026-06-01T10:00:00Z | null |
      | not a date           | 2026-06-01T10:00:00Z | null |

  Scenario Outline: Tax rates are shown as percentages
    When I format the tax rate <rate>
    Then the tax rate label is "<label>"

    Examples:
      | rate  | label |
      | 0.21  | 21%   |
      | 0.2100| 21%   |
      | 0.105 | 10.5% |
      | 0.07  | 7%    |
      | 0     | 0%    |
      | 1.5   |       |
      | null  |       |

  Scenario: The breakdown takes the booking's frozen prices without recalculating them
    Given a booking from "2026-06-01T10:00:00Z" to "2026-06-04T10:00:00Z" with these prices:
      | dailyPriceCents    | 4500  |
      | extrasCents        | 1000  |
      | taxesCents         | 3045  |
      | taxRate            | 0.21  |
      | totalAmountCents   | 18545 |
      | depositAmountCents | 30000 |
    When I build its price breakdown
    Then the breakdown is:
      | dailyPriceCents | 4500  |
      | days            | 3     |
      | extrasCents     | 1000  |
      | taxesCents      | 3045  |
      | taxRate         | 0.21  |
      | totalCents      | 18545 |
      | depositCents    | 30000 |

  Scenario: Missing prices stay empty instead of becoming zero
    Given a booking from "2026-06-01T10:00:00Z" to "2026-06-02T10:00:00Z" with no prices
    When I build its price breakdown
    Then the breakdown is:
      | dailyPriceCents | null |
      | days            | 1    |
      | extrasCents     | null |
      | taxesCents      | null |
      | taxRate         | null |
      | totalCents      | null |
      | depositCents    | null |
