Feature: Pay a booking
  Drivers pay a PENDING_PAYMENT booking at /me/bookings/{id}/pay before its hold expires.
  The backend has no payment endpoint for drivers yet (#1, gap B13) and cannot approve
  drivers or vehicles (B3, B7), so no booking can be paid here: these scenarios cover the
  hold countdown, the message for each failure and the pages that need no booking.

  Scenario Outline: The countdown shows the time left on the hold
    Given a hold that expires at "<expires>"
    When it is "<now>"
    Then the countdown shows "<shown>"

    Examples:
      | expires              | now                  | shown   |
      | 2026-12-16T10:15:00Z | 2026-12-16T10:00:00Z | 15:00   |
      | 2026-12-16T10:15:00Z | 2026-12-16T10:14:58Z | 00:02   |
      | 2026-12-16T10:15:00Z | 2026-12-16T10:14:59.5Z | 00:00 |
      | 2026-12-16T12:00:00Z | 2026-12-16T10:57:51Z | 1:02:09 |

  Scenario Outline: A hold that has passed blocks the payment
    Given a hold that expires at "2026-12-16T10:15:00Z"
    When it is "<now>"
    Then the hold is <state>

    Examples:
      | now                  | state   |
      | 2026-12-16T10:14:59Z | open    |
      | 2026-12-16T10:15:00Z | expired |
      | 2026-12-16T11:00:00Z | expired |

  Scenario: A booking without a hold date has no countdown
    Given a booking without a hold date
    Then there is no countdown

  Scenario Outline: Each payment failure has its own message
    Given the backend answers the payment with <status>, code "<code>" and message "<message>"
    Then the payment failure is "<failure>"
    And its message mentions "<text>"

    Examples:
      | status | code                | message                                       | failure         | text                           |
      | 402    | CARD_DECLINED       | Card declined                                 | cardDeclined    | card was declined              |
      | 402    | DEPOSIT_DECLINED    | Deposit declined                              | depositDeclined | deposit could not be held      |
      | 409    | HOLD_EXPIRED        | Hold expired                                  | expired         | hold on this car has expired   |
      | 409    | NOT_PENDING_PAYMENT | Not pending                                   | unavailable     | no longer available            |
      | 400    |                     | The payment hold of this booking has expired  | expired         | hold on this car has expired   |
      | 400    |                     | Only PENDING_PAYMENT bookings can be paid     | unavailable     | no longer available            |

  Scenario: An unknown error keeps the backend's message
    Given the backend answers the payment with 400, code "" and message "A payment method is required"
    Then the payment failure is "other"

  Scenario: Only an expired hold or a booking no longer waiting for payment end the payment
    Then the failures that end the payment are "unavailable, expired"

  Scenario Outline: A booking that is not the driver's shows not found
    Given I am logged in as a driver
    When I open the page "/me/bookings/<id>/pay"
    Then I see the empty state "Booking not found"

    Examples:
      | id     |
      | 999999 |
      | abc    |

  Scenario: Anonymous users log in first
    When I open the page "/me/bookings/1/pay"
    Then I should be on the login page with next "/me/bookings/1/pay"
