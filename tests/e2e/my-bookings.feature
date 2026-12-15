Feature: My bookings
  Drivers find their bookings in /me/bookings, grouped in tabs that live in the address.
  The backend cannot approve drivers or vehicles yet (#1, gaps B3 and B7), so no
  booking can be made here: these scenarios cover the page with no bookings.
  The grouping and paging rules are in booking-tabs.feature.

  Background:
    Given I am logged in as a driver

  Scenario: The page opens on the upcoming tab
    When I open the page "/me/bookings"
    Then the page heading is "My bookings"
    And the booking tabs are "Upcoming, Active, Past, Cancelled"
    And the "Upcoming" booking tab is selected
    And I see the empty state "No upcoming bookings"

  Scenario: The empty upcoming tab leads to the search
    Given I open the page "/me/bookings"
    When I click the link "Search cars"
    Then I should be on the page "/search"

  Scenario Outline: Each tab has its own address and empty state
    Given I open the page "/me/bookings"
    When I open the "<tab>" booking tab
    Then the address has the booking tab "<key>"
    And the "<tab>" booking tab is selected
    And I see the empty state "<empty>"
    When I reload the page
    Then the "<tab>" booking tab is selected

    Examples:
      | tab       | key       | empty                 |
      | Active    | active    | No active rentals     |
      | Past      | past      | No past bookings      |
      | Cancelled | cancelled | No cancelled bookings |

  Scenario: An unknown tab in the address shows the upcoming tab
    When I open the page "/me/bookings?tab=nonsense"
    Then the "Upcoming" booking tab is selected

  Scenario: On a phone the tabs fit the screen
    Given I use a screen 360 pixels wide
    When I open the page "/me/bookings"
    Then the page has no horizontal scroll
