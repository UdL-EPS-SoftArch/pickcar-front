Feature: Booking details
  Drivers open one of their bookings from /me/bookings. The backend cannot approve
  drivers or vehicles yet (#1, gaps B3 and B7), so no booking can be made here:
  these scenarios cover bookings that cannot be shown. The actions per status
  are in booking-actions.feature.

  Scenario Outline: A booking that is not the driver's shows not found
    Given I am logged in as a driver
    When I open the page "/me/bookings/<id>"
    Then I see the empty state "Booking not found"
    When I click the link "My bookings"
    Then I should be on the page "/me/bookings"

    Examples:
      | id     |
      | 999999 |
      | abc    |

  Scenario: Anonymous users log in first
    When I open the page "/me/bookings/1"
    Then I should be on the login page with next "/me/bookings/1"
