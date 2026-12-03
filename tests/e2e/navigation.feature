Feature: Role-aware navigation
  The header shows the links of the logged-in role, and works on a phone.

  Scenario: A visitor sees the public links
    Given I open the main page
    Then the header shows the links "Home, Rent out your fleet, Login, Register"
    And the header does not show the links "Search, My bookings, Dashboard"

  Scenario: A driver sees the driver links
    Given I am logged in as "demo@sample.app" with password "password"
    When I open the main page
    Then the header shows the links "Search, My bookings, Documents, Notifications"
    And the header does not show the links "Rent out your fleet, Login, Register, Dashboard"

  Scenario: An admin sees the admin links
    Given I am logged in as "admin@sample.app" with password "password"
    When I open the main page
    Then the header shows the links "Dashboard, Drivers, Companies, Vehicles, Incidents, Audit"
    And the header does not show the links "Search, My bookings, Rent out your fleet"

  Scenario: The user menu has the profile, settings and logout
    Given I am logged in as "demo@sample.app" with password "password"
    When I open the user menu
    Then the user menu shows "My profile, Settings, Logout"

  Scenario: Logging out brings back the public links
    Given I am logged in as "demo@sample.app" with password "password"
    When I logout
    Then the header shows the links "Home, Rent out your fleet, Login, Register"

  Scenario: On a phone the menu opens with the keyboard
    Given I use a screen 360 pixels wide
    And I open the main page
    Then the page has no horizontal scroll
    When I open the mobile menu with the keyboard
    Then the mobile menu shows the links "Home, Rent out your fleet, Login, Register"
    When I press "Escape"
    Then the mobile menu is closed

  Scenario: On a phone a driver gets the driver links in the menu
    Given I use a screen 360 pixels wide
    And I am logged in as "demo@sample.app" with password "password"
    When I open the main page
    Then the page has no horizontal scroll
    When I open the mobile menu with the keyboard
    Then the mobile menu shows the links "Search, My bookings, Documents, Notifications"
