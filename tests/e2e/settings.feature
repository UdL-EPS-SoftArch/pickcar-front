Feature: Account settings
  Every logged-in user edits the profile and changes the password at /me/settings.
  Password scenarios mirror pickcar-API RegisterUser.feature.

  Scenario: Editing the profile updates the header
    Given there is a new API user with password "password123"
    And I log in as the API user with password "password123"
    When I open the page "/me/settings"
    And I save the profile with full name "Renamed User" and phone "600111222"
    Then I see the message "Profile saved"
    And the header shows the current user "Renamed User"
    When I reload the page
    Then the profile shows full name "Renamed User" and phone "600111222"

  Scenario: Password change keeps the session and replaces the old password
    Given there is a new API user with password "password123"
    And I log in as the API user with password "password123"
    When I open the page "/me/settings"
    And I change the password from "password123" to "newpassword1" confirmed as "newpassword1"
    Then I see the message "Password changed"
    When I open the page "/me/bookings"
    Then the page heading is "My bookings"
    When I logout
    And I log in as the API user with password "password123"
    Then I should see the login error "Email or password incorrect"
    When I log in as the API user with password "newpassword1"
    Then I should be on the page "/search"

  Scenario: Password change with a wrong current password is rejected
    Given there is a new API user with password "password123"
    And I log in as the API user with password "password123"
    When I open the page "/me/settings"
    And I change the password from "wrongpass" to "newpassword1" confirmed as "newpassword1"
    Then I should see the field error "Current password is required to change the password"
    When I logout
    And I log in as the API user with password "password123"
    Then I should be on the page "/search"

  Scenario: The new password must be confirmed
    Given I am logged in as "demo@sample.app" with password "password"
    When I open the page "/me/settings"
    And I change the password from "password" to "newpassword1" confirmed as "newpassword2"
    Then I should see the field error "Passwords do not match"

  Scenario: Every role can open the settings
    Given I am logged in as "admin@sample.app" with password "password"
    When I open the page "/me/settings"
    Then the page heading is "Settings"

  Scenario: Anonymous users log in first
    When I open the page "/me/settings"
    Then I should be on the login page with next "/me/settings"
