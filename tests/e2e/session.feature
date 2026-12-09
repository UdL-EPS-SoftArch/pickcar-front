Feature: Session cookie
  The credentials are stored in an httpOnly cookie that scripts cannot read,
  expires after 8 hours and is deleted by the server on logout.

  Scenario: Scripts cannot read the session after login
    Given I am logged in as "demo@sample.app" with password "password"
    Then the session cookie is httpOnly and expires in 8 hours
    And scripts on the page cannot read the session
    And the browser storage holds no credentials

  Scenario: Client pages still load data through the server
    Given I am logged in as "demo@sample.app" with password "password"
    When I click the current user in the header
    Then I should see the user page for "demo@sample.app"

  Scenario: Logout deletes the session cookie
    Given I am logged in as "demo@sample.app" with password "password"
    When I logout
    Then there is no session cookie

  Scenario: Another site cannot write through the backend proxy
    When another site sends a POST to "/api/backend/users"
    Then the response status is 403
