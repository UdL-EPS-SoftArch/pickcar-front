Feature: User login
  Users log in with their email and land on the home of their role.
  Unverified drivers can log in, but are told to verify their email to book.

  Scenario: A driver logs in with email and lands on search
    Given there is a registered user "E2E Driver" with email "e2e-driver@sample.app" and password "password123"
    And I open the main page
    When I click the button "Login"
    And I enter "e2e-driver@sample.app" and "password123"
    Then I should be on the page "/search"
    And the header shows the current user "E2E Driver"

  Scenario: An admin lands on the admin dashboard
    Given I open the login page
    When I enter "admin@sample.app" and "password"
    Then I should be on the page "/admin"
    And the page heading is "Admin dashboard"

  Scenario: An unverified driver is asked to verify the email
    Given there is a registered user "E2E Driver" with email "e2e-driver@sample.app" and password "password123"
    And I open the login page
    When I enter "e2e-driver@sample.app" and "password123"
    Then I should see the email verification banner
    When I click the current user in the header
    Then I should see the user page for "E2E Driver"
    And the user page shows role "DRIVER" and status "PENDING_EMAIL"
    And I should see the email verification banner

  Scenario: A verified driver does not see the banner
    Given I open the login page
    When I enter "demo@sample.app" and "password"
    Then I should be on the page "/search"
    And I should not see the email verification banner

  Scenario: Wrong password
    Given there is a registered user "E2E Driver" with email "e2e-driver@sample.app" and password "password123"
    And I open the login page
    When I enter "e2e-driver@sample.app" and "wrong-password"
    Then I should see the login error "Email or password incorrect"
    And I should be on the login page

  Scenario: Unknown email gets the same message
    Given I open the login page
    When I enter "nobody@sample.app" and "password123"
    Then I should see the login error "Email or password incorrect"

  Scenario: Login with an empty password
    Given I open the login page
    When I enter "e2e-driver@sample.app" and ""
    Then I should see the field error "must not be blank"

  Scenario: Logging out ends the session
    Given there is a registered user "E2E Driver" with email "e2e-driver@sample.app" and password "password123"
    And I am logged in as "e2e-driver@sample.app" with password "password123"
    When I logout
    Then I should not see the email verification banner
    When I open the page "/me/bookings"
    Then I should be on the login page with next "/me/bookings"
