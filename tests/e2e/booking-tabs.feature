Feature: Booking tabs
  /me/bookings groups the driver's bookings by status. Every backend status
  (pickcar-API Booking.Status) belongs to exactly one tab.

  Scenario Outline: Each status goes to one tab
    Then a "<status>" booking is in the "<tab>" tab

    Examples:
      | status          | tab       |
      | PENDING_PAYMENT | upcoming  |
      | CONFIRMED       | upcoming  |
      | ACTIVE          | active    |
      | COMPLETED       | past      |
      | CANCELLED       | cancelled |
      | EXPIRED         | cancelled |

  Scenario: A status the frontend does not know is in no tab
    Then a "SOMETHING_NEW" booking is in no tab

  Scenario Outline: The tab comes from the address
    When I read the tab "<param>" from the address
    Then the selected tab is "<tab>"

    Examples:
      | param     | tab       |
      | upcoming  | upcoming  |
      | active    | active    |
      | past      | past      |
      | cancelled | cancelled |
      | nonsense  | upcoming  |
      |           | upcoming  |

  Scenario: Upcoming bookings come soonest first and history latest first
    Given these bookings:
      | name | status    | pickup               |
      | A    | CONFIRMED | 2026-07-10T10:00:00Z |
      | B    | CANCELLED | 2026-05-01T10:00:00Z |
      | C    | PENDING_PAYMENT | 2026-07-01T10:00:00Z |
      | D    | EXPIRED   | 2026-06-01T10:00:00Z |
      | E    | COMPLETED | 2026-04-01T10:00:00Z |
    Then the "upcoming" tab lists "C, A"
    And the "cancelled" tab lists "D, B"
    And the "past" tab lists "E"
    And the "active" tab lists ""
    And the tab counts are upcoming 2, active 0, past 1 and cancelled 2

  Scenario Outline: Lists are split in pages
    Given a list of <total> bookings
    When I take page <page> with <size> per page
    Then I get <items> bookings on page <number> of <pages>

    Examples:
      | total | page | size | items | number | pages |
      | 25    | 0    | 10   | 10    | 0      | 3     |
      | 25    | 2    | 10   | 5     | 2      | 3     |
      | 25    | 7    | 10   | 5     | 2      | 3     |
      | 25    | -1   | 10   | 10    | 0      | 3     |
      | 0     | 0    | 10   | 0     | 0      | 0     |
