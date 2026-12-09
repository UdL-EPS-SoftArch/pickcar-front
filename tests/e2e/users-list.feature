Feature: Paginated user list
  Lists read Spring Data REST pages. The page is kept in the URL,
  and an empty page shows an empty state instead of a blank area.

  Scenario: Moving between pages keeps the page in the address
    Given I am logged in as "admin@sample.app" with password "password"
    When I open the page "/users?size=2"
    Then I see 2 users and "Page 1 of"
    When I go to the next page
    Then I should be on the page "/users?size=2&page=2"
    And I see 2 users and "Page 2 of"
    When I reload the page
    Then I see 2 users and "Page 2 of"
    When I go to the previous page
    Then I should be on the page "/users?size=2"

  Scenario: A page past the end shows the empty state
    Given I am logged in as "admin@sample.app" with password "password"
    When I open the page "/users?page=999"
    Then I see the empty state "This page is empty"
    When I click the link "Go to the first page"
    Then I should be on the page "/users"

  Scenario: Anonymous users log in first
    When I open the page "/users"
    Then I should be on the login page with next "/users"
