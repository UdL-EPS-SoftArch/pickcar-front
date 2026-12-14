Feature: Landing page search
  As a driver
  I want to search for cars from the main page
  So that I can find a car for my dates

  Scenario: A visitor who searches logs in first and comes back to the results
    Given I open the main page
    When I search cars in "Lleida" from 1 days to 3 days from now
    Then I should be on the login page
    When I enter "demo@sample.app" and "password"
    Then I should be on the search page for "Lleida"

  Scenario: A logged-in driver goes straight to the results
    Given I am logged in as "demo@sample.app" with password "password"
    And I open the main page
    When I search cars in "Lleida" from 1 days to 3 days from now
    Then I should be on the search page for "Lleida"

  Scenario: Location is required
    Given I open the main page
    When I search cars in "" from 1 days to 3 days from now
    Then I should see the search error "Location is required"
    And I should still be on the main page

  Scenario: Return must be after pickup
    Given I open the main page
    When I search cars in "Lleida" from 3 days to 1 days from now
    Then I should see the search error "Return time must be after pickup time"
    And I should still be on the main page

  Scenario: Pickup cannot be in the past
    Given I open the main page
    When I search cars in "Lleida" from -1 days to 2 days from now
    Then I should see the search error "Pickup time cannot be in the past"

  Scenario: The search sends the dates with the time zone
    Given I am logged in as "demo@sample.app" with password "password"
    And I open the main page
    When I search cars in "Lleida" from 1 days to 3 days from now
    Then the search dates in the address carry a UTC offset

  Scenario: Past days cannot be picked
    Given I open the main page
    Then the pickup date cannot be earlier than now
    When I pick a pickup 2 days from now
    Then the return date cannot be earlier than the pickup

  Scenario: The dates work on a phone and with the keyboard
    Given I use a screen 360 pixels wide
    And I open the main page
    Then the page has no horizontal scroll
    When I move with Tab from the location field
    Then the focus goes to the pickup date and then to the return date
