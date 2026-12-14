Feature: Search results
  Drivers see the vehicles available for their dates and filter them.
  Every filter lives in the address (RF-CON-07, pickcar-API VehicleSearch.feature).

  Background:
    Given I am logged in as "demo@sample.app" with password "password"

  Scenario: No available vehicles shows the empty state
    When I open the search for "Lleida" from 1 days to 3 days from now
    Then I see the empty state "No vehicles available for the selected dates"

  Scenario: Filters update the address and stay after a reload
    Given I open the search for "Lleida" from 1 days to 3 days from now
    When I filter by transmission "Automatic", category "SUV" and max price "50"
    Then the address has "transmission=AUTOMATIC", "category=SUV" and "maxDailyPriceCents=5000"
    And the address still has the location "Lleida" and the dates
    When I reload the page
    Then the filters show transmission "AUTOMATIC", category "SUV" and max price "50"

  Scenario: A wrong max price is caught before searching
    Given I open the search for "Lleida" from 1 days to 3 days from now
    When I filter by transmission "Any", category "Any" and max price "cheap"
    Then I should see the field error "Enter an amount like 45 or 45,50"

  Scenario: A malformed parameter shows the backend error
    When I open the search for "Lleida" from 1 days to 3 days from now with "maxDailyPriceCents=abc"
    Then I see the search error "Failed to convert abc into java.lang.Integer"

  Scenario: Dates in the past are rejected
    When I open the search for "Lleida" from -3 days to -1 days from now
    Then I see the search error "Pickup time cannot be in the past"

  Scenario: Without dates the page asks for them
    When I open the page "/search"
    Then I see the empty state "Choose where and when"

  Scenario: On a phone the filters open in a drawer
    Given I use a screen 360 pixels wide
    And I open the search for "Lleida" from 1 days to 3 days from now
    Then the page has no horizontal scroll
    When I open the filters drawer
    And I filter by transmission "Manual", category "Any" and max price ""
    Then the filters drawer is closed
    And the address has "transmission=MANUAL", "location=Lleida" and "start="
