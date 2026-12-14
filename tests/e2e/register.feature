Feature: Driver registration
  In order to rent cars with PickCar
  As a visitor
  I want to create a driver account with my email
  (scenarios and messages from RegisterUser.feature in pickcar-API)

  Scenario: Register a new driver
    Given I open the registration page
    Then the registration form has no role field
    When I register with a new email, name "New Driver" and password "password123"
    Then I should see the check your email page
    When I open the login page
    And I log in with the new email and password "password123"
    Then I should be on the page "/search"
    When I click the current user in the header
    Then I should see the user page for "New Driver"
    And the user page shows role "DRIVER" and status "PENDING_EMAIL"

  Scenario: Register an existing email
    Given there is a registered user "E2E Driver" with email "e2e-driver@sample.app" and password "password123"
    And I open the registration page
    When I register with name "Someone Else", email "e2e-driver@sample.app" and password "newpassword"
    Then I should see the field error "This email is already registered"
    And I am still on the registration page

  Scenario: Register with an empty password
    Given I open the registration page
    When I register with name "Someone", email "user@sample.app" and password ""
    Then I should see the field error "must not be blank"
    And I am still on the registration page

  Scenario: Register with an empty email
    Given I open the registration page
    When I register with name "Someone", email "" and password "password"
    Then I should see the field error "must not be blank"
    And I am still on the registration page

  Scenario: Register with an invalid email
    Given I open the registration page
    When I register with name "Someone", email "userasample.app" and password "password"
    Then I should see the field error "must be a well-formed email address"
    And I am still on the registration page

  Scenario: Register with a password shorter than 8 characters
    Given I open the registration page
    When I register with name "Someone", email "user@sample.app" and password "pass"
    Then I should see the field error "length must be between 8 and 256"
    And I am still on the registration page

  Scenario: The password confirmation must match
    Given I open the registration page
    When I register with email "user@sample.app", password "password123" and confirmation "password124"
    Then I should see the field error "Passwords do not match"
    And I am still on the registration page

  Scenario: A logged-in user cannot register again
    Given I open the login page
    And I enter "demo@sample.app" and "password"
    And I should be on the page "/search"
    When I open the registration page
    Then I am on the main page
