Feature: Pickup and return dates
  Search and booking share the backend rules (pickcar-API #54) and send
  the dates in ISO 8601 with the user's UTC offset.

  Scenario Outline: Date range rules
    Given the time is "2026-06-01T12:00"
    When I check the pickup "<pickup>" and the return "<return>"
    Then the pickup error is "<pickup error>"
    And the return error is "<return error>"

    Examples:
      | pickup           | return           | pickup error                     | return error                          |
      | 2026-06-02T10:00 | 2026-06-04T10:00 |                                  |                                       |
      | 2026-06-01T12:00 | 2026-06-01T13:00 |                                  |                                       |
      | 2026-05-31T10:00 | 2026-06-02T10:00 | Pickup time cannot be in the past |                                       |
      | 2026-06-04T10:00 | 2026-06-02T10:00 |                                  | Return time must be after pickup time |
      | 2026-06-04T10:00 | 2026-06-04T10:00 |                                  | Return time must be after pickup time |
      |                  |                  | Pickup date is required          | Return date is required               |

  Scenario: Dates are sent with the time zone offset
    When I convert the local time "2026-12-10T10:00" for the backend
    Then the result is "2026-12-10T10:00:00" followed by the UTC offset
    And it is the same instant as the local time
