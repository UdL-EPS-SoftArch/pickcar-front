Feature: Admin audit log
  Admins read /admin/audit: every change an admin makes through the API, newest first,
  with filters in the URL. The backend searches one field at a time (actor or action),
  so the other filters and the dates are applied by the frontend.

  Scenario: A change made by an admin appears first in the log
    Given the admin has created 1 record through the API
    And I am logged in as an admin
    When I open the page "/admin/audit"
    Then the newest audit entry is a "Create" of the last record by "admin@sample.app"

  Scenario: Filters work together and stay in the URL
    Given the admin has renamed themself through the API
    And I am logged in as an admin
    When I open the page "/admin/audit"
    And I filter the audit log by action "Update" and entity type "User"
    Then the URL has the audit filters "action=UPDATE&entityType=User"
    And every audit entry is an "Update" of a "User"
    And the newest audit entry links to the admin's user page

  Scenario: Filtering by actor
    Given the admin has created 1 record through the API
    And I am logged in as an admin
    When I open the page "/admin/audit"
    And I filter the audit log by actor "admin@sample.app"
    Then every audit entry is by "admin@sample.app"

  Scenario: Pages keep the filters
    Given the admin has created 21 records through the API
    And I am logged in as an admin
    When I open the page "/admin/audit?action=CREATE&entityType=Record"
    Then I see 20 audit entries
    When I go to the next page
    Then the URL has the audit filters "action=CREATE&entityType=Record&page=2"
    And every audit entry is a "Create" of a "Record"

  Scenario: Dates in the wrong order
    Given I am logged in as an admin
    When I open the page "/admin/audit"
    And I filter the audit log from "2026-12-10" to "2026-12-01"
    Then I see the audit filter error "The start date must be on or before the end date."

  Scenario: No entry matches
    Given I am logged in as an admin
    When I open the page "/admin/audit?to=2000-01-01"
    Then I see the empty state "No entries match these filters"
    When I click the link "Clear filters"
    Then I should be on the page "/admin/audit"

  Scenario: Drivers cannot open the audit log
    Given I am logged in as a driver
    When I open the page "/admin/audit"
    Then I should see the access denied page

  Scenario: Anonymous users log in first
    When I open the page "/admin/audit"
    Then I should be on the login page with next "/admin/audit"

  Scenario Outline: One filter goes to the backend, the rest stay in the frontend
    Given the audit filters "<filters>"
    Then the audit log asks the backend for "<path>"
    And the frontend still filters by "<rest>"

    Examples:
      | filters                               | path                                                  | rest                     |
      |                                       | /auditLogs                                            |                          |
      | action=CREATE                         | /auditLogs/search/findByAction?action=CREATE          |                          |
      | actor=2&action=CREATE                 | /auditLogs/search/findByAdmin?admin=%2Fusers%2F2      | action                   |
      | action=UPDATE&entityType=User         | /auditLogs/search/findByAction?action=UPDATE          | entityType               |
      | entityType=Booking&from=2026-12-01    | /auditLogs                                            | entityType, from         |

  Scenario: Values that cannot be valid are ignored
    Given the audit filters "actor=abc&action=drop table&entityType=Bo0king&from=2026-02-31&to=2026-12-01"
    Then the audit filters kept are "to"

  Scenario Outline: The dates include the whole of both days
    Given the audit filters "from=2026-12-01&to=2026-12-02"
    Then an entry made at local time "<time>" is <shown>

    Examples:
      | time                | shown   |
      | 2026-11-30T23:59:59 | hidden  |
      | 2026-12-01T00:00:00 | shown   |
      | 2026-12-02T23:59:59 | shown   |
      | 2026-12-03T00:00:00 | hidden  |
