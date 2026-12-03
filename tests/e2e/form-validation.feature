Feature: Form validation mirrors the backend
  Forms check the same rules as the backend before sending anything,
  and show the backend's own messages (RegisterUser.feature in pickcar-API).

  Scenario: Register with an empty email and password
    Given I open the registration page
    When I register with name "Someone", email "" and password ""
    Then I should see the field error "must not be blank" 2 times
    And I am still on the registration page

  Scenario: Register with an invalid email
    Given I open the registration page
    When I register with name "Someone", email "not-an-email" and password "password123"
    Then I should see the field error "must be a well-formed email address"
    And I am still on the registration page

  Scenario: Register with a short password
    Given I open the registration page
    When I register with name "Someone", email "someone@sample.app" and password "short"
    Then I should see the field error "length must be between 8 and 256"
    And I am still on the registration page

  Scenario: Login with an empty password
    Given I open the login page
    When I enter "e2e-driver@sample.app" and ""
    Then I should see the field error "must not be blank"
