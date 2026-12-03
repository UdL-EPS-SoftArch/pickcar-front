Feature: Access by role
  Each area is only for its role. Anonymous users log in first and come back.

  Scenario: An anonymous user is sent to login and comes back afterwards
    Given I open the page "/me/bookings"
    Then I should be on the login page with next "/me/bookings"
    When I enter "demo@sample.app" and "password"
    Then I should be on the page "/me/bookings"
    And the page heading is "My bookings"

  Scenario: A driver opening the admin area sees Access denied
    Given I am logged in as "demo@sample.app" with password "password"
    When I open the page "/admin"
    Then I should see the access denied page

  Scenario: A driver opening the company area sees Access denied
    Given I am logged in as "demo@sample.app" with password "password"
    When I open the page "/company/bookings"
    Then I should see the access denied page

  Scenario: An admin opening the driver area sees Access denied
    Given I am logged in as "admin@sample.app" with password "password"
    When I open the page "/me/bookings"
    Then I should see the access denied page

  Scenario: An admin can open the admin area
    Given I am logged in as "admin@sample.app" with password "password"
    When I open the page "/admin"
    Then the page heading is "Admin dashboard"

  Scenario Outline: The login page ignores external next paths
    Given I open the page "/login?next=<next>"
    When I enter "demo@sample.app" and "password"
    Then I should see the user page for "demo@sample.app"

    Examples:
      | next                    |
      | https://example.com     |
      | //example.com           |
      | /\\example.com          |
