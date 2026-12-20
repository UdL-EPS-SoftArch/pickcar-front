Feature: Booking actions
  The booking page only offers the actions valid for the booking's status
  (pickcar-API README, Booking Lifecycle). Cancel also needs the backend's
  refund preview, which is empty once the booking can no longer be cancelled.

  Scenario Outline: Actions by status
    Given a "<status>" booking picked up on "2026-06-10T12:00:00Z" with a refund preview of <refund>
    When it is "2026-06-01T12:00:00Z"
    Then the booking actions are "<actions>"

    Examples:
      | status          | refund | actions        |
      | PENDING_PAYMENT | 0      | pay, cancel    |
      | PENDING_PAYMENT | null   | pay            |
      | CONFIRMED       | 4500   | cancel         |
      | CONFIRMED       | null   |                |
      | ACTIVE          | null   | checkOut, reportIncident |
      | COMPLETED       | null   | reportIncident |
      | CANCELLED       | null   |                |
      | EXPIRED         | null   |                |

  Scenario Outline: Check in is offered on the pickup day only
    Given a "CONFIRMED" booking picked up on "2026-06-10T12:00:00Z" with a refund preview of 4500
    When it is "<now>"
    Then the booking actions are "<actions>"

    Examples:
      | now                  | actions         |
      | 2026-06-09T12:00:00Z | cancel          |
      | 2026-06-10T08:00:00Z | checkIn, cancel |
      | 2026-06-10T15:00:00Z | checkIn, cancel |
      | 2026-06-11T12:00:00Z | cancel          |

  Scenario Outline: The deposit state comes from the succeeded payments
    Given the booking payments "<payments>"
    Then the deposit is "<state>"

    Examples:
      | payments                                                   | state    |
      |                                                            | none     |
      | CHARGE SUCCEEDED                                           | none     |
      | DEPOSIT_HOLD PENDING                                       | none     |
      | DEPOSIT_HOLD SUCCEEDED                                     | held     |
      | DEPOSIT_HOLD SUCCEEDED, DEPOSIT_RELEASE SUCCEEDED          | released |
      | DEPOSIT_HOLD SUCCEEDED, DEPOSIT_RELEASE FAILED             | held     |
      | DEPOSIT_HOLD SUCCEEDED, DEPOSIT_CAPTURE SUCCEEDED          | captured |

  Scenario Outline: The cancel dialog explains the booking's policy
    Then the rule of the "<policy>" policy mentions "<text>"

    Examples:
      | policy   | text                                   |
      | FLEXIBLE | at least 24 hours before pickup        |
      | STRICT   | half up to 48 hours before             |
      | STRICT   | Full refund up to 7 days before pickup |

  Scenario: An unknown policy has no rule to show
    Then the "SOMETHING_NEW" policy has no rule
